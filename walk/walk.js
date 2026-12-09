// walk.js: the Naming walk, live. At every open it reads the served Key and the lifter's rows, lists every exercise
// the lifter saved (describer/walk.ts `prepare`), and walks one exercise when its row first opens. Nothing about a lifter or an
// exercise is written in this page's files: the lifter comes from the link (#tester=) or the Log's saved phone name.
// Built by `export:walk` (package.json) into dist/; the choices are technical-advisor-live-page-build-choices.md (1, 2, 5)
// and the Design Advisor's design-advisor-exercise-list.md and design-advisor-row-comments.md (5).
import { prepare } from './dist/walk.js';
import { readSince, readRulingRows, SERVER, GROUP_CODE, STORE } from './dist/read.js';

var KEY_URL = '../log/describer-key.json';
var WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function w(n) { return WORDS[n] || String(n); }
function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function and(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]; }
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function day(iso) { var d = new Date(iso); return d.getDate() + ' ' + MONTHS[d.getMonth()]; }
function clock(d) { return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function opts(r) { return r.option.split(',').map(function (x) { return x.trim(); }); }
function held(ex) { // the options the exercise holds, as "filter|option"
  var h = {};
  ex.rows.forEach(function (r) { if (r.kind !== 'R') opts(r).forEach(function (o) { h[r.filter + '|' + o] = 1; }); });
  return h;
}
var $ = function (id) { return document.getElementById(id); };
var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- the link: #tester=<name>&exercise=<id>&check
function hashArgs() {
  var a = {};
  location.hash.replace(/^#/, '').split('&').filter(Boolean).forEach(function (p) {
    var i = p.indexOf('='); a[decodeURIComponent(i < 0 ? p : p.slice(0, i))] = i < 0 ? true : decodeURIComponent(p.slice(i + 1));
  });
  return a;
}
var normName = function (s) { return s.trim().toLowerCase().replace(/\s+/g, ' '); };
function lifter(args) {
  if (typeof args.tester === 'string' && args.tester.trim()) return normName(args.tester);
  // the Log's saved phone name, on the same origin: read only, never written
  try { var s = JSON.parse(localStorage.getItem(STORE) || 'null'); if (s && typeof s.name === 'string' && s.name.trim()) return normName(s.name); } catch (e) {}
  return '';
}

// ---- states
function state(html) { var s = $('state'); s.innerHTML = html; s.hidden = false; $('list').hidden = true; }
function loading() { state('<span class="spin" aria-hidden="true"></span><span>Loading your exercises…</span>'); }
function failed(text) {
  state('<span>' + esc(text) + '</span><button type="button" class="btn" id="again">Try again</button>');
  $('again').addEventListener('click', start);
}

// ---- one exercise's card, drawn only from its walk
function row(r, add) {
  var lane = r.lane === undefined ? '' : ' data-lane="' + r.lane + '"';
  var a = add ? ' add' : '';
  var bl = r.blank && r.blank.length ? '<span class="bl" hidden>and still blank:' + r.blank.map(function (b) { return '<span class="tok emp">' + esc(b) + '</span>'; }).join('') + '</span>' : '';
  var src = esc(r.reads.join(' '));
  var lab = '<i>' + esc(r.filter) + '</i>';
  var id = ' id="' + esc(r.id) + '"';
  if (r.kind === 'S') return '<li class="s"' + id + lane + '><span class="n">' + r.n + '</span><span class="chip' + a + '">' + lab + esc(r.option) + '</span><span class="vh">selected</span></li>';
  if (r.kind === 'D') return '<li class="s"' + id + ' data-kind="d"' + lane + '><span class="n">' + r.n + '</span><button type="button" class="fb" aria-expanded="false" data-src="' + src + '"><span class="chip dft' + a + '">' + lab + esc(r.option) + '</span><span class="vh">selected, the default</span>' + bl + '</button></li>';
  if (r.kind === 'F') return '<li class="f"' + id + ' data-kind="f"' + lane + '><span class="n"></span><button type="button" class="fb" aria-expanded="false" data-src="' + src + '"><span class="chip fill' + a + '">' + lab + esc(r.option) + '</span><span class="vh">filled</span>' + bl + '</button></li>';
  return '<li class="r"' + id + ' data-kind="r"><span class="n" aria-hidden="true">×</span><button type="button" class="fb" aria-expanded="false" data-src="' + src + '"><span class="chip removed">' + lab + '<s>' + esc(r.option) + '</s></span><span class="vh">removed</span>' + bl + '</button></li>';
}
var END_FILL = '<svg class="end" width="17" height="10" viewBox="0 0 17 10" aria-hidden="true"><path class="w" d="M0 5H11"/><path class="a" d="M11 1.5L16.5 5L11 8.5Z"/></svg>';
var END_DFT = '<svg class="end" width="17" height="10" viewBox="0 0 17 10" aria-hidden="true"><path class="w" d="M0 5H10.5"/><path class="ah" d="M10.5 1.5L16 5L10.5 8.5Z"/></svg>';
var END_RM = '<svg class="end" width="17" height="10" viewBox="0 0 17 10" aria-hidden="true"><path class="w" d="M0 5H14"/><path class="bar" d="M14 1V9"/></svg>';

