// Option 1 on the iPhone Simulator (FA-v2 thread "Fix the finder's search sheet layout", 11 Dec 2026). On each change
// of the cursor it records, every frame for 1.6 s, where the page has slid to, the visible area and the boxes that
// matter, and posts the run to the Mac serving it (serve.py). It reads only; it changes nothing on the page.
// "gap" is how far the box with the cursor ends above the keyboard's top edge (negative: under it); "dips" counts
// frames where that box moved against its way (down on the way in, up on the way out) by more than 1 px.
(() => {
  let run = 0;
  const q = (s) => document.querySelector(s);
  const r2 = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; };
  const name = (el) => (el ? el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.tagName : null);
  const sample = (kind, el) => {
    const id = ++run, t0 = performance.now(), frames = [], target = name(el);
    const step = () => {
      const vv = window.visualViewport, a = document.activeElement;
      const box = q('#search-box'), hold = box && box.parentElement && box.parentElement.parentElement;
      const reps = q('input[aria-label="Reps"]');
      frames.push({ t: Math.round(performance.now() - t0), ih: innerHeight, sy: Math.round(scrollY), vh: Math.round(vv.height), pt: Math.round(vv.pageTop),
        act: name(a), el: r2(el), box: r2(box), hold: r2(hold), repsLab: r2(reps && reps.parentElement) });
      if (performance.now() - t0 < 1600) return requestAnimationFrame(step);
      const f0 = frames[0], f = frames[frames.length - 1];
      const kb = f.vh < f0.vh - 150 ? 'up' : f0.vh < f.vh - 150 ? 'went' : 'none';
      const state = kb === 'none' ? '-' : Math.abs(f.ih - f0.ih) > 100 ? 'S' : 'N';
      const gapOf = (x, fr) => (x ? fr.pt + fr.vh - (x[1] + fr.sy) : null);
      let dips = 0, worst = 0;
      for (let i = 1; i < frames.length; i++) {
        const y0 = frames[i - 1].el && frames[i - 1].el[0] + frames[i - 1].sy - frames[i - 1].pt, y1 = frames[i].el && frames[i].el[0] + frames[i].sy - frames[i].pt;
        if (y0 == null || y1 == null) continue;
        const against = kind === 'in' ? y1 - y0 : y0 - y1;
        if (against > 1) { dips++; worst = Math.max(worst, against); }
      }
      const line = `#${id} ${kind} "${target}" now "${f.act}" | keyboard ${kb} ${state} | vh ${f0.vh}->${f.vh} ih ${f0.ih}->${f.ih} | slid ${f.pt - f0.pt} | gap ${gapOf(f.el, f)} | box gap ${gapOf(f.box, f)} | row h ${f.hold ? f.hold[1] - f.hold[0] : null} | dips ${dips} (worst ${worst} px)`;
      fetch('/log', { method: 'POST', body: JSON.stringify({ id, kind, target, line, screen: [screen.width, screen.height], at: new Date().toISOString(), frames }) }).catch(() => {});
    };
    requestAnimationFrame(step);
  };
  document.addEventListener('focusin', (e) => sample('in', e.target), true);
  document.addEventListener('focusout', (e) => { if (!e.relatedTarget) sample('out', e.target); }, true);
})();
