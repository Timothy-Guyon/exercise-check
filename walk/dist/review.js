// The exercise review (describer/review-queue.md; the founder's "Reviewing a saved exercise", 6 Dec 2026): which of a
// lifter's saved exercises need a look at the desk, in what order, and what each is compared with. Pure: it reads
// what it is handed and fetches nothing; name-review.ts `review` hands it the server's record and writes the marks.
import { KEY, closestTo, coordKey, fillsOf, nameOf } from "./engine.js";
// At most this many filters may differ, answered on both, for a pair to be "a few" apart: the line checkTwins draws,
// his "one or two filters apart" (2026-11-28 21:35:05 UTC).
export const FEW = 2;
// The options an exercise holds after today's fills: selected and filled alike, a blank left out (a fill the Key
// decides is no difference; the Domain Expert, 2026-11-29).
export const optionsOf = (e) => Object.fromEntries(Object.entries(fillsOf(e.coords).coords).filter(([, vs]) => Array.isArray(vs) && vs.length));
// Two exercises filter by filter: same, blank on one side, or different. A blank is a kind of its own and is never
// read as a choice (his words, 2026-12-06 20:37:03 UTC: "blank on a filter can just mean incomplete!").
export function compared(a, b) {
    const qs = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((q) => coordKey({ q: a[q] || [] }) !== coordKey({ q: b[q] || [] }));
    const differs = qs.filter((q) => (a[q] || []).length && (b[q] || []).length);
    const blank = [qs.filter((q) => !(a[q] || []).length), qs.filter((q) => !(b[q] || []).length)];
    const kind = differs.length > FEW ? 'many differ' : differs.length ? 'a few differ'
        : !blank[0].length && !blank[1].length ? 'duplicate' : blank[0].length && blank[1].length ? 'blanks both' : 'blanks one side';
    return { kind, differs, blank };
}
// Every pair of `live` at most FEW filters apart, counted as `compared` counts (answered on both; a blank is no
// difference), nearest first, and where they tie in the order the pairs are met. `opts` holds each one's option set.
export function fewApart(live, opts) {
    const out = [];
    for (let i = 0; i < live.length; i++)
        for (let j = i + 1; j < live.length; j++) {
            const c = compared(opts.get(live[i].id), opts.get(live[j].id));
            if (c.differs.length <= FEW)
                out.push({ a: live[i].id, b: live[j].id, ...c });
        }
    return out.map((p, at) => ({ p, at })).sort((x, y) => x.p.differs.length - y.p.differs.length || x.at - y.at).map((x) => x.p);
}
// Related (review-queue.md): the finder's own closest rule (the Key's `closest`, Log 11.115, read through closestTo), so
// the review list and the finder agree on what is close. A pair the rule lists in its first tier and that shares the
// Key's first filter (the movement) is related, classed by `compared`; one in the first tier on another movement is a
// lookalike when it is otherwise at most FEW filters apart, which is how a wrong movement shows; the lower tier is too
// far to review against. A Key served without the part (before 10.114) falls back to the movement and a shared option
// on the joints. Names no filter: the first filter is read off the Key.
const shares = (a, b, q) => (a[q] || []).some((v) => (b[q] || []).includes(v));
export function relation(a, b) {
    const head = KEY.attributes[0]?.key;
    if (!head)
        return null;
    const close = closestTo(a, [b], (x) => x);
    if (close === null) {
        if (!shares(a, b, 'joints'))
            return null;
    }
    else if (!close.length || close[0].tier !== 1)
        return null;
    if (shares(a, b, head))
        return compared(a, b).kind;
    return compared(a, b).differs.filter((q) => q !== head).length <= FEW ? 'lookalike' : null;
}
// When an exercise last changed: saved, edited, named.
const changed = (e) => [e.createdAt, ...(e.edits || []).map((x) => x.t), e.name?.t || '', e.shown?.t || ''].sort().pop() || '';
export const reads = (e) => nameOf(e) || e.shown?.text || '(no name)';
// What comparing one exercise with the rest of its lifter's record finds (review step 2): its related exercises, each
// classed by `compared`; its whole could-be-the-same group (the founder, 2026-12-06 21:54:59 UTC: "Do we merge these two
// or are there other more complete dumbbell curl records to merge them into?"), every related exercise reached through
// pairs where nothing disagrees, most complete first; the filters two members of that group disagree on (each agrees
// with a third that leaves it blank), which a merge card shows before anything merges; and how many were checked.
// `opts`: each exercise's options after today's fills (optionsOf), worked out once by the caller.
export function relatedOf(e, live, opts) {
    const mine = opts.get(e.id);
    const related = [];
    for (const o of live) {
        if (o.id === e.id)
            continue;
        const kind = relation(mine, opts.get(o.id));
        if (!kind || kind === 'many differ')
            continue;
        const c = compared(mine, opts.get(o.id));
        related.push({ id: o.id, reads: reads(o), kind, differs: c.differs, blank: c.blank });
    }
    const same = new Set([e.id]);
    for (let grew = true; grew;) {
        grew = false;
        for (const o of live)
            if (!same.has(o.id) && [...same].some((x) => { const k = relation(opts.get(x), opts.get(o.id)); return k === 'duplicate' || k === 'blanks one side' || k === 'blanks both'; })) {
                same.add(o.id);
                grew = true;
            }
    }
    const ids = [...same].sort((x, y) => Object.keys(opts.get(y)).length - Object.keys(opts.get(x)).length);
    const clash = [...new Set(ids.flatMap((x, i) => ids.slice(i + 1).flatMap((y) => compared(opts.get(x), opts.get(y)).differs)))];
    const checked = live.filter((o) => o.id !== e.id && relation(mine, opts.get(o.id)) !== null).length;
    return { related, same: ids, clash, checked };
}
// The exercises due a review, in the order the founder works them (review-queue.md): `first` lifters' first, then one
// movement at a time by sets logged on it in the last 30 days, then within a movement the most complete first.
export function reviewQueue(lifters, marks, waitingIds, first, now) {
    const due = [];
    const since = new Date(new Date(now).getTime() - 30 * 864e5).toISOString();
    const setsBy = new Map();
    for (const l of lifters) {
        const recent = l.sets.filter((s) => !s.deleted && s.t >= since);
        for (const e of l.live) {
            const m = String((e.coords.movement || [])[0] || '');
            setsBy.set(`${l.tester}|${m}`, (setsBy.get(`${l.tester}|${m}`) || 0) + recent.filter((s) => s.exerciseId === e.id).length);
        }
        const opts = new Map(l.live.map((e) => [e.id, optionsOf(e)]));
        for (const e of l.live) {
            const { related, same: sameIds, clash, checked } = relatedOf(e, l.live, opts);
            const mark = marks.find((x) => x.lifter === l.tester && x.id === e.id);
            const why = [];
            if (!mark)
                why.push('never reviewed');
            else {
                if (changed(e) > mark.t)
                    why.push('saved or edited since its review');
                if (coordKey(opts.get(e.id)) !== mark.options)
                    why.push(`its options read differently under Key ${KEY.version} than under ${mark.key}`);
                const moved = related.filter((r) => changed(l.live.find((o) => o.id === r.id)) > mark.t);
                if (moved.length)
                    why.push(`a related exercise changed since: ${moved.map((r) => r.reads).join(', ')}`);
            }
            if (waitingIds.has(e.id))
                why.push('a name waits for your review');
            if (!why.length)
                continue;
            const pairs = related.filter((r) => r.kind !== 'a few differ');
            const step = !mark || changed(e) > (mark?.t || '') ? 1 : pairs.length || related.length ? 2 : 3;
            due.push({ lifter: l.tester, id: e.id, reads: reads(e), movement: String((e.coords.movement || [])[0] || '(no movement)'), why, step, related, filled: Object.keys(opts.get(e.id)).length, same: sameIds, checked, clash });
        }
    }
    const rank = (t) => (first.includes(t) ? first.indexOf(t) : first.length);
    return due.sort((a, b) => rank(a.lifter) - rank(b.lifter)
        || (setsBy.get(`${b.lifter}|${b.movement}`) || 0) - (setsBy.get(`${a.lifter}|${a.movement}`) || 0)
        || a.movement.localeCompare(b.movement) || b.filled - a.filled || a.reads.localeCompare(b.reads));
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const STEP = { 1: 'Step 1, check it on its own', 2: 'Step 2, compare', 3: 'Step 3, name it' };
export const SAYS = {
    'duplicate': 'same options: merge?', 'blanks one side': 'only blanks differ: was one incomplete?', 'blanks both': 'blanks on both: the same exercise?',
    'a few differ': 'a few differ: slip or variation?', 'many differ': '', 'lookalike': 'another movement, otherwise close: was the movement a slip?',
};
// The list at the top of the names page: one movement per block, each exercise with the step it is on, why it is due
// and the related exercises step 2 brings up. Each exercise links to its row in the tree when it has one (#w-<id>).
export function reviewList(due, rows, places = new Set()) {
    if (!due.length)
        return '<section id="rv"><h2>Exercises to review</h2><p>None: every exercise matches its last review.</p></section>';
    const by = new Map();
    for (const d of due) {
        const k = `${d.lifter} · ${d.movement}`;
        (by.get(k) || by.set(k, []).get(k)).push(d);
    }
    const names = new Map(due.flatMap((d) => [[d.id, d.reads], ...d.related.map((r) => [r.id, r.reads])]));
    // `places`: the exercises drawn at their place in the tree (review-place.ts), linked as #s-<lifter>-<id> before a waiting name's row.
    const link = (id, text, lifter = '') => (places.has(`${lifter}/${id}`) ? `<a href="#s-${lifter}-${id}">${esc(text)}</a>` : rows.has(id) ? `<a href="#w-${id}">${esc(text)}</a>` : esc(text));
    const blocks = [...by].map(([k, ds]) => `<details class="rvm"><summary>${esc(k)} <span class="dim">${ds.length} to review</span></summary><ol>${ds.map((d) => `<li id="rv-${d.id}"><b>${link(d.id, d.reads, d.lifter)}</b> <span class="dim">${STEP[d.step]} · ${esc(d.why.join('; '))}</span><div class="dim">${d.same.length > 1 ? `Could be one exercise, all ${d.same.length}: ${d.same.map((x) => esc(names.get(x) || x)).join(', ')} (most complete first)${d.clash.length ? `, but two of them disagree on ${esc(d.clash.join(', '))}` : ''}` : 'No other saved exercise could be the same'}; ${d.checked} related checked.</div>${d.related.length ? `<ul>${d.related.map((r) => `<li>${link(r.id, r.reads, d.lifter)}: ${SAYS[r.kind]}${r.differs.length ? ` <span class="dim">(${esc(r.differs.join(', '))})</span>` : ''}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ol></details>`).join('');
    return `<section id="rv"><h2>Exercises to review</h2><p class="dim">${due.length} exercises, one movement at a time, your most logged movements first (the steps: "Reviewing a saved exercise").</p>${blocks}</section>`;
}
