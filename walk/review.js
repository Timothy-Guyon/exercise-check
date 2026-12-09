// review.js: Exercises to review, live (the founder, 9 Dec 2026: "a mechanically sourced backlog of exercises to
// review", 14:16 UTC; "I want this page to be rendered from data from the database, not re-written by an agent every
// time something changes", 14:28 UTC). At every open it reads the served Key and the lifter's rows, the same reading as
// the Naming walk beside it (describer/walk.ts `prepare`, which finds each saved exercise's cases with cases.ts and the
// pairs at most two filters apart with review.ts), and lists every saved exercise with a case, with what put it there.
// It settles nothing, hides nothing and writes nothing. Built with the walk page by `export:walk` (package.json).
import { prepare, whole, walkRulings } from './dist/walk.js';
import { readSince, readRulingRows, SERVER, GROUP_CODE, STORE } from './dist/read.js';
import { LABEL, nowWords } from './dist/case-words.js';

var KEY_URL = '../log/describer-key.json';
var KINDS = Object.keys(LABEL);
var NUMBER = ['Nothing differs', 'One filter differs', 'Two filters differ'];
var $ = function (id) { return document.getElementById(id); };
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function day(iso) { return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' }); }
function clock(d) { return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function and(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]; }
function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
function runs(xs, keyOf) { // in runs that read alike, in the order first met
  var by = {}, order = [];
  xs.forEach(function (x) { var k = keyOf(x); if (!by[k]) { by[k] = []; order.push(k); } by[k].push(x); });
  return order.map(function (k) { return by[k]; });
}

// ---- the link: #tester=<name>&check; without a name, the Log's saved phone name on this site (read only)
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
  try { var s = JSON.parse(localStorage.getItem(STORE) || 'null'); if (s && typeof s.name === 'string' && s.name.trim()) return normName(s.name); } catch (e) {}
  return '';
}

// ---- states
function state(html) { var s = $('state'); s.innerHTML = html; s.hidden = false; $('page').hidden = true; }
function failed(text) {
  state('<span>' + esc(text) + '</span><button type="button" class="btn" id="again">Try again</button>');
  $('again').addEventListener('click', start);
}

// ---- one exercise: its cases, kind by kind in LABEL's order
var P = null, who = '', byId = {}, seq = 0, readAt = null;
function settledLine(cs) { // the settled ones of one kind on one filter, by what today's Key does
  return runs(cs, function (c) { return c.now || ''; }).map(function (g) {
    var opts = g[0].option ? esc(and(g.map(function (c) { return c.option; }))) + ': ' : '';
    return '<span class="settled">Settled: ' + opts + esc(nowWords(g[0], g.length)) + '</span>';
  }).join('');
}
function linesOf(kind, cs) {
  var tag = '<b class="k">' + esc(LABEL[kind]) + '</b>';
  if (kind === 'no_name' || kind === 'numbered') return '<li>' + tag + '</li>';
  if (kind === 'same_name') return cs.map(function (c) {
    var others = (c.others || []).map(function (id) { return byId[id]; }).filter(Boolean);
    return '<li>' + tag + (others.length ? ' <span class="when">also saved ' + esc(and(others.map(function (o) { return day(o.createdAt); }))) + '</span>' : '') + '</li>';
  }).join('');
  if (kind === 'note') return cs.map(function (c) {
    return '<li>' + tag + (c.filter ? ' on <code>' + esc(c.filter) + '</code>' : '') + (c.t ? ' <span class="when">' + esc(day(c.t)) + '</span>' : '') + '<q>' + esc(c.text || '') + '</q></li>';
  }).join('');
  if (kind === 'doesnt_apply' || kind === 'not_sure') return cs.map(function (c) {
    return '<li>' + tag + ' on <code>' + esc(c.filter) + '</code>' + (c.open === false ? settledLine([c]) : '') + '</li>';
  }).join('');
  // A case on an option (needs a name, typed, struck, removed, a tick): one line per filter, its open options first.
  var on = function (c0, xs) { return ' <code>' + esc(c0.filter) + ': ' + esc(xs.map(function (c) { return c.option; }).join(', ')) + '</code>'; };
  return runs(cs, function (c) { return c.filter || ''; }).map(function (g) {
    var open = g.filter(function (c) { return c.open !== false; }), done = g.filter(function (c) { return c.open === false; });
    if (open.length) return '<li>' + tag + on(g[0], open) + settledLine(done) + '</li>';
    return runs(done, function (c) { return c.now || ''; }).map(function (d) {
      return '<li>' + tag + on(d[0], d) + '<span class="settled">Settled: ' + esc(nowWords(d[0], d.length)) + '</span></li>';
    }).join('');
  }).join('');
}
function card(x) {
  var kinds = KINDS.filter(function (k) { return x.cases.some(function (c) { return c.kind === k; }); });
  return '<li data-id="' + esc(x.id) + '" data-k="' + kinds.join(' ') + '"><h3>' + (x.name ? esc(x.name) : '<i>(no name)</i>') + '</h3>' +
    '<p class="d">Saved ' + esc(day(x.createdAt)) + ' · ' + plural(x.sets, 'set', 'sets') + ' · <a href="./#tester=' + encodeURIComponent(who) + '&exercise=' + encodeURIComponent(x.id) + '">Open in the Naming walk</a></p>' +
    '<ul class="cases">' + kinds.map(function (k) { return linesOf(k, x.cases.filter(function (c) { return c.kind === k; })); }).join('') + '</ul>' +
    '<details class="all"><summary>All its options</summary><div class="opts"></div></details></li>';
}
// Its options as its walk reads them (walk.ts walkOne, walked when first opened): selected or a default kept, filled,
// removed. An option a rule filled and he then selected too shows once, as selected.
function optionsTable(id) {
  var rows = P.one(id).rows;
  return '<table><tbody>' + runs(rows, function (r) { return r.filter; }).map(function (g) {
    var mine = {}; g.forEach(function (r) { if (r.kind === 'S' || r.kind === 'D') mine[r.option] = 1; });
    var seen = {};
    return '<tr><th>' + esc(g[0].filter) + '</th><td>' + g.filter(function (r) {
      var k = (r.kind === 'R' ? 'R|' : '') + r.option;
      if (seen[k] || (r.kind === 'F' && mine[r.option])) return false; seen[k] = 1; return true;
    }).map(function (r) {
      return '<span class="' + (r.kind === 'F' ? 'f' : r.kind === 'R' ? 'r' : '') + '">' + esc(r.option) + '</span>';
    }).join(', ') + '</td></tr>';
  }).join('') + '</tbody></table><p class="legend">Plain = selected. <span class="f">Grey italic</span> = filled. <span class="r">Struck</span> = removed.</p>';
}

