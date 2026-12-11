// Way d on the iPhone Simulator, on the Log's own build (FA-v2 thread "Fix the finder's search sheet layout", 11 Dec
// 2026; spec "Log 11.137"). On each tap that gives the search the cursor, and each time the search loses it, it records
// every frame for 1.2 s: where the page has slid to, the visible area, the search box, the stand-in and which input
// holds the cursor, and posts the run to the Mac serving it (serve.py). It reads only; it changes nothing on the page.
// "gap": how far the search box's foot ends above the keyboard's top edge (negative: under it).
// "turns": how many times the box's place on screen changed direction by more than 1 px (one way: 0).
// "against": the most the box moved against its way between two frames (down on screen is its way in, up its way out).
// Timing, for the way in (all in ms from the tap): when the page's first and second frames after the tap ran; when the
// visible height changed (the page's own resize event, the probe's listener running before the app's); when the
// sheet's close was set going (its startTime); and the spans the page was busy for more than 12 ms (a timer chain).
(() => {
  // ?probe=off: nothing is recorded; ?probe=noanims: the sheet's move is not read (no animation is asked for its
  // keyframes). For the magnifier crash bisect (11 Dec 2026, pass 3).
  const PROBE = new URLSearchParams(location.search).get('probe') || 'on';
  if (PROBE === 'off') return;
  let run = 0, resizes = [];
  const isSearch = (el) => !!el && el.tagName === 'INPUT' && /^Search exercises/.test(el.getAttribute('aria-label') || '');
  const which = (el) => (!el ? 'nothing' : isSearch(el) ? (el.closest('#slot-search-box') ? 'box' : 'stand-in') : el.getAttribute('aria-label') || el.tagName);
  const r2 = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; };
  const standIns = () => [...document.querySelectorAll('input')].filter((i) => isSearch(i) && !i.closest('#slot-search-box'));
  // The finder sheet's move: the one animation whose keyframes are a translateY.
  const close = () => (PROBE === 'noanims' ? [] : document.getAnimations ? document.getAnimations() : []).find((a) => { try { const k = a.effect.getKeyframes(); return k.length && /translateY/.test(k[0].transform || ''); } catch (e) { return false; } });
  if (window.visualViewport) visualViewport.addEventListener('resize', () => resizes.push([performance.now(), Math.round(visualViewport.height)]));
  const look = (t, F, t0) => {
    const vv = window.visualViewport, box = document.getElementById('slot-search-box'), a = close();
    return { t, F, ih: innerHeight, sy: Math.round(scrollY), vh: Math.round(vv.height), pt: Math.round(vv.pageTop),
      act: which(document.activeElement), box: r2(box), si: r2(standIns()[0]), words: box ? (box.querySelector('input') || {}).value : null,
      mv: a ? [a.playState, a.startTime == null ? null : Math.round(a.startTime - t0), a.currentTime == null ? null : Math.round(a.currentTime)] : null };
  };
  const sample = (kind, by) => {
    const id = ++run, t0 = performance.now(), frames = [look(0, 0, t0)], busy = [];
    resizes = [];
    let last = t0;
    const beat = () => { const now = performance.now(); if (now - last > 12) busy.push([Math.round(last - t0), Math.round(now - t0)]); last = now; if (now - t0 < 600) setTimeout(beat, 0); };
    setTimeout(beat, 0);
    const step = (F) => {
      frames.push(look(Math.round(performance.now() - t0), Math.round(F - t0), t0));
      if (performance.now() - t0 < 1200) return requestAnimationFrame(step);
      const f0 = frames[0], f = frames[frames.length - 1];
      const kb = f.vh < f0.vh - 150 ? 'up' : f0.vh < f.vh - 150 ? 'went' : 'none';
      const state = kb === 'none' ? '-' : Math.abs(f.ih - f0.ih) > 100 ? 'S' : 'N';
      const onScreen = (fr) => (fr.box ? fr.box[0] + fr.sy - fr.pt : null);
      const ys = frames.map(onScreen).filter((y) => y != null);
      let turns = 0, dir = 0, from = ys[0], against = 0;
      for (const y of ys) { const d = y - from; if (Math.abs(d) > 1) { const s = Math.sign(d); if (dir && s !== dir) turns++; dir = s; from = y; } }
      for (let i = 1; i < ys.length; i++) against = Math.max(against, kind === 'in' ? ys[i - 1] - ys[i] : ys[i] - ys[i - 1]);
      const moved = frames.find((x) => x.act === 'box');
      const rested = (() => { for (let i = frames.length - 1; i > 0; i--) if (Math.abs(onScreen(frames[i]) - onScreen(frames[i - 1])) > 0.5) return frames[i].t; return 0; })();
      const gap = f.box ? f.pt + f.vh - (f.box[1] + f.sy) : null;
      const set = frames.find((x) => x.mv && x.mv[0] === 'running');
      const rz = resizes.filter((x) => x[0] >= t0 && x[0] - t0 < 1200).map((x) => `${Math.round(x[0] - t0)} (vh ${x[1]})`).join(', ');
      const timing = `frames after the tap at ${frames.slice(1, 4).map((x) => x.t).join(', ')} | visible height changed at ${rz || '-'} | close set going at ${set ? set.mv[1] : '-'} | busy ${busy.map((b) => `${b[0]}-${b[1]}`).join(', ') || '-'}`;
      const line = `#${id} ${kind} by "${by}" now "${f.act}" | keyboard ${kb} ${state} | vh ${f0.vh}->${f.vh} ih ${f0.ih}->${f.ih} | slid ${f.pt - f0.pt} | box on screen ${ys[0]}->${ys[ys.length - 1]}, rests at ${rested} ms | gap ${gap} | turns ${turns}, against ${Math.max(0, against)} px | cursor into the box at ${moved ? moved.t : '-'} ms | words "${f.words}" | stand-ins left ${standIns().length} | ${timing}`;
      fetch('/log', { method: 'POST', body: JSON.stringify({ id, kind, by, line, screen: [screen.width, screen.height], at: new Date().toISOString(), frames, busy, resizes: resizes.map((x) => [Math.round(x[0] - t0), x[1]]) }) }).catch(() => {});
    };
    requestAnimationFrame(step);
  };
  // In: the stand-in (or, under Reduce Motion or a tap on the box itself, the box) takes the cursor inside the tap. The
  // cursor moving from the stand-in into the box is part of that run, not a run of its own.
  document.addEventListener('focusin', (e) => { if (isSearch(e.target) && !isSearch(e.relatedTarget)) sample('in', which(e.target)); }, true);
  document.addEventListener('focusout', (e) => { if (isSearch(e.target) && !isSearch(e.relatedTarget)) sample('out', e.relatedTarget ? which(e.relatedTarget) : 'nothing'); }, true);
})();
