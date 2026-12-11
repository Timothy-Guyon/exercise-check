# Prints the runs probe.js posted (runs.jsonl beside this file), one line each, numbered in the order they came; with
# --frames N, the frames of run N: time, how far the page has slid, the box with the cursor's top on screen, its gap
# above the keyboard's top edge, and the search row's height. Usage: python3 summarize.py [--frames N]
import json, os, sys
runs = [json.loads(l) for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'runs.jsonl')) if l.strip()]
if '--frames' in sys.argv:
    r = runs[int(sys.argv[sys.argv.index('--frames') + 1]) - 1]
    print(r['line'])
    for f in r['frames']:
        el, hold = f.get('el'), f.get('hold')
        top = el[0] + f['sy'] - f['pt'] if el else '-'
        gap = f['pt'] + f['vh'] - (el[1] + f['sy']) if el else '-'
        print(f"{f['t']:5d} ms  slid {f['pt']:4d}  top on screen {top:>5}  gap {gap:>5}  row h {hold[1] - hold[0] if hold else '-'}")
else:
    for i, r in enumerate(runs, 1):
        print(f"run {i}  {r['at'][11:19]}  screen {r['screen'][0]}x{r['screen'][1]}  {r['line']}")