function card(ex, v) {
  var c = ex.counts, html = [];
  var base = null; try { base = ex.compareTo ? P.one(ex.compareTo) : null; } catch (e) { base = null; }
  var baseItem = ex.compareTo ? byId[ex.compareTo] : null;
  // The row's header already shows the name, so the card does not repeat it: the number of sets sits at the right of
  // the "Compared with" line, or under the sentence of counts when there is none.
  var sets = '<span class="meta">' + ex.sets + (ex.sets === 1 ? ' set' : ' sets') + '</span>';
  if (baseItem) html.push('<div class="ex-head cmp-line"><span>Compared with <a class="cmp" href="#exercise=' + esc(baseItem.id) + '" data-open="' + esc(baseItem.id) + '">' + esc(baseItem.name) + '</a> (saved ' + day(baseItem.createdAt) + ')</span>' + sets + '</div>');
  html.push('<p>On Key ' + esc(v) + ', you select ' + c.selected + ' options' +
    (c.defaults ? ', and ' + w(c.defaults) + (c.defaults === 1 ? ' of them is a default that starts selected' : ' of them are defaults that start selected') : '') + '. Rules fill ' + c.filled + '.' +
    (c.removed ? ' Rules would also fill ' + c.removed + (c.removed === 1 ? ' option' : ' options') + ' you removed.' : '') + '</p>');
  if (!baseItem) html.push('<p class="ex-head">' + sets + '</p>');
  if (ex.entry && ex.entry.length) {
    html.push('<p>“' + esc(ex.name) + '” stands for ' + w(ex.entry.length) + (ex.entry.length === 1 ? ' option' : ' options') + ':</p>');
    html.push('<div class="chips">' + ex.entry.map(function (p) { return '<span class="chip key"><i>' + esc(p[0]) + '</i>' + esc(p[1]) + '</span>'; }).join('\n') + '</div>');
  }
  html.push('<div class="legend" aria-hidden="true"><span><span class="swatch"></span>selected</span><span>' + END_FILL + '<span class="swatch fill"></span>filled</span><span>' + END_DFT + '<span class="swatch dft"></span>default</span><span>' + END_RM + '<span class="swatch removed"></span>removed</span>' +
    (baseItem ? '<span><span class="swatch add"></span>not on ' + esc(baseItem.name) + '</span>' : '') + '</div>');
  html.push('<p class="byhow">The list is in the order of your taps. A line runs down from each option that a rule or a default reads. A dot shows each option it gives: filled, default or removed. Tap one to trace its lines.</p>');
  var b = base ? held(base) : null;
  var st = ex.savedTap, taps = ex.rows.filter(function (r) { return r.n; }).length;
  var li = [], gone = false, more = false;
  ex.rows.forEach(function (r) {
    if (st && r.n && r.n > st.afterTap && !gone) { gone = true; li.push('<li class="g">Here you tapped the saved ' + (baseItem ? esc(baseItem.name) : 'exercise') + '. Its other options came with it.</li>'); }
    if (st && r.n && r.n >= st.moreFrom && !more) { more = true; li.push('<li class="g">Then you tapped ' + w(taps - st.moreFrom + 1) + ' more filters.</li>'); }
    var add = b && r.kind !== 'R' && opts(r).some(function (o) { return !b[r.filter + '|' + o]; });
    li.push(row(r, add));
  });
  html.push('<ol class="seq" data-lanes="' + ex.lanes + '" style="--lanes:' + ex.lanes + '">' + li.join('') + '</ol>');
  var rm = ex.rows.filter(function (r) { return r.kind === 'R'; }).map(function (r) { return esc(r.option); });
  html.push('<p>' + (rm.length ? 'A rule would fill ' + and(rm) + '. This exercise holds ' + (rm.length === 1 ? 'it as removed, so it stays removed.' : 'them as removed, so they stay removed.') : 'Nothing is removed on this exercise.') + '</p>');
  return html.join('');
}

