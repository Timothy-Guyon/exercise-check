# Prints the runs probe.js posted (runs-<port>.jsonl beside this file), one line each, numbered in the order they came; with
# --frames N, the frames of run N: time, the frame's own time, how far the page has slid, the search box's top on
# screen, its gap above the keyboard's top edge, the stand-in's top on screen, which input holds the cursor, and the
# sheet's close (its state, when it was set going and how far in it is); then the busy spans and the height changes.
# Usage: python3 summarize.py [--port 8773] [--frames N]
import json, os, sys
port = sys.argv[sys.argv.index('--port') + 1] if '--port' in sys.argv else '8773'
runs = [json.loads(l) for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'runs-%s.jsonl' % port)) if l.strip()]
if '--frames' in sys.argv:
    r = runs[int(sys.argv[sys.argv.index('--frames') + 1]) - 1]
    print(r['line'])
    for f in r['frames']:
        box, si = f.get('box'), f.get('si')
        top = box[0] + f['sy'] - f['pt'] if box else '-'
        gap = f['pt'] + f['vh'] - (box[1] + f['sy']) if box else '-'
        stand = si[0] + f['sy'] - f['pt'] if si else '-'
        mv = f.get('mv')
        close = f"{mv[0]} from {mv[1]} at {mv[2]}" if mv else 'none'
        print(f"{f['t']:5d} ms (frame {f['F']:5d})  slid {f['pt']:4d}  vh {f['vh']:4d}  box on screen {top:>5}  gap {gap:>5}  stand-in {stand:>5}  cursor {f['act']}  close {close}")
    print('busy:', r.get('busy'), '| visible height changes:', r.get('resizes'))
else:
    for i, r in enumerate(runs, 1):
        print(f"run {i}  {r['at'][11:19]}  screen {r['screen'][0]}x{r['screen'][1]}  {r['line']}")