// ---- the pairs at most two filters apart, side by side
function side(os) { return os.length ? os.map(function (o) { return '<span class="' + (o.filled ? 'f' : '') + '">' + esc(o.words) + '</span>'; }).join(', ') : '<span class="none">blank</span>'; }
function head(id) { var x = byId[id]; return (x && x.name ? esc(x.name) : '<i>(no name)</i>') + ' <span class="when">' + (x ? esc(day(x.createdAt)) : '') + '</span>'; }
function pairCard(p) {
  var row = function (f) { return '<tr' + (f.differs ? ' class="diff"' : '') + '><th>' + esc(f.filter) + '</th><td>' + side(f.a) + '</td><td>' + side(f.b) + '</td></tr>'; };
  var thead = '<thead><tr><th></th><th>' + head(p.a) + '</th><th>' + head(p.b) + '</th></tr></thead>';
  var differ = p.filters.filter(function (f) { return f.differs; }), blank = p.filters.filter(function (f) { return f.blank; });
  var says = (differ.length ? 'Differ on ' + and(differ.map(function (f) { return f.filter; })) + '.' : 'Nothing differs.') +
    (blank.length ? ' Blank on one side: ' + and(blank.map(function (f) { return f.filter; })) + '.' : '');
  return '<li><h3>' + head(p.a) + ' and ' + head(p.b) + '</h3><p class="d">' + esc(says) + '</p>' +
    '<table class="cmp">' + thead + '<tbody>' + differ.concat(blank).map(row).join('') + '</tbody></table>' +
    '<details><summary>Every filter side by side</summary><table class="cmp">' + thead + '<tbody>' + p.filters.map(row).join('') + '</tbody></table></details></li>';
}