// ---- the list
var P = null, byId = {}, lists = [], readAt = null, seq = 0, keyVersion = '', readFor = '';
function render(args) {
  var ul = $('list');
  byId = {};
  ul.innerHTML = P.list.map(function (x) {
    byId[x.id] = x;
    return '<li data-id="' + esc(x.id) + '"><button type="button" class="exh" aria-expanded="false"><span class="nm">' + esc(x.name) + '</span><span class="dt">Saved ' + day(x.createdAt) +
      '</span><svg viewBox="0 0 9 15" aria-hidden="true"><path d="M1.5 1.5L7.5 7.5L1.5 13.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="exb" hidden><div class="exin"></div></div></li>';
  }).join('');
  $('state').hidden = true; ul.hidden = false;
  if (typeof args.exercise === 'string' && byId[args.exercise]) openRow(args.exercise, true);
}
function liOf(id) { return document.querySelector('ul.exs > li[data-id="' + CSS.escape(id) + '"]'); }
function openRow(id, scroll) {
  var li = liOf(id); if (!li) return;
  var btn = li.querySelector('.exh'), body = li.querySelector('.exb'), inner = li.querySelector('.exin');
  if (btn.getAttribute('aria-expanded') !== 'true') {
    if (!inner.dataset.done) {
      // One exercise that can't be walked says so in its own row; the rest of the list still opens.
      try { inner.innerHTML = card(P.one(id), keyVersion); inner.dataset.done = '1'; }
      catch (e) { inner.innerHTML = '<p class="cmp-line">Couldn\u2019t read this exercise.</p>'; }
    }
    btn.setAttribute('aria-expanded', 'true');
    body.hidden = false;
    if (!inner.dataset.wired) { inner.dataset.wired = '1'; inner.querySelectorAll('ol.seq').forEach(wire); }
    redraw();
    move(body, inner, true);
  }
  if (scroll) li.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
}
function closeRow(li) {
  var btn = li.querySelector('.exh'), body = li.querySelector('.exb'), inner = li.querySelector('.exin');
  btn.setAttribute('aria-expanded', 'false');
  move(body, inner, false);
}
// Opening and closing move: the body's real height opens and closes and the rows below slide; under Reduce Motion it fades.
function move(body, inner, opening) {
  if (still) {
    if (opening) { body.style.height = ''; inner.style.opacity = '0'; inner.getBoundingClientRect(); inner.style.opacity = '1'; }
    else body.hidden = true;
    return;
  }
  var to = inner.getBoundingClientRect().height;
  body.style.height = (opening ? 0 : body.getBoundingClientRect().height) + 'px';
  body.getBoundingClientRect();
  body.style.height = (opening ? to : 0) + 'px';
  var done = function (e) {
    if (e && e.target !== body) return;
    body.removeEventListener('transitionend', done);
    if (body.parentNode.querySelector('.exh').getAttribute('aria-expanded') === 'true') body.style.height = '';
    else body.hidden = true;
  };
  body.addEventListener('transitionend', done);
}
$('list').addEventListener('click', function (e) {
  var cmp = e.target.closest('a.cmp');
  if (cmp) { e.preventDefault(); openRow(cmp.dataset.open, true); return; }
  var btn = e.target.closest('.exh');
  if (!btn) return;
  var li = btn.parentNode;
  if (btn.getAttribute('aria-expanded') === 'true') closeRow(li); else openRow(li.dataset.id, false);
});

