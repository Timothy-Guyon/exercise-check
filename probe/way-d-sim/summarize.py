# Prints the runs probe.js posted (runs.jsonl beside this file), one line each, numbered in the order they came; with
# --frames N, the frames of run N: time, the frame's own time, how far the page has slid, the search box's top on
# screen, its gap above the keyboard's top edge, the stand-in's top on screen, and which input holds the cursor.
# Usage: python3 summarize.py [--frames N]
import json, os, sys
runs = [json.loads(l) for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'runs.jsonl')) if l.strip()]
if '--frames' in sys.argv:
    r = runs[int(sys.argv[sys.argv.index('--frames') + 1]) - 1]
    print(r['line'])
    for f in r['frames']:
        box, si = f.get('box'), f.get('si')
        top = box[0] + f['sy'] - f['pt'] if box else '-'
        gap = f['pt'] + f['vh'] - (box[1] + f['sy']) if box else '-'
        stand = si[0] + f['sy'] - f['pt'] if si else '-'
        print(f"{f['t']:5d} ms (frame {f['F']:5d})  slid {f['pt']:4d}  vh {f['vh']:4d}  box on screen {top:>5}  gap {gap:>5}  stand-in {stand:>5}  cursor {f['act']}")
else:
    for i, r in enumerate(runs, 1):
        print(f"run {i}  {r['at'][11:19]}  screen {r['screen'][0]}x{r['screen'][1]}  {r['line']}")
