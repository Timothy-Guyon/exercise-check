// cases.ts: what is still open on a saved exercise, worked out from what its record already holds and today's Key
// (the founder, 9 Dec 2026 02:11 UTC: "a tool for viewing the backlog of cases to inspect (mechanically
// derived/queried)"; the Technical Advisor's shape, naming-and-rules/backlog-tool/technical-advisor-shape.md).
// Pure, with no fs, fetch or process: the Naming walk page calls it through walk.ts, and the desk calls it through
// backlog.ts, so the page and the loop read one finding. It reads, it never decides: a case is a place to look for a
// rule or a name, never a rule's source (writing-rules.md, law 4), and nothing here writes or hides anything.
//
// A case is one thing the lifter said in the Log about one saved exercise, with whether today's Key already does it:
//   should_be_filled   he ticked "Should have been filled this way" on a filter: one case for each option he had selected
//   should_be_default  he ticked "Should have been the default" on a filter: one case for each option he had selected
//   cant_be_true       he struck an option through: it can't be true of this exercise
//   removed            he removed an option a rule gives, without striking it through
//   doesnt_apply       he answered a filter "doesn't apply"
//   not_sure           he answered a filter "not sure"
//   note               words he typed, on a filter or on the whole exercise (never the desk's own notes on its edits)
//   addition           an option he typed under "other…" (the glossary's addition): one case for each filter and option
//   needs_name         a standing rule says an option it holds needs a name of its own (name-requirements.ts)
//   numbered           the name it shows is told apart by a number
//   no_name            it shows no name
//   same_name          it shows the same name as another saved exercise, case and spaces ignored (`others` names them)
// `open` is true while today's Key does not do it, false once it does (`now` says how), and null where no Key can
// settle it (a note).
//
// flags.ts reads the same ticks and strike-throughs one RESPONSE at a time, as recorded, for the Rule Candidate Queue
// (flags.md). This file reads one SAVED EXERCISE as it stands: his selected options and the options he removed (heldOf), with
// today's fills beside them, the reading the walk's rows are drawn from, so a case and its row never disagree. The two
// share the engine's readers (holdsIn for a muscle counted upward, `written` for a default, canAsk and effectsOf), and
// a strike-through is settled as the Log's crossStands settles it.
import { heldOf, fillsOf, effectsOf, canAsk, answersOf, optionsOf, isMulti, holdsIn, written, cancelled, survivorOf, noteIn, noteTapsOn, exerciseSkips, aliasOfOne, nameOf, nameKey, optionSetOf, KEY, } from "./engine.js";
import { standingRequirements, needsOwnName } from "./name-requirements.js";
// Everything he said on this exercise, oldest first: the response it was saved from and each later one that landed a
// set on it, its edits not closed (and those of an exercise merged into it), and a Move onto it. An edit the desk wrote
// is left out: its note is the desk's own word for its change, and it carries nothing of his.
function saidOn(s, e) {
    const find = (id) => s.exercises.find((x) => x.id === id);
    const is = (id) => !!id && survivorOf(find, id) === e.id;
    const out = [];
    for (const d of s.descriptions)
        if (!d.abandoned && is(d.exerciseId))
            out.push({ t: d.endedAt || d.startedAt, ownMarks: d.ownMarks, note: d.note, taps: d.taps || [] });
    for (const x of s.exercises)
        if (is(x.id))
            for (const ed of x.edits ?? [])
                if (!cancelled(ed) && ed.app !== 'desk')
                    out.push({ t: ed.t, ownMarks: ed.ownMarks, note: ed.note, taps: ed.taps || [] });
    for (const m of s.moves)
        if (is(m.to))
            out.push({ t: m.t, ownMarks: m.ownMarks, note: m.note, taps: m.taps || [] });
    return out.sort((a, b) => a.t.localeCompare(b.t));
}
// His selected options with one option taken away (a filter of one option, with the filter), or with a whole filter.
const lessOption = (picks, k, v) => {
    const rest = { ...picks };
    if (isMulti(k)) {
        rest[k] = (rest[k] || []).filter((x) => x !== v);
        if (!rest[k].length)
            delete rest[k];
    }
    else
        delete rest[k];
    return rest;
};
const lessFilter = (picks, k) => Object.fromEntries(Object.entries(picks).filter(([x]) => x !== k));
const inKey = (k, v) => KEY.attributes.some((a) => a.key === k) && (v === undefined || optionsOf(k).includes(v));
// reqs: every name-requirement row read (requirementsOf); the standing ones are worked out here.
// The rulings must be held (holdRulings) before this is called, as for walk.ts.
export function casesOf(s, e, reqs) {
    const held = heldOf(e);
    const view = optionSetOf(e); // the exercise as today's Key reads it
    const fx = effectsOf(view);
    const given = fillsOf(held.picks, {}).fills; // what the rules give with nothing removed
    const asked = (k) => canAsk(view, k) && !fx.skip.includes(k);
    const open = (now) => ({ open: true, now });
    const settled = (now) => ({ open: false, now });
    // A tick on an option he selected. Settled once a rule gives that option with his own tap on it taken away, or, for
    // "the default", once a default line gives it on the filter before any tap on it.
    const tick = (kind, k, v) => {
        const mine = (held.picks[k] || []).includes(v);
        if (holdsIn(k, fillsOf(mine ? lessOption(held.picks, k, v) : held.picks, held.removed).fills[k] || [], v))
            return settled('fills');
        if (!mine)
            return settled(inKey(k, v) ? 'gone' : 'not in key');
        if (kind === 'should_be_default' && (written(KEY.defaults)(k, fillsOf(lessFilter(held.picks, k), held.removed).coords, [])?.value || []).includes(v))
            return settled('default');
        return open('selected');
    };
    // A struck option, read over every list of its filter as the Log's crossStands reads it. Open while a rule gives it
    // (it stays off this exercise only because he took it off) or the Key still offers it; settled once the Key removes
    // it here on every list, no longer asks the filter here, or has no such option, and where he selects it himself now.
    const struck = (q, v) => {
        const ks = answersOf(q);
        if (!ks.some((k) => inKey(k, v)))
            return settled('not in key');
        if (ks.some((k) => holdsIn(k, held.picks[k] || [], v)))
            return settled('held');
        if (ks.some((k) => holdsIn(k, given[k] || [], v)))
            return open('given');
        if (ks.every((k) => (fx.exclude[k] || []).includes(v)))
            return settled('removes');
        if (!ks.some(asked) && !ks.some((k) => (view[k] || []).length))
            return settled('not asked');
        return open('offered');
    };
    // A filter he answered "doesn't apply" or "not sure". Settled once the Key fills it here or no longer asks it here.
    const skipped = (q) => {
        const ks = answersOf(q);
        if (!ks.some((k) => inKey(k)))
            return settled('not in key');
        if (ks.some((k) => (view[k] || []).length))
            return settled('fills');
        return ks.some(asked) ? open('asked') : settled('not asked');
    };
    // One case per kind, filter, option and words: said twice, the later saying stands, in the place of the first.
    const found = new Map();
    const idOf = (c) => `${c.kind}|${c.filter ?? ''}|${c.option ?? ''}|${c.text ?? ''}`;
    const add = (c) => { const was = found.get(idOf(c)); if (!was || c.t > was.t)
        found.set(idOf(c), c); };
    for (const said of saidOn(s, e)) {
        for (const kind of ['should_be_filled', 'should_be_default']) {
            for (const [k, vs] of Object.entries(said.ownMarks?.[kind] || {}))
                for (const v of vs || [])
                    add({ kind, filter: k, option: v, t: said.t, ...tick(kind, k, v) });
        }
        for (const [q, vs] of Object.entries(said.ownMarks?.cant_be_true || {}))
            for (const v of vs || [])
                add({ kind: 'cant_be_true', filter: answersOf(q)[0], option: v, t: said.t, ...struck(q, v) });
        if (said.note && said.note.trim())
            add({ kind: 'note', filter: null, option: null, text: said.note.trim(), t: said.t, open: null });
        // An option he typed under "other…". Settled once today's Key has it on that filter, or once the exercise no
        // longer holds it; open while it holds it and the Key does not.
        for (const tap of said.taps) {
            if (tap.kind !== 'other' || !tap.attr || typeof tap.value !== 'string' || !tap.value.trim())
                continue;
            const k = answersOf(tap.attr)[0] ?? tap.attr;
            const v = tap.value;
            add({ kind: 'addition', filter: k, option: v, t: tap.t, ...(inKey(k, v) ? settled('in key') : (held.picks[k] || []).includes(v) ? open('typed') : settled('gone')) });
        }
    }
    // An option he removed without striking it through (a struck one is the case above). Open while a rule would still
    // give it. The engine holds a removed option off by the option itself (fillsOf's `off`), never by a part of it, so
    // this test is by the option itself too: a case and the walk's removed row then say the same thing.
    for (const [q, vs] of Object.entries(held.removed))
        for (const v of vs || []) {
            if (found.has(idOf({ kind: 'cant_be_true', filter: answersOf(q)[0], option: v })))
                continue;
            add({ kind: 'removed', filter: q, option: v, t: '', ...(answersOf(q).some((k) => (given[k] || []).includes(v)) ? open('given') : settled('not given')) });
        }
    // A filter he answered "doesn't apply" or "not sure" and holds no option for (exerciseSkips, the one reader).
    for (const [q, why] of Object.entries(exerciseSkips(s, e)))
        add({ kind: why === 'doesnt_apply' ? 'doesnt_apply' : 'not_sure', filter: q, option: null, t: '', ...skipped(q) });
    // The exercise's note (Log 11.127, log-finder-feed.md "A set's note, an exercise's note, a filter's note"): one plain
    // note, on no filter. A filter's note stands on the filter for every exercise, so it is no case of one exercise.
    {
        const taps = noteTapsOn(s, { exercise: e.id });
        const text = noteIn(taps, 'exercise').trim();
        if (text)
            add({ kind: 'note', filter: null, option: null, text, t: [...taps].reverse().find((t) => t.on === 'exercise')?.t ?? '', open: null });
    }
    // Its name. A standing rule's need comes first; a number that tells it apart is said only where no rule already asks.
    const shown = aliasOfOne(e, nameOf(e));
    const needs = needsOwnName([e], standingRequirements(reqs));
    for (const n of needs)
        add({ kind: 'needs_name', filter: n.requirement.question, option: n.requirement.value, ...(n.entries.length ? { text: n.entries.join(', ') } : {}), t: n.requirement.t, ...open('no name') });
    if (!shown.text)
        add({ kind: 'no_name', filter: null, option: null, t: '', ...open('no name') });
    else if (!needs.length && 'told' in shown && shown.told && /^\d+$/.test(shown.told))
        add({ kind: 'numbered', filter: null, option: null, t: '', ...open('no name') });
    // The same name as another saved exercise not merged into one, case and spaces ignored. It goes once one is renamed.
    if (shown.text) {
        const others = s.exercises.filter((x) => x.id !== e.id && !x.mergedInto && nameKey(aliasOfOne(x, nameOf(x)).text) === nameKey(shown.text))
            .sort((x, y) => x.createdAt.localeCompare(y.createdAt) || x.id.localeCompare(y.id)).map((x) => x.id);
        if (others.length)
            add({ kind: 'same_name', filter: null, option: null, t: '', ...open('no name'), others });
    }
    return [...found.values()];
}
// What a list row counts: the cases today's Key has not settled, and the notes no Key can.
export const openCases = (cases) => cases.filter((c) => c.open !== false);