// ---- loading, failing, and saying when what shows is not current
async function readKey() {
  var r = await fetch(KEY_URL + '?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
async function start() {
  var args = hashArgs(), who = lifter(args);
  if (!who) { state('<span>Open from the Log or a link with #tester=</span>'); return; }
  loading();
  $('stale').hidden = true;
  var key, rows, rulings;
  var k = readKey(), r = Promise.all([readSince(SERVER, GROUP_CODE, who), readRulingRows(SERVER, GROUP_CODE)]);
  try { key = await k; } catch (e) { r.catch(function () {}); failed("Couldn't load the Key, so the rows can't show what each rule reads."); return; }
  try { var got = await r; rows = got[0].rows; seq = got[0].seq; rulings = got[1].rows; } catch (e) { failed("Couldn't load your exercises. Check your connection, then try again."); return; }
  P = prepare(key, rows, rulings); readFor = who;
  keyVersion = P.keyVersion; readAt = new Date();
  $('drawn').textContent = 'Key ' + keyVersion + ' · loaded ' + clock(readAt);
  render(args);
  if (args.check) check();
}
// The page checks the database when the lifter comes back to the tab, and says so if the Key or their rows changed. Nothing reloads
// on its own.
async function stale() {
  if (!P || document.visibilityState !== 'visible') return;
  try {
    var key = await readKey(), more = await readSince(SERVER, GROUP_CODE, readFor, seq);
    if (String(key.version) !== keyVersion || more.rows.length) {
      $('stale-text').textContent = 'This changed since ' + clock(readAt) + '.';
      $('stale').hidden = false;
    }
  } catch (e) {}
}
document.addEventListener('visibilitychange', stale);
$('reload').addEventListener('click', function () { location.reload(); });
window.addEventListener('hashchange', function () { var a = hashArgs(); if (P && typeof a.exercise === 'string' && byId[a.exercise]) openRow(a.exercise, true); });

// #check: every exercise walked, and the sha256 of the JSON of { keyVersion, exercises }, to compare with Node's.
async function check() {
  var c0 = $('check-out'); c0.textContent = 'Walking every exercise\u2026'; c0.hidden = false; delete c0.dataset.sha;
  await new Promise(function (ok) { setTimeout(ok, 30); });
  var out = { keyVersion: P.keyVersion, exercises: P.list.map(function (x) { return P.one(x.id); }) };
  var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(out)));
  var hex = Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  var c = $('check-out'); c.textContent = out.exercises.length + ' exercises walked · sha256 ' + hex; c.dataset.sha = hex; c.hidden = false;
}

