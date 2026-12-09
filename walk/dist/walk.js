// walk.ts: the Naming walk's meaning, each saved exercise's taps replayed on a Key, as one list per exercise.
// Pure, with no fs, fetch or process, so the Log's bundler can build it into a page; walk-data.ts is its Node wrapper.
// Each row is one option or a run of options of one filter given at one tap:
//   S selected, D a default he kept, F filled by a rule, R a rule gives it and the exercise holds it as removed.
// reads = the rows whose options the rule or default line reads; lane = the gutter lane its line runs down, if read.
import { holdKey, readKey, renamed, labelOf, answerWords, answersOf, optionsOf, heldOf, fillsOf, optionSetOf, survivorOf, notesIn, everyFilterNoteTap, matches, KEY, holdRulings, standingRulings, readAnswers, holdsAll, inNames, nameKey, inAskedOrder, aliasOfOne, nameOf } from "./engine.js";
import { fresh, stateOf, rulingsOf, requirementsOf, TABLES, RULING_TABLES, REQUIREMENT_TABLES } from "./rows.js";
import { casesOf } from "./cases.js";
import { fewApart } from "./review.js";
const lab = (k) => labelOf(k, []);
// Where several lines give the same option on these options, the page shows the one that reads the fewest filters, the
// simplest true reason; the line the engine fired first where they tie (the founder's "Doesn't just the rope tell us
// this much?", 2026-12-08: his Cable crunch's load at hands is given by the crunch line and by the rope alone).
const simplest = (fk, x, view, first) => {
    // Counted as the page draws them: the filters the line names that hold an option here, then the ones still blank.
    const size = (l) => { const ks = [...new Set(named(l.when))]; const held = ks.filter((k) => (view[k] || []).length).length; return held * 100 + (ks.length - held); };
    const all = KEY.lines.filter((l) => (l.fill?.[fk] || []).includes(x) && matches(view, l.when));
    return all.reduce((best, l) => (!best || size(l) < size(best) ? l : best), first);
};
// The filters a condition names, through $or and $and.
const named = (c) => Object.entries(c || {}).flatMap(([k, v]) => (k === '$or' || k === '$and') ? v.flatMap(named) : k.startsWith('$') ? [] : [k]);
const says = (conds, view) => conds.map((c) => (view[c] || []).length ? `${lab(c)}: ${view[c].map((y) => answerWords(c, y, view)).join(', ')}` : `${lab(c)}: (not answered)`).join(' + ');
const ROLES = ['target', 'synergists', 'stabilizers'];
// The replay (was why3.ts): the exercise's selected options in the order given, with defaults, fills and removed options.
function replay(e, order) {
    const held = heldOf(e);
    const removed = held.removed || {};
    const keys = Object.keys(held.picks).filter((k) => (held.picks[k] || []).length);
    const byLabel = new Map(keys.map((k) => [lab(k), k]));
    const seq = order.map((l) => { const k = byLabel.get(l); if (!k)
        throw new Error(`${e.id}: no selected filter labelled ${l}; selected: ${keys.map(lab).join(' | ')}`); return k; });
    const notInOrder = keys.filter((k) => !seq.includes(k)).map(lab);
    const defaults = KEY.defaults || [];
    const lines = [];
    const unplaced = [];
    let picks = {};
    let prev = {};
    const told = new Set();
    const toldOption = new Set();
    const heldOff = (fk) => [...(removed[fk] || []), ...(ROLES.includes(fk) ? ROLES.flatMap((r) => removed[r] || []) : [])];
    seq.forEach((k, i) => {
        const n = i + 1;
        const before = fillsOf(picks, removed);
        const on = defaults.filter((l) => l.default[k] && matches(before.coords, l.when));
        picks = { ...picks, [k]: held.picks[k] };
        const f = fillsOf(picks, removed);
        lines.push({ t: 'S', n, filter: lab(k), option: held.picks[k].map((x) => answerWords(k, x, f.coords)).join(', '), k, vs: [...held.picks[k]] });
        if (on.length && !(before.fills[k] || []).length) {
            const value = [...new Set(on.flatMap((l) => l.default[k]))];
            const kept = value.length === held.picks[k].length && value.every((x) => held.picks[k].includes(x));
            const conds = [...new Set(on.flatMap((l) => named(l.when)))];
            lines.push({ t: 'D', n, filter: lab(k), option: value.map((x) => answerWords(k, x, f.coords)).join(', '), kept, conds: says(conds, before.coords) });
        }
        for (const fk of Object.keys(f.fills)) {
            for (const x of (f.fills[fk] || []).filter((y) => !(prev[fk] || []).includes(y))) {
                const hit = f.fired.find((r) => (r.added[fk] || []).includes(x));
                const line = simplest(fk, x, f.coords, hit ? KEY.lines[hit.at] : null);
                lines.push({ t: 'F', n, filter: lab(fk), option: answerWords(fk, x, f.coords), conds: says(line ? [...new Set(named(line.when))] : [], f.coords), k: fk, vs: [x] });
            }
        }
        // what a rule gives here that this exercise holds as removed (a muscle removed in one role is held off in every role)
        const open = fillsOf(picks, {});
        for (const fk of Object.keys(open.fills)) {
            for (const x of open.fills[fk] || []) {
                if (!heldOff(fk).includes(x) || (f.fills[fk] || []).includes(x) || told.has(fk + '=' + x))
                    continue;
                told.add(fk + '=' + x);
                toldOption.add(x);
                const hit = open.fired.find((r) => (r.added[fk] || []).includes(x));
                const line = simplest(fk, x, open.coords, hit ? KEY.lines[hit.at] : null);
                lines.push({ t: 'R', n, filter: lab(fk), option: answerWords(fk, x, open.coords), conds: says(line ? [...new Set(named(line.when))] : [], open.coords), k: fk, vs: [x] });
            }
        }
        prev = f.fills;
    });
    for (const rk of Object.keys(removed))
        for (const x of removed[rk] || [])
            if (!toldOption.has(x))
                unplaced.push({ t: 'R', n: 0, filter: lab(rk), option: x, conds: '', k: rk, vs: [x] });
    return { lines, notInOrder, unplaced };
}
const optsOf = (text) => text.split(',').map((x) => x.trim());
function splitConds(conds) {
    const yes = [];
    const blank = [];
    for (const part of conds.split(' + ').filter(Boolean)) {
        const at = part.indexOf(': ');
        const k = part.slice(0, at);
        const v = part.slice(at + 2);
        if (v === '(not answered)') {
            if (!blank.includes(k))
                blank.push(k);
        }
        else if (!yes.some(([a, b]) => a === k && b === v))
            yes.push([k, v]);
    }
    return { yes, blank };
}
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Rows, sources and lanes (was wires.py): the same picture, drawn from the replay.
// tag = the exercise's id: a row's id is that id plus the row's filter and option, so it stays the same when the list grows
function build(tag, lines) {
    const rows = [];
    const notes = [];
    for (const ln of lines) {
        if (ln.t === 'S')
            rows.push({ id: '', kind: 'S', n: ln.n, filter: ln.filter, option: ln.option, opts: optsOf(ln.option), yes: [], blank: [], reads: [], k: ln.k, vs: [...ln.vs] });
        else if (ln.t === 'D') {
            const s = rows[rows.length - 1];
            if (ln.kept) {
                s.kind = 'D';
                const c = splitConds(ln.conds);
                s.yes = c.yes;
                s.blank = c.blank;
            }
            else
                notes.push(`default ${ln.filter} ${ln.option} at tap ${ln.n} passed over, drawn as selected`);
        }
        else if (ln.t === 'F') {
            // a run of fills of one filter at one tap is one row, as the page has always shown them
            const last = rows[rows.length - 1];
            const c = splitConds(ln.conds);
            if (last && last.kind === 'F' && last.n === ln.n && last.filter === ln.filter) {
                last.opts.push(ln.option);
                last.option = last.opts.join(', ');
                last.vs.push(...ln.vs);
                for (const y of c.yes)
                    if (!last.yes.some(([a, b]) => a === y[0] && b === y[1]))
                        last.yes.push(y);
                for (const b of c.blank)
                    if (!last.blank.includes(b))
                        last.blank.push(b);
            }
            else
                rows.push({ id: '', kind: 'F', n: ln.n, filter: ln.filter, option: ln.option, opts: [ln.option], yes: c.yes, blank: c.blank, reads: [], k: ln.k, vs: [...ln.vs] });
            if (!ln.conds)
                notes.push(`no rule found for ${ln.filter} ${ln.option}`);
        }
        else {
            const c = splitConds(ln.conds);
            rows.push({ id: '', kind: 'R', n: ln.n, filter: ln.filter, option: ln.option, opts: optsOf(ln.option), yes: c.yes, blank: c.blank, reads: [], k: ln.k, vs: [...ln.vs] });
        }
    }
    // a filled row's still-blank filters leave out any filter it reads an option of
    for (const r of rows)
        if (r.kind === 'F')
            r.blank = r.blank.filter((b) => !r.yes.some(([k]) => k === b));
    const seen = new Set();
    for (const r of rows) {
        let id = `${tag}-${slug(r.filter + ' ' + r.option)}`;
        if (seen.has(id))
            id += '-' + r.kind.toLowerCase();
        seen.add(id);
        r.id = id;
    }
    rows.forEach((r, pos) => {
        for (const [k, v] of r.yes) {
            const want = new Set(optsOf(v));
            let hit = false;
            rows.forEach((r2, p2) => {
                if (r2 === r || r2.kind === 'R' || r2.filter !== k || !r2.opts.some((o) => want.has(o)))
                    return;
                if (((r2.kind === 'S' || r2.kind === 'D') && p2 < pos) || r2.kind === 'F') {
                    if (!r.reads.includes(r2.id))
                        r.reads.push(r2.id);
                    hit = true;
                }
            });
            if (!hit)
                notes.push(`${r.filter} ${r.option} reads ${k}: ${v}, and no row above holds it`);
        }
    });
    const posOf = new Map(rows.map((r, p) => [r.id, p]));
    for (const r of rows)
        r.reads.sort((a, b) => posOf.get(a) - posOf.get(b));
    // lanes: a source keeps one lane from the first row its line touches down to the last option that reads it
    const last = new Map();
    rows.forEach((r, pos) => { for (const s of r.reads)
        last.set(s, Math.max(last.get(s) ?? -1, pos, posOf.get(s))); });
    const busy = [];
    for (const sid of [...last.keys()].sort((a, b) => posOf.get(a) - posOf.get(b))) {
        const start = Math.min(posOf.get(sid), ...rows.filter((r) => r.reads.includes(sid)).map((r) => posOf.get(r.id)));
        for (let k = 0; k <= busy.length; k++) {
            if (k === busy.length)
                busy.push(-1);
            if (busy[k] < start) {
                rows[posOf.get(sid)].lane = k;
                busy[k] = last.get(sid);
                break;
            }
        }
    }
    const count = (k) => rows.filter((r) => r.kind === k).reduce((a, r) => a + r.opts.length, 0);
    const out = rows.map((r) => {
        const o = { id: r.id, kind: r.kind, filter: r.filter, option: r.option, reads: r.reads };
        if (r.kind === 'S' || r.kind === 'D')
            o.n = r.n;
        if (r.lane !== undefined)
            o.lane = r.lane;
        if (r.kind !== 'S' && r.blank.length)
            o.blank = r.blank;
        return o;
    });
    // Each row's filter and options as the Key holds them, by row id, with the tap it belongs to (a fill and a removed
    // option belong to the tap that gave them).
    const keys = Object.fromEntries(rows.map((r) => [r.id, { filter: r.k, options: r.vs, n: r.n ?? 0 }]));
    return { counts: { selected: count('S') + count('D'), defaults: count('D'), filled: count('F'), removed: count('R') }, rows: out, lanes: busy.length, notes, keys };
}
// The tap order: each selected filter in the order its first option was tapped on the exercise's response (the card's
// options, on a response that opened from a card), with the index of that tap in the response's taps. Read from the
// response's taps, so the rows must carry the sittings.
function tapOrder(s, e) {
    const held = heldOf(e);
    const keys = Object.keys(held.picks).filter((k) => (held.picks[k] || []).length);
    // `listed` keeps only exercises whose saved response is in the rows, so `d` is always found here.
    const d = s.descriptions.find((y) => y.id === e.descriptionId);
    if (!d)
        throw new Error(`${e.id}: its response ${e.descriptionId} is not in the rows`);
    const seq = [];
    (d.taps || []).forEach((t, at) => { if ((t.kind === 'answer' || t.kind === 'card_answer') && keys.includes(t.attr) && !seq.some((x) => x.k === t.attr))
        seq.push({ k: t.attr, at }); });
    return seq;
}
// The exercises the page lists (technical-advisor-live-page-build-choices.md, 1): every exercise of the lifter that
// has a saved name response in the rows, that is, a live exercise (not merged into another) whose response, the
// sitting it was saved from, is in the rows; newest first.
export function listed(s) {
    return s.exercises.filter((e) => !e.mergedInto && s.descriptions.some((d) => d.id === e.descriptionId))
        .sort((x, y) => y.createdAt.localeCompare(x.createdAt) || x.id.localeCompare(y.id));
}
// The one place an exercise's walk is built. s = the lifter's record read from the rows; e = the exercise;
// A row's id and the notes belong to this one exercise (build's tag is its id).
// live = listed(s), made once by the caller.
// `out` is the walk, as it has always been; `keys` and `seq` are for placing the exercise's cases on its rows.
function walkOne(s, e, live) {
    const seq = tapOrder(s, e);
    const { lines, notInOrder, unplaced } = replay(e, seq.map((x) => lab(x.k)));
    const b = build(e.id, lines);
    for (const u of unplaced)
        b.notes.push(`${u.filter} ${u.option} is removed, and no rule gives it on this Key`);
    if (notInOrder.length)
        b.notes.push(`held, not in the tap order: ${notInOrder.join(', ')}`);
    const sets = (s.sets || []).filter((t) => t.exerciseId === e.id).length;
    const shown = aliasOfOne(e, nameOf(e));
    const more = {};
    // entry: the options of the name the exercise shows (number or word included), as the expert's list holds
    // it: of the standing rulings that passed with that name whose every option the exercise holds, the one with the
    // fewest options (the earliest ruled on a tie), each option as [filter label, words] in the Key's filter order. The
    // rulings come from describer_rulings (rows.ts RULING_TABLES), not from the lifter's own rows. A name the list does
    // not hold has no entry: "Barbell row 2" is told apart by its number, and no ruling names it.
    const optionCount = (c) => Object.entries(c).filter(([k, vs]) => inNames(k) && Array.isArray(vs)).reduce((n, [, vs]) => n + vs.length, 0);
    const ruled = standingRulings().filter((r) => r.verdict === 'passed' && shown.text && nameKey(r.name) === nameKey(shown.text))
        .map((r) => ({ t: r.t, answers: readAnswers(r.answers).answers })).filter((r) => holdsAll(e.coords, r.answers))
        .sort((x, y) => optionCount(x.answers) - optionCount(y.answers) || x.t.localeCompare(y.t))[0];
    if (ruled)
        more.entry = (KEY.attributes || []).filter((a) => inNames(a.key) && (ruled.answers[a.key] || []).length)
            .flatMap((a) => inAskedOrder(a.key, ruled.answers[a.key], e.coords).map((v) => [lab(a.key), answerWords(a.key, v, e.coords)]));
    // compareTo: the same-name group review-place.ts's twins check reads (nameKey of the shown name before any number
    // or word that tells it apart, among exercises with a name). An exercise told apart in that group (its shown name carries
    // `told`) compares to the group's earliest exercise by createdAt; the earliest, and an exercise alone, compare to none.
    const base = (x) => nameKey(('name' in x && x.name) || x.text);
    if (shown.from && shown.told) {
        const first = live.filter((o) => { const a = aliasOfOne(o, nameOf(o)); return a.from && base(a) === base(shown); })
            .sort((x, y) => x.createdAt.localeCompare(y.createdAt) || x.id.localeCompare(y.id))[0];
        if (first && first.id !== e.id)
            more.compareTo = first.id;
    }
    // savedTap: where the exercise was saved from another's card. On its response, the tap that took a saved exercise's
    // card (kind 'edit', naming an exercise other than this one) comes after `afterTap` of its filters in tap order, and
    // `moreFrom` is the tap-order number of its first filter tapped after the card's options. A response with no card
    // taken has none.
    // `listed` keeps only exercises whose saved response is in the rows, so `d` is always found here.
    const d = s.descriptions.find((y) => y.id === e.descriptionId);
    const taps = d.taps || [];
    const took = taps.findIndex((t) => t.kind === 'edit' && t.exerciseId && t.exerciseId !== e.id);
    if (took >= 0) {
        let cardTo = took;
        taps.forEach((t, at) => { if (at > took && t.kind === 'card_answer')
            cardTo = at; });
        const after = seq.findIndex((x) => x.at > cardTo);
        more.savedTap = { afterTap: seq.filter((x) => x.at < took).length, moreFrom: after < 0 ? seq.length + 1 : after + 1 };
    }
    return { out: { id: e.id, name: shown.text, createdAt: e.createdAt, sets, ...more, counts: b.counts, rows: b.rows, lanes: b.lanes, notInOrder, notes: b.notes }, keys: b.keys, seq };
}
// The tables of the rulings door the walk reads: the name rulings, and the rules that require a name.
export const walkRulings = (table) => !!RULING_TABLES[table] || !!REQUIREMENT_TABLES[table];
function place(s, e, w, cases) {
    const rows = w.out.rows;
    const first = (k) => (k ? answersOf(k)[0] : '');
    const p = { name: [], on: {}, after: {}, end: [], notes: [], rest: [] };
    const lastOfTap = (n) => { let last = ''; for (const r of rows)
        if (w.keys[r.id].n === n)
            last = r.id; return last; };
    const d = s.descriptions.find((y) => y.id === e.descriptionId);
    const byTaps = (q) => {
        let at = -1;
        (d?.taps || []).forEach((t, i) => { if (t.attr && first(t.attr) === first(q))
            at = i; });
        if (at < 0)
            return null;
        const n = w.seq.filter((x) => x.at < at).length;
        return n ? lastOfTap(n) : '';
    };
    const lastRowOf = (q) => { let last = null; for (const r of rows)
        if (r.kind !== 'R' && first(w.keys[r.id].filter) === first(q))
            last = r.id; return last; };
    const newRow = (q, group) => {
        const at = lastRowOf(q) ?? byTaps(q);
        if (at === null)
            p.end.push(group);
        else
            (p.after[at] ||= []).push(group);
    };
    const noRow = (c) => { if (c.open === false)
        p.rest.push(c);
    else
        p.end.push([c]); };
    const struck = new Map();
    for (const c of cases) {
        const k = c.key.filter, v = c.key.option;
        if (c.kind === 'needs_name' || c.kind === 'numbered' || c.kind === 'no_name' || c.kind === 'same_name')
            p.name.push(c);
        else if (c.kind === 'note')
            p.notes.push(c);
        else if (c.kind === 'cant_be_true')
            (struck.get(first(k)) || struck.set(first(k), []).get(first(k))).push(c);
        else if (c.kind === 'doesnt_apply' || c.kind === 'not_sure') {
            if (c.open === false)
                p.rest.push(c);
            else
                newRow(k, [c]);
        }
        else {
            const removed = c.kind === 'removed';
            const r = rows.find((x) => (x.kind === 'R') === removed && (removed ? first(w.keys[x.id].filter) === first(k) : w.keys[x.id].filter === k) && w.keys[x.id].options.includes(v));
            if (r)
                (p.on[r.id] ||= []).push(c);
            else
                noRow(c);
        }
    }
    // One filter's struck options together, the open ones first, each part in the Key's order of options. A filter whose
    // struck options are all settled has no row.
    for (const [q, group] of struck) {
        const at = (c) => { const i = optionsOf(c.key.filter).indexOf(c.key.option); return i < 0 ? 1e6 : i; };
        group.sort((a, b) => Number(a.open === false) - Number(b.open === false) || at(a) - at(b));
        if (group.every((c) => c.open === false))
            p.rest.push(...group);
        else
            newRow(q, group);
    }
    return p;
}
// key = the served Key's JSON; rows = one lifter's rows as describer_since gives them, sittings included;
// rulings = the group's rows as describer_rulings gives them, kept by walkRulings (each name's entry, and the rules that
// require a name). No hand input.
// prepare holds the Key and the rulings and reads the record once; `list` is what the page lists at open, and `one`
// walks one exercise when its row first opens (walkOne stays the one place an exercise's walk is built).
// Each listed exercise carries its cases (cases.ts casesOf, the one finding), and the list puts those with a case
// still open first; inside each part the newest comes first, as before. `placed` says where each case of one exercise
// sits on its card.
export function prepare(key, rows, rulings) {
    holdKey(readKey(key));
    holdRulings(rulingsOf(rulings.filter((r) => !!RULING_TABLES[r.table])));
    const reqs = requirementsOf(rulings.filter((r) => walkRulings(r.table)));
    const s = renamed(stateOf(rows.filter((r) => !!TABLES[r.table]), fresh()));
    const live = listed(s);
    const shownCase = (e, c) => ({ ...c, filter: c.filter ? lab(c.filter) : null, option: c.filter && c.option ? answerWords(c.filter, c.option, e.coords) : null, key: { filter: c.filter, option: c.option } });
    const find = (id) => s.exercises.find((x) => x.id === id);
    const setsOn = (id) => s.sets.filter((x) => !!x.exerciseId && survivorOf(find, x.exerciseId) === id).length;
    const all = live.map((e) => ({ id: e.id, name: aliasOfOne(e, nameOf(e)).text, createdAt: e.createdAt, sets: setsOn(e.id), cases: casesOf(s, e, reqs).map((c) => shownCase(e, c)) }));
    const isOpen = (x) => x.cases.some((c) => c.open !== false);
    const list = [...all.filter(isOpen), ...all.filter((x) => !isOpen(x))];
    // An exercise is walked once, when its row first opens; `one` and `placed` read the same walk.
    const walks = new Map();
    const walked = (id) => {
        const was = walks.get(id);
        if (was)
            return was;
        const e = live.find((x) => x.id === id);
        if (!e)
            throw new Error(`${id} is not listed`);
        const now = { e, w: walkOne(s, e, live) };
        walks.set(id, now);
        return now;
    };
    const one = (id) => walked(id).w.out;
    const placed = (id) => { const { e, w } = walked(id); return place(s, e, w, all.find((x) => x.id === id).cases); };
    // The pairs at most FEW filters apart, each exercise read as its option set (optionSetOf).
    const opts = new Map(live.map((e) => [e.id, optionSetOf(e)]));
    const order = (KEY.attributes || []).map((a) => a.key);
    const side = (e, k) => {
        const view = opts.get(e.id);
        const picks = heldOf(e).picks[k] || [];
        const vs = order.includes(k) ? inAskedOrder(k, view[k] || [], view) : (view[k] || []);
        return vs.map((v) => ({ words: order.includes(k) ? answerWords(k, v, view) : v, filled: !picks.includes(v) }));
    };
    const pairs = fewApart(live, opts).map((p) => {
        const a = find(p.a), b = find(p.b);
        const ca = opts.get(p.a), cb = opts.get(p.b);
        const held = (k) => (ca[k] || []).length > 0 || (cb[k] || []).length > 0;
        const keys = [...order, ...[...new Set([...Object.keys(ca), ...Object.keys(cb)])].filter((k) => !order.includes(k))].filter(held);
        return { a: p.a, b: p.b, kind: p.kind, differs: p.differs.length, filters: keys.map((k) => ({ filter: lab(k), a: side(a, k), b: side(b, k), differs: p.differs.includes(k), blank: p.blank[0].includes(k) || p.blank[1].includes(k) })) };
    });
    // His notes on a filter: each stands on its filter for every exercise, so it is no case of one exercise (cases.ts).
    const filterNotes = Object.entries(notesIn(everyFilterNoteTap(s))).map(([k, text]) => ({ filter: lab(k), text }));
    return { keyVersion: String(KEY.version), list, one, placed, pairs, filterNotes };
}
// Everything the pages draw, for comparing two readings by one sha256 (each page's #check and backlog.ts --check): each
// exercise's walk, its cases and where they sit, the pairs few filters apart, and his notes on a filter.
export function whole(p) {
    return { keyVersion: p.keyVersion, exercises: p.list.map((x) => p.one(x.id)), cases: p.list.map((x) => ({ id: x.id, cases: x.cases, placed: p.placed(x.id) })), pairs: p.pairs, filterNotes: p.filterNotes };
}
export function walk(key, rows, rulings) {
    const p = prepare(key, rows, rulings);
    return { keyVersion: p.keyVersion, exercises: p.list.map((x) => p.one(x.id)) };
}