// ---- the page
function render() {
  byId = {}; P.list.forEach(function (x) { byId[x.id] = x; });
  var list = P.list.filter(function (x) { return x.cases.length; });
  var count = {}; KINDS.forEach(function (k) { count[k] = list.filter(function (x) { return x.cases.some(function (c) { return c.kind === k; }); }).length; });
  $('intro').textContent = list.length + ' of your ' + P.list.length + ' saved exercises have something to review. A grey “Settled” line says what today’s Key already does there.';
  $('chips').innerHTML = '<button type="button" data-f="" aria-pressed="true">All ' + list.length + '</button>' +
    KINDS.filter(function (k) { return count[k]; }).map(function (k) { return '<button type="button" data-f="' + k + '" aria-pressed="false">' + esc(LABEL[k]) + ' ' + count[k] + '</button>'; }).join('');
  // His notes on a filter stand on the filter for every exercise, so they sit above the list, not on one exercise.
  var fn = P.filterNotes || [];
  $('filter-notes').innerHTML = fn.length ? '<h2>Your notes on a filter</h2><ul class="cases">' + fn.map(function (n) { return '<li><b class="k">Note</b> on <code>' + esc(n.filter) + '</code><q>' + esc(n.text) + '</q></li>'; }).join('') + '</ul>' : '';
  $('filter-notes').hidden = !fn.length;
  $('list').innerHTML = list.map(card).join('');
  var groups = [0, 1, 2].map(function (n) { return P.pairs.filter(function (p) { return p.differs === n; }); });
  $('pairs-intro').textContent = P.pairs.length
    ? 'Pairs of saved exercises at most two filters apart, as today’s Key reads them. A filter counts only where both hold options: a blank can just mean incomplete.'
    : 'No two saved exercises are within two filters of each other.';
  $('pairs').innerHTML = groups.map(function (g, n) {
    if (!g.length) return '';
    return '<details class="group"' + (n < 2 ? ' open' : '') + '><summary>' + NUMBER[n] + ' (' + g.length + ')</summary><ol>' + g.map(pairCard).join('') + '</ol></details>';
  }).join('');
  $('state').hidden = true; $('page').hidden = false;
}
$('chips').addEventListener('click', function (ev) {
  var b = ev.target.closest('button'); if (!b) return;
  var f = b.dataset.f;
  Array.prototype.forEach.call($('chips').children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
  Array.prototype.forEach.call($('list').children, function (li) { li.hidden = !!f && li.dataset.k.split(' ').indexOf(f) < 0; });
});
$('list').addEventListener('toggle', function (ev) {
  var d = ev.target; if (!d.classList || !d.classList.contains('all') || !d.open) return;
  var box = d.querySelector('.opts'); if (box.childNodes.length) return;
  try { box.innerHTML = optionsTable(d.closest('li').dataset.id); } catch (e) { box.textContent = 'Couldn’t read its options.'; }
}, true);

// ---- loading, failing, and saying when what shows is not current
async function readKey() {
  var r = await fetch(KEY_URL + '?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}
async function start() {
  var args = hashArgs(); who = lifter(args);
  if (!who) { state('<span>Open from the Log or a link with #tester=</span>'); return; }
  state('<span class="spin" aria-hidden="true"></span><span>Loading your exercises…</span>');
  $('stale').hidden = true;
  var key, rows, rulings;
  var k = readKey(), r = Promise.all([readSince(SERVER, GROUP_CODE, who), readRulingRows(SERVER, GROUP_CODE, 0, walkRulings)]);
  try { key = await k; } catch (e) { r.catch(function () {}); failed('Couldn’t load the Key.'); return; }
  try { var got = await r; rows = got[0].rows; seq = got[0].seq; rulings = got[1].rows; } catch (e) { failed('Couldn’t load your exercises. Check your connection, then try again.'); return; }
  P = prepare(key, rows, rulings); readAt = new Date();
  $('drawn').textContent = 'Key ' + P.keyVersion + ' · loaded ' + clock(readAt);
  render();
  if (args.check) check();
}
// When he comes back to the tab, the page reads the database again and says so if the Key or his rows changed.
async function stale() {
  if (!P || document.visibilityState !== 'visible') return;
  try {
    var key = await readKey(), more = await readSince(SERVER, GROUP_CODE, who, seq);
    if (String(key.version) !== P.keyVersion || more.rows.length) { $('stale-text').textContent = 'This changed since ' + clock(readAt) + '.'; $('stale').hidden = false; }
  } catch (e) {}
}
document.addEventListener('visibilitychange', stale);
$('reload').addEventListener('click', function () { location.reload(); });
window.addEventListener('hashchange', function () { if (lifter(hashArgs()) !== who) start(); });

// #check: the sha256 of everything the pages draw (walk.ts `whole`), to compare with `node describer/backlog.ts <lifter> --check`.
async function check() {
  var c = $('check-out'); c.textContent = 'Walking every exercise…'; c.hidden = false; delete c.dataset.sha;
  await new Promise(function (ok) { setTimeout(ok, 30); });
  var out = whole(P);
  var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(out)));
  var hex = Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  c.textContent = out.exercises.length + ' exercises walked · sha256 ' + hex; c.dataset.sha = hex;
}
start();