// ---- the lines (today's wires, one card's list at a time)
var NS = 'http://www.w3.org/2000/svg', STEP = 12, NEAR = 14, HEAD = 6, traced = null;
function el(name, attrs, parent) {
  var e = document.createElementNS(NS, name);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  parent.appendChild(e);
  return e;
}
function measure(L) {
  var wr = L.wrap.getBoundingClientRect();
  L.rows.forEach(function (r) {
    var c = r.chip.getBoundingClientRect();
    r.y = Math.round(c.top + c.height / 2 - wr.top) + 0.5;
    r.x = Math.round(c.left - wr.left);
  });
  L.rows.forEach(function (r) {
    if (r.lane < 0) return;
    r.lx = r.x - NEAR - (L.lanes - 1 - r.lane) * STEP + 0.5;
    r.end = r.y; r.top = r.y;
    r.readers.forEach(function (f) { if (f.y > r.end) r.end = f.y; if (f.y < r.top) r.top = f.y; });
  });
}
function drawBase(L) {
  var g = L.base;
  while (g.firstChild) g.removeChild(g.firstChild);
  var sources = L.rows.filter(function (r) { return r.lane >= 0; });
  sources.forEach(function (s) { el('path', { 'class': 'w', d: 'M' + s.lx + ' ' + s.top + 'V' + s.end }, g); });
  L.rows.forEach(function (r) {
    var left = r.x;
    if (r.lane >= 0) left = Math.min(left, r.lx);
    r.srcs.forEach(function (s) { left = Math.min(left, s.lx); });
    r.left = left;
    if (left === r.x) return;
    sources.forEach(function (s) {
      if (s === r || r.srcs.indexOf(s) >= 0) return;
      if (s.lx > left && s.top < r.y && s.end > r.y) el('rect', { 'class': 'gap', x: s.lx - 2, y: r.y - 4, width: 4, height: 8 }, g);
    });
  });
  L.rows.forEach(function (r) {
    if (r.left === r.x) return;
    var into = r.srcs.length > 0;
    el('path', { 'class': 'w', d: 'M' + r.left + ' ' + r.y + 'H' + (r.x - (into ? (r.kind === 'r' ? 3 : HEAD - 1) : 0)) }, g);
    r.srcs.forEach(function (s) { el('circle', { 'class': 'd', cx: s.lx, cy: r.y, r: 3 }, g); });
    if (into) end(r, g, false);
  });
}
// how a line ends at its option: a solid arrowhead gives a filled option, a hollow one offers a default,
// a bar stops at an option that was removed
function end(r, g, hot) {
  var x = r.x, y = r.y;
  if (r.kind === 'r') { el('path', { 'class': hot ? 'hbar' : 'bar', d: 'M' + (x - 3) + ' ' + (y - 4.5) + 'V' + (y + 4.5) }, g); return; }
  var d = 'M' + (x - HEAD - (hot ? 1 : 0)) + ' ' + (y - (hot ? 4.5 : 3.5)) + 'L' + (x - 0.5) + ' ' + y + 'L' + (x - HEAD - (hot ? 1 : 0)) + ' ' + (y + (hot ? 4.5 : 3.5)) + 'Z';
  el('path', { 'class': r.kind === 'd' ? (hot ? 'hah' : 'ah') : (hot ? 'hd' : 'a'), d: d }, g);
}
function drawHot(L, f, moving) {
  var g = L.hot;
  while (g.firstChild) g.removeChild(g.firstChild);
  f.srcs.forEach(function (s) {
    var p = el('path', { 'class': 'hot', d: 'M' + s.x + ' ' + s.y + 'H' + s.lx + 'V' + f.y + 'H' + (f.x - (f.kind === 'r' ? 3 : HEAD)) }, g);
    if (moving && !still) {
      var len = p.getTotalLength();
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
      p.getBoundingClientRect();
      p.style.transition = 'stroke-dashoffset 250ms ease-out';
      p.style.strokeDashoffset = 0;
    }
  });
  f.srcs.forEach(function (s) { el('circle', { 'class': 'hd', cx: s.lx, cy: f.y, r: 3.5 }, g); });
  end(f, g, true);
}
function untrace() {
  if (!traced) return;
  var o = traced; traced = null;
  o.f.btn.setAttribute('aria-expanded', 'false');
  if (o.f.bl) o.f.bl.hidden = true;
  o.f.srcs.forEach(function (s) { s.li.classList.remove('src'); });
  o.L.svg.classList.remove('dim');
  while (o.L.hot.firstChild) o.L.hot.removeChild(o.L.hot.firstChild);
  measure(o.L); drawBase(o.L);
}
function trace(L, f) {
  f.btn.setAttribute('aria-expanded', 'true');
  if (f.bl) f.bl.hidden = false;
  f.srcs.forEach(function (s) { s.li.classList.add('src'); });
  L.svg.classList.add('dim');
  traced = { L: L, f: f };
  measure(L); drawBase(L); drawHot(L, f, true);
}
function wire(ol) {
  var wrap = document.createElement('div'); wrap.className = 'seqw';
  ol.parentNode.insertBefore(wrap, ol);
  wrap.appendChild(ol);
  var svg = el('svg', { 'class': 'wires', 'aria-hidden': 'true' }, wrap);
  var L = { wrap: wrap, ol: ol, svg: svg, lanes: +ol.dataset.lanes, rows: [], base: el('g', { 'class': 'base' }, svg), hot: el('g', {}, svg) };
  var ids = {};
  ol.querySelectorAll('li[id]').forEach(function (li) {
    var r = { li: li, chip: li.querySelector('.chip'), btn: li.querySelector('button.fb'), lane: li.dataset.lane === undefined ? -1 : +li.dataset.lane, kind: li.dataset.kind || 's', srcs: [], readers: [] };
    r.bl = r.btn ? r.btn.querySelector('.bl') : null;
    ids[li.id] = r; L.rows.push(r);
  });
  L.rows.forEach(function (r) {
    if (!r.btn) return;
    (r.btn.dataset.src || '').split(' ').forEach(function (id) { var s = ids[id]; if (s) { r.srcs.push(s); s.readers.push(r); } });
  });
  ol.addEventListener('click', function (e) {
    var btn = e.target.closest('button.fb');
    if (!btn) return;
    var f = ids[btn.closest('li').id];
    var same = traced && traced.f === f;
    untrace();
    if (!same) trace(L, f);
  });
  lists.push(L);
}
function redraw() {
  lists.forEach(function (L) {
    if (!L.wrap.offsetParent) return;
    measure(L); drawBase(L);
    if (traced && traced.L === L) drawHot(L, traced.f, false);
  });
}
window.addEventListener('resize', redraw);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);

start();
