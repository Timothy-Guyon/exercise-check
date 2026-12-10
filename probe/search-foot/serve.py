# Serves the folder it is started in and appends each run's POST from the probe page to runs.jsonl beside it,
# printing the run's line. For the iPhone Simulator runs on the founder's Mac: python3 serve.py 8767
import http.server, json, sys

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get('Content-Length') or 0))
        with open('runs.jsonl', 'ab') as f:
            f.write(body + b'\n')
        try:
            print(json.loads(body).get('line'), flush=True)
        except Exception:
            pass
        self.send_response(204)
        self.end_headers()

http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8767), Handler).serve_forever()
