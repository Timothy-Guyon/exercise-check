# Way d on the iPhone Simulator, on the Log's own build (FA-v2 thread "Fix the finder's search sheet layout", 11 Dec
# 2026; spec "Log 11.137": the finder sheet closes as the keyboard rises). dist-a is FA-v2 8d9147a (the Technical
# Advisor's fixes); dist-g is the same with the app not redrawn for the window's height while the search has the cursor
# (FA-v2 search-bottom/way-d/variant-held-height.patch in the project files). Serves one export at /exercise-check/log/
# with probe.js put in its page, and points the app's server at this one: it passes on only the three reads
# (describer_since, describer_rulings, describer_group) to the real server and answers 403 to everything else,
# describer_put included, so nothing the test taps is ever written to his record. Each run probe.js posts is appended
# to runs-<port>.jsonl beside this file, its line printed. Usage: python3 serve.py [dist folder, dist-a] [port, 8773]
# Pass 3 (the magnifier crash): dist-main is the live Log 11.136 (exercise-check c3c7c76); dist-p is dist-a with
# probe-only switches read from the page address, ?x=nogrow,nomove,nolist,noinert,nostand (FA-v2 thread's
# search-bottom/way-d/probe-switches-crash-bisect.patch); ?probe=off and ?probe=noanims quiet probe.js.
import http.server, json, os, sys, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(HERE, 'dist-a')
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8773
RUNS = os.path.join(HERE, 'runs-%d.jsonl' % PORT)
REAL = os.environ.get('UPSTREAM', 'https://hnyvbuvzfyjfffbonngo.supabase.co')
SERVER_IN_BUNDLE = b'https://hnyvbuvzfyjfffbonngo.supabase.co'
HERE_SERVER = b'http://127.0.0.1:%d/sb' % PORT
READS = ('/sb/rest/v1/rpc/describer_since', '/sb/rest/v1/rpc/describer_rulings', '/sb/rest/v1/rpc/describer_group')
BASE = '/exercise-check/log/'
TYPES = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
         '.ico': 'image/x-icon', '.png': 'image/png', '.ttf': 'font/ttf', '.map': 'application/json'}


class Handler(http.server.BaseHTTPRequestHandler):
    def reply(self, code, body=b'', ctype='text/plain'):
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        if body:
            self.wfile.write(body)

    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/probe.js':
            return self.reply(200, open(os.path.join(HERE, 'probe.js'), 'rb').read(), 'text/javascript')
        if path == '/runs':
            return self.reply(200, open(RUNS, 'rb').read() if os.path.exists(RUNS) else b'')
        if path.startswith('/sb/'):
            return self.blocked(path)
        if not path.startswith(BASE):
            return self.reply(404, b'not here')
        f = os.path.normpath(os.path.join(DIST, path[len(BASE):] or 'index.html'))
        if not f.startswith(DIST) or not os.path.isfile(f):
            f = os.path.join(DIST, 'index.html')
        body = open(f, 'rb').read()
        if f.endswith('.js'):
            body = body.replace(SERVER_IN_BUNDLE, HERE_SERVER)
        if f.endswith('.html'):
            body = body.replace(b'</head>', b'<script src="/probe.js"></script></head>', 1)
        self.reply(200, body, TYPES.get(os.path.splitext(f)[1], 'application/octet-stream'))

    def blocked(self, path):
        print('blocked', self.command, path, flush=True)
        self.reply(403, b'{"message":"blocked on the test Mac: nothing is written"}', 'application/json')

    def do_POST(self):
        path = self.path.split('?')[0]
        body = self.rfile.read(int(self.headers.get('Content-Length') or 0))
        if path == '/log':
            with open(RUNS, 'ab') as out:
                out.write(body.strip() + b'\n')
            try:
                print(json.loads(body).get('line'), flush=True)
            except Exception:
                pass
            return self.reply(204)
        if path not in READS:
            return self.blocked(path)
        keep = ('apikey', 'authorization', 'content-type', 'accept', 'prefer', 'accept-profile', 'content-profile')
        req = urllib.request.Request(REAL + path[len('/sb'):], data=body, method='POST',
                                     headers={k: v for k, v in self.headers.items() if k.lower() in keep})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                out, code, ctype = r.read(), r.status, r.headers.get('Content-Type', 'application/json')
        except urllib.error.HTTPError as e:
            out, code, ctype = e.read(), e.code, e.headers.get('Content-Type', 'application/json')
        except Exception as e:
            out, code, ctype = json.dumps({'message': str(e)}).encode(), 502, 'application/json'
        print('read', path.rsplit('/', 1)[-1], code, len(out), 'bytes', flush=True)
        self.reply(code, out, ctype)

    def log_message(self, *a):
        pass


print('serving', DIST, 'at http://127.0.0.1:%d%s' % (PORT, BASE), flush=True)
http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
