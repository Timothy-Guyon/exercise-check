// The terms and claims by name, in the build's order (describer-key.ts reads them for its checks and the Key's format;
// reach.ts reads LOGIC). Each list is the keys of its type, so tsc refuses a term or a claim added to one and not the
// other (describer/typescript-move.md, commit 5; until then describer-key.py held them, beside a scan of App.tsx).
// How this code reads a Key's parts: a number the build's format hash takes in, raised by hand whenever the same parts
// are read a new way, so an older build never takes a Key written for the new reading. 2 came with the said lines'
// "a word is said once at its place" (said-once.md); the said lines left the Key in no-built-names.md, the number stays.
// 3 is raised for a second reason (saved-exercise.md, the conversion): it marks the builds that may write under a Key.
// A build from before it writes a saved Exercise without what was selected, so it must never take a Key served after
// the conversion; the server then refuses its sends for a name the desk has written under that Key, until it reloads.
export const READING = 3;
export const LOGIC = ['$and', '$or', '$nor'];
export const FIELD_OPS = ['$eq', '$ne', '$in', '$nin', '$all', '$size', '$exists', '$not', '$elemMatch'];
export const ONE_VALUE_OPS = ['$eq', '$ne', '$in', '$nin', '$not'];
export const ANSWER_PARTS = ['fill', 'skip', 'exclude', 'applies'];
export const QUESTION_PARTS = ['require'];
const sameTerms = [true, true, true, true];
void sameTerms;
// A re-read line (reread.md; the founder's "Build it now", 2026-11-25 19:18:15 UTC, decision 62): where `when` holds on
// a saved exercise's answers, read after `renamed`, each question in `set` reads as its option there and each question
// in `clear` reads as unanswered. `when` holds only "is one of" terms (REREAD_OPS), on any number of questions: the
// order of the lines does the work of "not" and "unanswered", the narrower line written above the wider one.
export const REREAD_PARTS = ['when', 'set', 'clear'];
export const REREAD_OPS = ['$in', '$all'];
const sameRereadParts = true;
void sameRereadParts;
// The Key held, and its version and date as the record and the foot read them (version 10.55): one Key at a time, bound
// with everything worked out from it by holdKey, below, and nowhere else.
export let KEY;
export let VERSION;
// The name a card shows, '' when none (version 10.78).
// A typed name shows unless a name the app gave was written after it, which is how a cleared name reads on another phone.
export const nameOf = (e) => (e?.name?.text && !(e.shown && e.shown.t > e.name.t) ? e.name.text : '');
// Where each set stands now: the `to` of the latest Move naming it, by `t`; a set no Move names stands where it was saved.
export function placedBy(moves) {
    const at = new Map();
    for (const m of [...moves].sort((a, b) => a.t.localeCompare(b.t)))
        for (const id of m.sets)
            at.set(id, m.to);
    return at;
}
// Version 10.4 named the muscle roles in ExRx's words (the founder's "Adopt them" and "do the rename rn", 2026-10-10):
// primary_muscle became target, assists synergists, and stabilizes stabilizers. A record read from this phone or from
// the server copy is read in the new names, so an Exercise saved before 10.4 still matches its repeat descriptions; the
// rows already on the server keep the names they were written in.
export const RENAMED = { primary_muscle: 'target', assists: 'synergists', stabilizes: 'stabilizers' };
export const renamedKey = (k) => RENAMED[k] || k;
export function renamedKeys(o) {
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [renamedKey(k), v]));
}
// A word the Key renamed (version 10.54, renamed-values.md, the founder's "From the top", 17:45:52 UTC 2026-10-22): an answer read
// from this phone or from the server copy is read in the Key's new word, as the names above are, so an Exercise saved
// with the old word still matches its repeat descriptions; the rows already on the server keep the old word, and a word
// typed into "other…" keeps its record of candidacy as typed. A record is read, never refused: a part it lacks stays
// lacking, and an option that isn't a list is kept as it is.
// Bound by holdKey from the held Key's renamed.
export let VALUE_RENAMED;
export const renamedValue = (k, v) => VALUE_RENAMED.get(k)?.get(v) ?? v;
export const renamedCoords = (c) => c && Object.fromEntries(Object.entries(c).map(([k, vs]) => {
    const key = renamedKey(k);
    return [key, Array.isArray(vs) ? unique(vs.map((v) => renamedValue(key, v)), (v) => v) : vs];
}));
// The founder's rename of 2026-10-18 (20:52:33 UTC, "Okay let's do Describe"): a find became a description. The rows
// already saved, on a phone and on the server, keep the old names, `finds`, `findId` and the tap kind 'find', and are
// read in the new ones, as the roles are.
export const renamedId = (x) => {
    const { findId, ...y } = x;
    return findId === undefined ? x : { descriptionId: findId, ...y };
};
export const renamedTap = (t) => {
    const attr = t.attr && renamedKey(t.attr);
    const v = t.value;
    return { ...t, kind: t.kind === 'find' ? 'describe' : t.kind, ...(attr ? { attr } : {}), ...(t.matched ? { matched: t.matched.map(renamedKey) } : {}),
        ...(attr && v !== undefined && VALUE_RENAMED.has(attr) ? { value: Array.isArray(v) ? v.map((x) => renamedValue(attr, x)) : renamedValue(attr, v) } : {}),
        ...(attr && t.removed && VALUE_RENAMED.has(attr) ? { removed: t.removed.map((x) => renamedValue(attr, x)) } : {}),
        ...(t.over ? { over: renamedCoords(t.over) } : {}) };
};
// A re-read (reread.md): a saved exercise's whole answers read as today's, where the Key's `reread` lines say one old
// word has become several, so a rename can't carry it. The answers are read through `renamed` first; then every line is
// tested against those options, never against another line's result, top to bottom, and for each question the first
// matching line that names it decides it: `set` gives its option, `clear` leaves it unanswered. `decided` lists the
// questions a line decided. A record is read, never refused: an option that isn't a list is kept as it is and matches
// no line. One pass is final, the build's refusals see to it, so reading the result again changes nothing.
// Bound by holdKey from the held Key's reread.
let REREAD = [];
export function readAnswers(c) {
    const answers = renamedCoords(c);
    if (!answers || !REREAD.length)
        return { answers, decided: [] };
    const saved = Object.fromEntries(Object.entries(answers).filter(([, vs]) => Array.isArray(vs)));
    const read = { ...answers };
    const decided = [];
    for (const l of REREAD) {
        if (!matches(saved, l.when))
            continue;
        for (const [q, vs] of Object.entries(l.set || {}))
            if (!decided.includes(q)) {
                decided.push(q);
                read[q] = [...vs];
            }
        for (const q of l.clear || [])
            if (!decided.includes(q)) {
                decided.push(q);
                delete read[q];
            }
    }
    return { answers: read, decided };
}
// An exercise read from this phone or from the server copy: its options, and each edit's before and after, through
// readAnswers. A question a re-read line decided counts as given, so it leaves `derived`; and the first time a line
// changes an exercise, the exercise keeps `was`, its options as they were stored, never written over and never read by
// the app: both apps save the state back after reading it, so without it a wrong guess line could be put right only
// from the server's old rows (reread.md, the marked compromise). Taps, marks and typed words keep their words.
export const renamedExercise = (e) => {
    const read = readAnswers(e.coords);
    const removed = e.removed && renamedCoords(e.removed);
    // What it holds as selected, read as its stored options are; its option set is then read from the held Key, not from
    // what was stored.
    const selected = e.selected && pruneOff(readAnswers(e.selected).answers);
    const now = selected && stored(selected, removed ?? {});
    return renamedId({ ...e, coords: now ? now.coords : read.answers, derived: now ? now.derived : (e.derived || []).map(renamedKey).filter((k) => !read.decided.includes(k)),
        ...(selected && { selected }),
        ...(removed && { removed }),
        ...(read.decided.length && !e.was && { was: e.coords }),
        ...(e.edits && { edits: e.edits.map((x) => renamedId({ ...x, before: readAnswers(x.before).answers, after: readAnswers(x.after).answers, taps: (x.taps || []).map(renamedTap) })) }) });
};
export function renamedDescription(f) {
    const g = { ...f, taps: (f.taps || []).map(renamedTap) };
    if (f.filled)
        g.filled = f.filled.map(renamedKey);
    if (f.defaulted)
        g.defaulted = f.defaulted.map(renamedKey);
    if (f.skipped)
        g.skipped = f.skipped.map(renamedKey);
    if (f.excluded)
        g.excluded = renamedCoords(f.excluded);
    if (f.ownMarks)
        g.ownMarks = Object.fromEntries(Object.entries(f.ownMarks).map(([m, c]) => [m, renamedCoords(c || {})]));
    return g;
}
export const renamedAddition = (a) => renamedId({ ...a, attr: renamedKey(a.attr) });
export function unique(xs, key) {
    const seen = new Set();
    return xs.filter((x) => { const k = key(x); if (seen.has(k))
        return false; seen.add(k); return true; });
}
export const additionKey = (a) => [a.t, a.descriptionId, a.attr, a.value].join('\u0000');
export const renamed = ({ finds = [], ...s }) => ({ ...s, exercises: s.exercises.map(renamedExercise),
    descriptions: [...finds, ...s.descriptions].map(renamedDescription), sets: s.sets.map(renamedId),
    values: renamedCoords(s.values),
    additions: unique(s.additions.map(renamedAddition), additionKey) });
export const pad = (n) => (n < 10 ? '0' : '') + n;
export const clock = (iso) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
// The table, applied forward after each tap.
export const has = (coords, k) => (coords[k] || []).length > 0;
export const isMulti = (k) => !!KEY.attributes.find((a) => a.key === k)?.multi;
// A term the exercise finder can't read stops it, where it would read as false and leave its line unfired; tsc and the build
// keep the Key from holding one.
export const unreadable = (what) => { throw new Error(`the app can't read ${what} in the Key`); };
// What is left of the terms once each is read by name: nothing, so a term the types gain and this code doesn't read
// fails tsc.
export const readAll = (unread) => { for (const term in unread)
    unreadable(term); };
// One value against the terms inside $elemMatch.
export const valueMeets = (v, terms) => {
    const { $eq, $ne, $in, $nin, $not, ...unread } = terms;
    readAll(unread);
    return ($eq === undefined || v === $eq) && ($ne === undefined || v !== $ne) && ($in === undefined || $in.includes(v))
        && ($nin === undefined || !$nin.includes(v)) && ($not === undefined || !valueMeets(v, $not));
};
// A response's values for one question against its terms, as MongoDB reads an array field.
export const valuesMeet = (vs, terms) => {
    const { $exists, $eq, $ne, $in, $nin, $all, $size, $not, $elemMatch, ...unread } = terms;
    readAll(unread);
    return ($exists === undefined || $exists === vs.length > 0) && ($eq === undefined || vs.includes($eq))
        && ($ne === undefined || !vs.includes($ne)) && ($in === undefined || $in.some((w) => vs.includes(w)))
        && ($nin === undefined || !$nin.some((w) => vs.includes(w))) && ($all === undefined || $all.every((w) => vs.includes(w)))
        && ($size === undefined || (vs.length > 0 && vs.length === $size)) && ($not === undefined || !valuesMeet(vs, $not))
        && ($elemMatch === undefined || vs.some((v) => valueMeets(v, $elemMatch)));
};
let RELATED = new Map();
let ATTR = new Map();
// Under question q: the option and every option under it, at any depth; and every option above it. An option in no
// tree, a typed one or any option of a question with none, is a set of one with nothing above it.
export const within = (q, a) => RELATED.get(q)?.within.get(a) ?? new Set([a]);
export const above = (q, a) => RELATED.get(q)?.above.get(a) ?? new Set();
// Whether a list's options make option v true on it: a role counts upward, so a muscle, or a part of it, in a role
// makes that muscle true there, and a coarser one doesn't. Read by the flags sort (flags.ts) and by the cases of a
// saved exercise (cases.ts), so a tick is settled the same way in both.
export const holdsIn = (q, vs, v) => vs.some((w) => w === v || within(q, v).has(w));
// The answers directly under one, in order: none where q's answers form no tree.
export const childrenOf = (q, a) => RELATED.get(q)?.children[a] ?? [];
// Whether an option draws as a parent though it shows no children: a root of a relation whose every root is a parent.
export const rootParent = (q, a) => !!RELATED.get(q)?.every_root_parent && above(q, a).size === 0;
// Counts upward (the founder, 2026-10-31 20:35 UTC): a question's answer is read as its options and every option above
// them, so a condition on back meets lats, and one on lats never meets back. Those above come in no promised order.
export const upward = (q, vs) => {
    const up = new Set(vs.flatMap((v) => [...above(q, v)]));
    return up.size ? [...vs, ...[...up].filter((m) => !vs.includes(m))] : vs;
};
// One above or below the other in q's tree.
export const nearOf = (q, a, b) => a !== b && (within(q, a).has(b) || within(q, b).has(a));
// Whether answer a under q and answer b under r can't both be selected, by the Key's relations: the same option under
// two questions of one list, or, where the list says never both, an option and one above or below it.
export const cantBoth = (q, a, r, b) => {
    // A list that takes one option holds one (tap rule step two, one-engine.md): two of its options can't both be selected.
    if (q === r && a !== b && !isMulti(q) && answersOf(q).length === 1)
        return true;
    const rel = RELATED.get(q);
    if (!rel || rel !== RELATED.get(r))
        return false;
    return a === b ? q !== r : rel.never_both && nearOf(q, a, b);
};
// A list joins whole conditions, by $and, $or or $nor; anything else is a question's terms.
export const matches = (coords, c) => Object.entries(c).every(([k, x]) => x === undefined ? true
    : !Array.isArray(x) ? valuesMeet(upward(k, coords[k] || []), x)
        : k === '$and' ? x.every((s) => matches(coords, s))
            : k === '$or' ? x.some((s) => matches(coords, s))
                : k === '$nor' ? !x.some((s) => matches(coords, s))
                    : unreadable(k));
// A filter an applies line names has options, and is asked in the flow or under "more…", only while an applies line
// naming it matches the view (the founder, 2026-10-13 01:27:25 UTC, "Write as rules": a joint's action once its joint
// is ticked; rules-are-facts.md: where a filter has options is a fact). Every other filter applies everywhere.
// Bound by holdKey from the held Key's lines.
let withApplies;
export const filterApplies = (view, k) => !withApplies.has(k) || KEY.lines.some((l) => (l.applies || []).includes(k) && matches(view, l.when));
// The filters a question answers: the questions that share its list of answers (the muscle question its three),
// every other question its own.
export const answersOf = (k) => RELATED.get(k)?.questions ?? [k];
// A filter's lists and words, read from the Key (tap rule step two, piece 3; until then MUSCLE_ROLES, ROLES, isRole and
// ROLE_WORDS named the muscle filter's three lists here): the filter a list belongs to, its first list; whether a
// filter has several lists; a list's options; a list's word for one option; a filter's label on its line and a card;
// whether a card shows a list; whether a name's set of answers holds it. A list the Key doesn't say otherwise of shows
// on a card and counts in names.
export const filterOf = (k) => answersOf(k)[0];
export const severalLists = (k) => answersOf(k).length > 1;
export const optionsOf = (k) => ATTR.get(k)?.values ?? [];
export const oneWord = (k) => ATTR.get(k)?.one ?? k;
export const filterLabel = (k) => ATTR.get(filterOf(k))?.filter_label;
export const onCard = (k) => ATTR.get(k)?.on_card !== false;
export const inNames = (k) => ATTR.get(k)?.in_names !== false;
export const onUnnamed = (k) => ATTR.get(k)?.on_unnamed === true;
// Typed search (writing-rules.md, "A filter's own words for its lists"): whether a search reads list k's selected
// options; and the words it reads for option v of list k: v and every option above it, each with the filter's search
// words for it, so typed "back" finds a lat pulldown by its lats (counts upward, the founder, 2026-10-31 20:35 UTC). An
// option is read by its name, never by a wording's words, which are written for a question on one movement: "up" or
// "side" there would pull in every pull-up or side delt (the Domain Expert, naming-and-rules/search-words/
// domain-expert-search-verbatim.md, 1). Those above come in no promised order.
export const onSearch = (k) => ATTR.get(k)?.on_search === true;
export const searchWordsOf = (k, v) => {
    const extra = ATTR.get(filterOf(k))?.search_words ?? {};
    return [v, ...above(k, v)].flatMap((o) => [o, ...(extra[o] ?? [])]);
};
// How typed words find a name (Log 11.120, log-finder-feed.md "Typed search"; moved here from log/App.tsx so the
// build's checks of the search words and the app read one matcher). The words typed: lower case, split at anything
// not a letter or a digit, so "Hammer curl." (a dictated full stop) and "pull up" read as words.
export const wordsIn = (typed) => typed.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// A name read in its letters and digits alone, and where each of its words starts ("Pull-up": "pullup", at 0 and 4).
export const wordStarts = (name) => {
    const words = wordsIn(name);
    let n = 0;
    return { hay: words.join(''), at: words.map((w) => { const i = n; n += w.length; return i; }) };
};
// Found when every typed word starts where one of the names' words starts, read across the marks between them, so
// "pullup" finds Pull-up and "lat" finds Lat pulldown but not Plate Loaded (a word matched anywhere inside a name found
// every plate-loaded machine). Words typed side by side may also be one word of a name, so "pull up" finds Pullup and
// "wide pull down" finds Wide-grip lat pulldown: the typed words are read as runs, each run joined.
export const found = (words, names) => {
    const hays = names.map(wordStarts);
    const starts = (w) => hays.some((h) => h.at.some((i) => h.hay.startsWith(w, i)));
    const upTo = [true];
    for (let j = 1; j <= words.length; j++)
        upTo[j] = words.some((_, i) => i < j && upTo[i] && starts(words.slice(i, j).join('')));
    return upTo[words.length];
};
// A muscle holds one role at a time, the one the lifter's last tap gave it (version 10.37, one-role.md): a role a tap
// touched is answered, emptied or not, so a fill removed stays off; any other question is answered by an option.
export const answeredIn = (own, k) => (severalLists(k) ? own[k] !== undefined : has(own, k));
// A question has a line in the Description when it holds an option, the lifter's or a rule's; the muscle question counts
// a synergist or stabilizer only from the lifter's own options, since a rule's draw no line (version 10.52, the Technical
// Advisor's review of the row's muscle lines). The Queue's bands, Next, Keep and a struck line's unskip all read it, so a
// question stands in the Queue or in the Description, never both.
export const hasLine = (view, own, k) => has(view, k) || answersOf(k).some((r) => r !== k && has(own, r));
// Whether answer x under k can't be selected with an option the lifter's own options hold (cantBoth), which a fill of k
// then leaves out: the same muscle in another role (version 10.37), a muscle above or below one in any role (10.70).
export const cantJoin = (own, k, x) => answersOf(k).some((r) => (own[r] || []).some((v) => cantBoth(k, x, r, v)));
export function tapOption(own, filter, option, way = {}) {
    const t = way.removed;
    const view = withFills(own, t);
    const names = answersOf(filter);
    const lists = Object.fromEntries(names.map((k) => [k, t ? view.coords[k] || [] : own[k] || (view.filled.includes(k) ? view.coords[k] || [] : [])]));
    // Transitional, for the old standalone finder (root App.tsx) and tap-check.ts's frozen path alone: without `removed`,
    // once taps have left every list of a filter of several lists empty, the next tap starts the filter over ("Fill again").
    const restart = !t && names.length > 1 && names.every((k) => !lists[k].length) && names.some((k) => answeredIn(own, k));
    const heldIn = names.find((k) => lists[k].includes(option));
    let into;
    if (names.length === 1)
        into = way.toggles && heldIn ? undefined : filter;
    else if (way.want !== undefined)
        into = heldIn === way.want ? undefined : way.want;
    else {
        const open = way.open ?? names;
        const steps = [...names.filter((k) => open.includes(k)), ...names.filter((k) => !open.includes(k))];
        const blocked = names.some((k) => lists[k].some((v) => v !== option && cantBoth(k, v, steps[0], option)));
        into = blocked ? steps[0] : steps[(heldIn === undefined ? -1 : steps.indexOf(heldIn)) + 1];
    }
    const next = {};
    for (const k of names) {
        const kept = lists[k].filter((v) => v !== option && !(into !== undefined && cantBoth(into, option, k, v)));
        next[k] = k === into ? [...kept, option] : kept;
    }
    if (!t) {
        const changed = names.filter((k) => JSON.stringify(next[k]) !== JSON.stringify(lists[k]) || (k === into && !own[k]));
        return { lists: next, changed, into, restart, picks: {}, removed: {} };
    }
    const picks = {};
    for (const k of names) {
        const p = (own[k] || []).filter((v) => next[k].includes(v));
        picks[k] = k === into && !p.includes(option) ? [...p, option] : p;
    }
    const g = names[0];
    const off = new Set([...(t[g] || []), ...names.flatMap((k) => lists[k].filter((v) => !next[k].includes(v)))]);
    if (into !== undefined)
        off.delete(option);
    const removed = { ...t, [g]: [...off] };
    const changed = names.filter((k) => JSON.stringify(picks[k]) !== JSON.stringify(own[k] || []) || JSON.stringify(next[k]) !== JSON.stringify(lists[k]));
    return { lists: next, changed, into, restart, picks, removed };
}
// Whether a tap on an option moves the finder on by itself (the founder's idea, step two): every other option of its
// filter is one it can't be selected beside, as in a filter that takes one option.
export const movesOn = (filter, option, options) => answersOf(filter).length === 1 && options.every((v) => v === option || cantBoth(filter, option, filter, v));
// The table's fill lines, applied forward to what was answered: a line whose condition holds fills what is still
// unanswered, until nothing changes (version 2: a curl with the elbow ticked fills the elbow's action, flexion).
// An answer always wins over a fill: under "more" a filled question can be answered, and a role fill leaves out a
// muscle the lifter put in another role (version 10.37).
// A fill can hold several values (version 3), a sideways lunge's hip adduction and extension, and the fills of a
// question that takes several answers add up (version 10.9, writing-rules.md, law 7: a row's elbow and its
// shoulder); a question that takes one keeps its first fill, and the build refuses two lines that disagree.
export function withFills(own, removed) {
    const { coords, filled, fills } = fillsOf(own, removed);
    return { coords, filled, fills };
}
// The old-record reader (tap rule step two, piece 2; the Technical Advisor's spec, 4 Dec): a record from before piece 2
// holds no "removed", so every question it answered, an emptied role too, is read as taking off whatever the held
// Key fills there that its option lacks. Compromise (T96): the Key in use back then is not held. Read through it, the
// fills beside the picks are the fills the old record showed (0 differences over the check's bases, each muscle in
// each role and each role emptied).
export function removedOf(own) {
    const picks = Object.fromEntries(Object.entries(own).filter(([, v]) => v.length));
    const all = fillsOf(picks, {}).coords;
    const off = {};
    for (const k of Object.keys(own)) {
        if (!answeredIn(own, k))
            continue;
        const o = (all[k] || []).filter((x) => !(own[k] || []).includes(x));
        const g = answersOf(k)[0];
        if (o.length)
            off[g] = [...new Set([...(off[g] || []), ...o])];
    }
    return off;
}
// A saved Exercise read back as a response's picks and removed lists (piece 2), for an edit or a describe again:
// the options of the questions the rules did not fill are the picks, less any option the rules give beside the rest.
// An Exercise from before piece 2 had its removed lists written by the desk (`rewrite.ts removed`, at the ship, the
// founder's "add em"); one holding none has none removed. Compromise (T96): an Exercise holds a
// filter's picks and fills in one list, so they are told apart here; the shape it bends from stores the picks apart.
// Its cost: on reopening, a pick the rules also give leaves once its rule stops giving it.
export function heldOf(ex) {
    // An Exercise that holds what was selected is not worked back out of its option set (SPEC.md, the expand step).
    if (ex.selected)
        return { picks: { ...ex.selected }, removed: ex.removed ?? {} };
    const derived = ex.derived || [];
    const own = Object.fromEntries(Object.entries(ex.coords).filter(([k, vs]) => !derived.includes(k) && (vs.length > 0 || severalLists(k))));
    const removed = ex.removed ?? {};
    return { picks: lessGiven(Object.fromEntries(Object.entries(own).filter(([, vs]) => vs.length)), removed), removed };
}
// Of a filter of several options, the ones the rules do not give beside the rest: how an Exercise saved before the
// expand step, which holds a filter's selected options and fills in one list, has the two told apart at a reopening.
function lessGiven(from, removed) {
    const picks = { ...from };
    for (const k of Object.keys(picks)) {
        if (!isMulti(k))
            continue;
        for (const v of [...picks[k]]) {
            const less = { ...picks, [k]: picks[k].filter((x) => x !== v) };
            if (!less[k].length)
                delete less[k];
            if ((withFills(less, removed).coords[k] || []).includes(v))
                picks[k] = picks[k].filter((x) => x !== v);
        }
        if (!picks[k].length)
            delete picks[k];
    }
    return picks;
}
// A landed description read as picks and removed lists (piece 2): its options less the emptied lists, and per filter
// the removed list its last option tap carried; a trail from before piece 2 carries none and is read through
// removedOf. Compromise (T96): a describe-again or edit trail starts from its Exercise's lists, which are not read here,
// so a filter it never tapped reads none removed.
export function heldAt(d, own = d.answers ?? answersAt(d)) {
    const picks = Object.fromEntries(Object.entries(own).filter(([, vs]) => Array.isArray(vs) && vs.length));
    const marked = d.taps.filter((t) => t.removed && t.attr);
    if (!marked.length)
        return { picks, removed: removedOf(own) };
    const removed = {};
    for (const t of marked)
        removed[answersOf(t.attr)[0]] = t.removed;
    return { picks, removed };
}
// A muscle carried over from a fill follows the rules, with an option for each role it leaves or rejoins, and a muscle
// the lifter tapped stays where the tap put it (version 10.47, the Design Advisor's check of 10.45, the founder's "Take
// it off", 2026-10-17 20:07:37 UTC; 10.45 waited for the last muscle the lifter tapped to go). It leaves its role as soon
// as no rule gives it there, staying in `copied` while out, and comes back while a rule gives it again and no role holds
// it, as the carried list did on 10.46: a flat press's chest moved out of the target takes the triceps with it at once,
// a new target brings them back underlined, chest removed still empties every role so the next tap starts the
// question over as on 10.42, a restart's roles starting from no carried muscle, and no record holds a helper nobody
// tapped and no rule gives (one-role.md). Since version 10.48 it follows them after any change to the response's
// answers, a tap, a typed value or a Back, not only a muscle tap: on 10.47 a press's elbow unticked after "Which
// muscle?" left the triceps a synergist no rule gave, unmarked, and Save stored them (the Technical Advisor's test,
// 2026-10-18). Each writer runs it last, on the options and `copied` it has just written; opening an edit or a line
// changes no option.
// An answer leaves when its question stops applying (version 10.48, one-screen.md; the founder's model, "every change
// re-evaluates the rules"): a question an applies line allowed on `before`, the answers as they were before this write,
// and none allows now loses its option, with a `left` tap, and the rules run again on what is left, until nothing
// else leaves. A pick made where no line allowed the question stays, marked on its own tap (law 4), since it never
// applied before the write either.
// After a change, with what was removed held (piece 2): an option whose question no longer applies leaves, and
// nothing else moves, since the fills are read again beside the picks every time (the founder's "every change
// re-evaluates the rules"). `before` is the description before the change, with its own removed lists.
export function followPicks(own, removed, t, before, beforeOff) {
    const coords = { ...own };
    const taps = [];
    const left = [];
    const applies = (c, off, k) => filterApplies(withFills(c, off).coords, k);
    for (let gone = true; gone;) {
        gone = false;
        for (const k of Object.keys(coords)) {
            if (!has(coords, k) || applies(coords, removed, k) || !applies(before, beforeOff, k))
                continue;
            delete coords[k];
            left.push(k);
            gone = true;
            taps.push({ t, kind: 'left', attr: k });
        }
    }
    return { coords, left, taps };
}
export function follow(own, copied, t, before) {
    const coords = { ...own };
    const marks = { ...copied };
    const taps = [];
    const applies = (c, k) => filterApplies(withFills(c).coords, k);
    const left = [];
    for (let gone = true; gone;) {
        gone = false;
        for (const k of Object.keys(coords)) {
            if (!answeredIn(coords, k) || applies(coords, k) || !applies(before, k))
                continue;
            delete coords[k];
            delete marks[k];
            left.push(k);
            gone = true;
            taps.push({ t, kind: 'left', attr: k });
        }
    }
    for (const k of KEY.attributes.map((a) => a.key).filter(severalLists)) {
        if (!marks[k]?.length || !coords[k])
            continue;
        const given = withFills(Object.fromEntries(Object.entries(coords).filter(([x]) => x !== k))).coords[k] || [];
        const held = answersOf(k).flatMap((r) => coords[r] || []);
        const back = marks[k].filter((v) => !held.includes(v) && !cantJoin(coords, k, v) && given.includes(v));
        const kept = [...coords[k].filter((v) => !marks[k].includes(v) || given.includes(v)), ...back];
        if (kept.length === coords[k].length && !back.length)
            continue;
        coords[k] = kept;
        taps.push({ t, kind: 'answer', by: 'rule', attr: k, value: coords[k] });
    }
    return { coords, copied: marks, left, taps };
}
// `removed` (tap rule step two, piece 2; one-engine.md): given, the fills sit beside the lifter's picks on a filter of
// several answers, never on one the lifter took off, and `fills` holds what the rules added; without it the record is
// read as before piece 2, where any option of the lifter's, an emptied role too, closed the question to the rules.
export function fillsOf(own, removed) {
    const coords = { ...own };
    const filled = [];
    const fills = {};
    const closed = (k) => (removed ? has(own, k) && !isMulti(k) : answeredIn(own, k));
    const off = (k, x) => !!removed && (removed[answersOf(k)[0]] || []).includes(x);
    const by = {};
    const fired = [];
    const apply = () => {
        let changed = false;
        KEY.lines.forEach((l, at) => {
            if (!l.fill || !matches(coords, l.when))
                return;
            for (const [k, v = []] of Object.entries(l.fill)) {
                if (closed(k) || (has(coords, k) && !isMulti(k)))
                    continue;
                const add = v.filter((x) => !(coords[k] || []).includes(x) && !cantJoin(own, k, x) && !off(k, x));
                if (!add.length)
                    continue;
                coords[k] = [...(coords[k] || []), ...add];
                fills[k] = [...(fills[k] || []), ...add];
                changed = true;
                if (!filled.includes(k) && !(removed && has(own, k)))
                    filled.push(k);
                if (by[k] === undefined)
                    by[k] = at;
                const f = fired.find((x) => x.at === at) || fired[fired.push({ at, added: {} }) - 1];
                f.added[k] = [...(f.added[k] || []), ...add];
            }
        });
        return changed;
    };
    while (apply())
        ;
    return { coords, filled, fills, by, fired };
}
// The other line kinds, read on the options with their fills. A skipped question is not asked; an excluded answer is
// not offered in the questions asked (version 4); a required one is asked, and Save waits for it (version 5). Which
// other filters are asked is the Key's own strategy's (ASKED_FILTERS, below), never a line's (rules-are-facts.md). The
// build stops on a line or a row of the Key's table asking what a skip line skips on one description (law 7), so
// nothing here weighs the two. That search leaves out descriptions where a hide has taken an option off, which law 4
// lets a user keep, so on one of those a row could still meet a skip; none does today (the one skip line, no direction
// on a crunch, meets none of the rows asking the direction, each on another movement). Under "more" every question and answer stays open, and an option there wins, marked in
// the record, as an option over a fill is: a wrong line never stops the true value being logged.
export function effectsOf(coords) {
    const on = KEY.lines.filter((l) => matches(coords, l.when));
    const each = (part) => [...new Set(on.flatMap((l) => l[part] || []))];
    const named = {};
    for (const l of on)
        for (const [k, vs = []] of Object.entries(l.exclude || {}))
            named[k] = [...new Set([...(named[k] || []), ...vs])];
    const exclude = Object.fromEntries(Object.entries(named).map(([k, vs]) => [k, hidesOf(k, vs)]));
    return { skip: each('skip'), exclude, require: each('require') };
}
// A role's hides on a muscle question, read both ways (version 10.70, muscle-tree.md): a hide of a muscle covers every
// muscle under it, as the build reads the Key's hides; and a muscle every part of which is hidden is hidden too, since a
// role counts upward and no part is left to hold it (the Technical Advisor's review: lower body on a curl). Read over
// all of a role's hides at once, since one line hides the quads and another the calves.
export const hidesOf = (k, vs) => {
    const rel = RELATED.get(k);
    if (!rel || !Object.keys(rel.children).length)
        return vs;
    const down = new Set(vs.flatMap((v) => [...within(k, v)]));
    if (!rel.exhaustive)
        return [...down];
    const up = (m) => down.has(m) || (childrenOf(k, m).length > 0 && childrenOf(k, m).every(up));
    return [...down, ...(KEY.attributes.find((a) => a.key === k)?.values ?? []).filter((m) => !down.has(m) && up(m))];
};
// The questions a condition names, through $and, $or and $nor.
export const conditionKeys = (c) => Object.entries(c).flatMap(([k, x]) => (x === undefined ? [] : Array.isArray(x) ? x.flatMap(conditionKeys) : [k]));
// A condition less one question's terms: what the rest of a response must meet for that question's answer to decide
// the line.
export const without = (c, q) => Object.fromEntries(Object.entries(c).flatMap(([k, x]) => (k === q || x === undefined ? [] : [[k, Array.isArray(x) ? x.map((s) => without(s, q)) : x]])));
export function chainOf(own) {
    const { coords, by, fired } = fillsOf(own);
    const under = (l, self) => { const k = conditionKeys(l.when).find((q) => by[q] !== undefined && by[q] !== self); return k === undefined ? undefined : by[k]; };
    const links = [
        ...fired.map(({ at, added }) => ({ at, line: KEY.lines[at], added, under: under(KEY.lines[at], at), depth: 0 })),
        ...KEY.lines.flatMap((line, at) => (!line.fill && matches(coords, line.when) ? [{ at, line, under: under(line, at), depth: 0 }] : [])),
    ];
    const out = [];
    const seen = new Set();
    const walk = (parent, depth) => {
        for (const l of links)
            if (l.under === parent && !seen.has(l.at)) {
                seen.add(l.at);
                out.push({ ...l, depth });
                walk(l.at, depth + 1);
            }
    };
    walk(undefined, 0);
    for (const l of links)
        if (!seen.has(l.at)) {
            seen.add(l.at);
            out.push(l);
        }
    return out;
}
// One rule (version 10.40, chain-fold.md, the founder's "One rule", 2026-10-17 03:11:22 UTC): lines one tap of the
// founder's wrote over a table, which the Key names in `one_rule`, the Filter's today. They still run line by line; the
// chain and the why… lists count them once, an item where the first of them stands, its rows every one in the list.
// Bound by holdKey from the held Key's one_rule.
export let RULE_OF;
export function asRules(ls) {
    const out = [];
    const firsts = new Map();
    for (const l of ls) {
        const r = RULE_OF.get(l.at);
        const rows = r === undefined ? undefined : firsts.get(r);
        if (rows)
            rows.push(l);
        else if (r === undefined)
            out.push(l);
        else {
            firsts.set(r, [l]);
            out.push({ ...l, rows: firsts.get(r) });
        }
    }
    return out;
}
// Save waits for every question a require line names that can be asked (version 5): the muscle on strength work, and
// on a stretch the joints and each ticked joint's action, are require lines since the founder's 2026-10-13 01:29:52 UTC
// "Yes fix all of these!"; until then the Key's settings said it by the kind of exercise.
export const saveable = (coords) => effectsOf(coords).require.every((k) => has(coords, k) || !filterApplies(coords, k));
// A place (version 10.48, one-screen.md; the founder's model of 2026-10-19, "the latest answer's questions on top"):
// where an option stands in the order answered. The lifter's own options by `order` (answerOrder); a filled
// answer at the place of its source, the newest answer among those the lines that gave it read, a read that is itself
// a fill taking that fill's place; a fill whose lines read no option (a read by presence alone reads none) older than
// them all.
export const OLDEST = -1;
export function placesOf(own, fills, order) {
    const places = {};
    order.filter((k) => k in own).forEach((k, i) => { places[k] = i; });
    for (const { at, added } of fills.fired) {
        const source = Math.max(OLDEST, ...conditionKeys(KEY.lines[at].when).filter((q) => has(fills.coords, q) && places[q] !== undefined).map((q) => places[q]));
        for (const k of Object.keys(added))
            places[k] = Math.max(places[k] ?? OLDEST, source);
    }
    return places;
}
export const ASKED_FILTERS = {
    // The Key's own strategy, the only one until a strategy works out which filters to ask from where filters apply: the
    // rows of the Key's table that hold here, then the require lines that hold, each in the Key's order. No tap names it
    // yet, so a response with no `filter_asks` tap was shaped by this one (the Technical Advisor's shape, rules-are-facts.md).
    key: {
        words: "the Key's table", plain: "The filters the Key's table names here are asked, with every filter Save waits for; the rest are offered",
        asked: (view) => [
            ...KEY.asked_where.filter((r) => matches(view, r.when)).flatMap((r) => r.filters.map((filter) => ({ filter, reads: conditionKeys(r.when) }))),
            ...KEY.lines.filter((l) => l.require && matches(view, l.when)).flatMap((l) => (l.require || []).map((filter) => ({ filter, reads: conditionKeys(l.when) }))),
        ],
    },
};
export const RUNGS = {
    // The Key's waits here: a filter waits while a filter is still to come whose lines could fill it on this view, or
    // whose option a row of the Key's table reads to ask it (order-from-facts.md: a wait only through lines that can no
    // longer fire here is dropped).
    waits: { words: 'what could fill a filter here first', plain: 'A filter waits until the filters that could fill it here are answered', score: (k, w) => (w.here.waits(k).some((p) => p !== k && w.left.has(p)) ? 1 : 0) },
    // The filter the newest pick opened: the Key's table asked it there, or Save waits for it there.
    newest: { words: 'what your last pick opened', plain: 'The filter your last pick opened comes next', score: (k, w) => { const p = w.place(k); return Number.isFinite(p) ? -p : Infinity; } },
    // A filter comes after one still to come whose option could hide one of its options here (order-from-facts.md; the
    // founder's "Direction first", 2026-10-18 21:46:29 UTC: a lateral raise hides bent over before posture is asked).
    // Two filters that could hide each other's options both score 1, and the next rung decides.
    hides: { words: 'what could hide its options first', plain: 'A filter comes after a filter still to come that could hide one of its options', score: (k, w) => (w.here.hiddenBy(k).some((p) => p !== k && w.left.has(p)) ? 1 : 0) },
    key: { words: "the Key's list", plain: "Anything still tied goes in the Key's list order", score: (k) => { const i = KEY.attributes.findIndex((a) => a.key === k); return i < 0 ? KEY.attributes.length : i; } },
};
// Every filter order is a rung too, ranking by its own list (made once per move by the app, rule 16).
const orderRung = (name) => ({ words: FILTER_ORDERS[name]?.words ?? name, score: (k, w) => { const i = (w.firsts[name] || []).indexOf(k); return i < 0 ? Infinity : i; } });
// The Key's own ladder: the rules' rungs first, the Key's list last. The `order` rung, the Key's order lines, went with
// them (rules-are-facts.md); `hides` came in directly above the list (order-from-facts.md), so it settles only what
// the list settled.
export const TODAY = ['waits', 'newest', 'hides', 'key'];
// A ladder's rungs from what a response's first tap saved: the rungs themselves, exactly as saved, less the `order`
// rung a tap saved before rules-are-facts.md, which moved no filter; or (before Log 11.70) one filter order's name,
// read as that order's ladder today.
export function ladderOf(value) {
    if (Array.isArray(value))
        return value.filter((r) => typeof r === 'string' && r !== 'order');
    if (typeof value === 'string' && value && value !== 'key')
        return ['waits', value, 'newest', 'hides', 'key'];
    return TODAY;
}
// What the walk reads, in one list: the lines, the rows of the Key's table, and each question's words for one
// condition as a read that asks its question (wordings-spec.md: a question a wording's condition reads by an option
// comes before the question it words). The build walks it to write `after`; `hereOf` walks it again on each view.
export const readsIn = (lines, rows, wordings) => [...lines, ...rows, ...wordings.map((w) => ({ when: w.when, filters: [w.of] }))];
// The walk's edges (version 10.23, writing-rules.md "The order rules are written in"; here since order-from-facts.md,
// the build reading it from here): from each filter a read names by an option to each filter it fills, requires, says
// applies or asks. A read by presence alone ($exists) makes no edge (question-order.md's cut).
export function edgesOf(reads, nodes) {
    const edges = Object.fromEntries(nodes.map((q) => [q, new Set()]));
    for (const r of reads) {
        const claims = new Set([...Object.keys(r.fill || {}), ...(r.filters || []), ...(r.require || []), ...(r.applies || [])]);
        for (const q of claims)
            for (const p of fieldsOf(r.when, true))
                if (p !== q)
                    edges[q].add(p);
    }
    return edges;
}
// Every filter with a path to q through the edges, each worked out once.
const reachIn = (edges) => {
    const held = new Map();
    return (q) => {
        const had = held.get(q);
        if (had)
            return had;
        const seen = new Set();
        const go = (x) => { for (const p of edges[x] || [])
            if (!seen.has(p)) {
                seen.add(p);
                go(p);
            } };
        go(q);
        held.set(q, seen);
        return seen;
    };
};
// The filters a condition needs an option on to hold: its terms, and its $and's, that fail with nothing selected. One
// needed only inside $or or $nor is not read (order-from-facts.md, What waits).
const needsOf = (c) => Object.entries(c).flatMap(([k, x]) => x === undefined ? [] : k === '$and' ? x.flatMap(needsOf) : Array.isArray(x) || matches({}, { [k]: x }) ? [] : [k]);
// The Key's reads, once per Key: each one's needs, the filters a line gives options to (its fills and the filters it
// says apply; a row or a question's words gives none, since asking is not a fact), and the whole Key's reach.
let readsHeld;
const readsOf = () => {
    if (readsHeld?.key === KEY)
        return readsHeld;
    const reads = readsIn(KEY.lines, KEY.asked_where, KEY.wordings);
    const opens = reads.map((r, i) => (i < KEY.lines.length ? [...Object.keys(r.fill || {}), ...(r.applies || [])] : []));
    readsHeld = { key: KEY, reads, needs: reads.map((r) => needsOf(r.when)), opens, whole: reachIn(edgesOf(reads, KEY.attributes.map((a) => a.key))) };
    return readsHeld;
};
// What a filter waits for, and which filters could hide its options, on one view (order-from-facts.md; the founder,
// 2026-12-14 14:58:57 UTC, "build it fully now"; his 04:18 UTC: a fixed order is a smell that a rule is missing, and a
// strategy renders the order from the rules). A read can fire here when its condition can still come true and every
// filter it needs can still get an option: answered, named by no applies line, opened by an applies line that can
// fire, or filled by a fill line that can fire, worked out until nothing changes; so a push-up's line reading the feet
// can't fire on a raise, which never has feet. A filter waits only on the filters of `KEY.after` that the edges of the
// reads that can fire still reach it from, or that no read's edge reaches it from: never more than `after`, so no
// circle the build settled comes back. The muscle, waiting on every filter outside its own lists, keeps every wait:
// that is the founder's rule (2026-10-14 23:10:11 UTC: the last question before Save), not a line's. One view held,
// since the Log reads the same view twice per tap.
let hereHeld;
export function hereOf(view) {
    const at = coordKey(view);
    if (hereHeld?.key === KEY && hereHeld.at === at)
        return hereHeld.here;
    const { reads, needs, opens, whole } = readsOf();
    const could = reads.map((r) => canStill(view, r.when));
    const can = new Set(KEY.attributes.map((a) => a.key).filter((k) => has(view, k) || !withApplies.has(k)));
    const live = new Set();
    for (let grew = true; grew;) {
        grew = false;
        reads.forEach((_, i) => {
            if (live.has(i) || !could[i] || !needs[i].every((k) => can.has(k)))
                return;
            live.add(i);
            grew = true;
            for (const k of opens[i])
                can.add(k);
        });
    }
    const reach = reachIn(edgesOf(reads.filter((_, i) => live.has(i)), KEY.attributes.map((a) => a.key)));
    const last = (k) => KEY.attributes.every((a) => answersOf(k).includes(a.key) || (KEY.after[k] || []).includes(a.key));
    const waitsOf = new Map();
    const waits = (k) => {
        let w = waitsOf.get(k);
        if (!w)
            waitsOf.set(k, w = last(filterOf(k)) ? KEY.after[k] || [] : (KEY.after[k] || []).filter((p) => reach(k).has(p) || !whole(k).has(p)));
        return w;
    };
    // The hides that can still come: an exclude line that can fire here, one of whose options is still shown (not
    // already hidden here), counts for each filter it reads by an option.
    const hidden = effectsOf(view).exclude;
    const by = new Map();
    for (const i of live) {
        const l = reads[i];
        for (const [q, vs = []] of Object.entries(l.exclude || {})) {
            if (hidesOf(q, vs).every((v) => (hidden[q] || []).includes(v)))
                continue;
            const k = filterOf(q);
            for (const p of fieldsOf(l.when, true).map(filterOf))
                if (p !== k) {
                    const s = by.get(k) ?? new Set();
                    s.add(p);
                    by.set(k, s);
                }
        }
    }
    const here = { waits, hiddenBy: (k) => [...(by.get(filterOf(k)) ?? [])] };
    hereHeld = { key: KEY, at, here };
    return here;
}
// The filters only offered wait on nothing.
const NOWHERE = { waits: () => [], hiddenBy: () => [] };
// The answers queueOf reads: a filter of several options still being ticked counts once it closes (version 10.9).
export const settledOf = (own, asked) => Object.fromEntries(Object.entries(own).filter(([k]) => !isMulti(answersOf(k)[0]) || asked.includes(answersOf(k)[0])));
export function queueOf(own, asked, keys, answeredIn, ladder = TODAY, firsts = {}, removed) {
    const rungs = ladder.includes('key') ? ladder : [...ladder, 'key'];
    const rungOf = (r) => RUNGS[r] ?? orderRung(r);
    const settled = settledOf(own, asked);
    const fills = fillsOf(settled, removed);
    const { coords, filled } = fills;
    // The movement too comes from the Key (version 10.22, the founder's 20:54 UTC "this sounds like The Finder owning
    // something that should be owned by and expressed in rules"): the first row of the Key's table asks it wherever a
    // description has none, and the Key's first line makes Save wait for it; until then this code asked it before reading the Key.
    const fx = effectsOf(coords);
    // A question of several answers is answered by its Next, or by a fill (version 9: a dip fills its joints, and the
    // joints question is not asked).
    const answered = (k) => asked.includes(k) || fx.skip.includes(k) || filled.includes(k)
        || (has(coords, k) && !isMulti(k));
    // A row asking for the joints asks which joints move, not what each one does (version 10.14): a joint's action is
    // asked when a row of the Key's table asks it, or when Save waits for one on a stretch, and the lines fill the rest,
    // each joint's question staying in the Queue (the founder, 2026-10-12 02:15 UTC: "the questions that ask joint actions
    // are kind of difficult to answer"; so the Describer asks in a trainer's words and the lines fill the anatomy).
    // An asked question of several answers is still asked when a fill gave it some (the founder, 2026-10-13 01:09 UTC,
    // the joint ticks as rules): a squat's knee extension ticks the knee, and "Which joints move?" still asks for the hip,
    // with the knee ticked.
    const askedFor = (k) => (isMulti(k) ? asked.includes(k) || fx.skip.includes(k) : answered(k));
    const reasons = ASKED_FILTERS.key.asked(coords);
    const asks = reasons.map((x) => x.filter).filter((k, i, a) => a.indexOf(k) === i && !askedFor(k) && filterApplies(coords, k));
    const places = placesOf(settled, fills, answeredIn);
    const read = (reads) => Math.max(OLDEST, ...reads.filter((q) => has(coords, q) && places[q] !== undefined).map((q) => places[q]));
    const placeOf = (k) => Math.min(...reasons.filter((x) => x.filter === k).map((x) => read(x.reads)));
    // The walk (version 10.23): a question waits while another in play comes before it. The build settles every circle
    // by the Key's list (circles-settled.md), so `after` never holds one and one is always ready.
    // The walk (version 10.23, a ladder since Log 11.70): each step takes the filter scoring lowest down the ladder.
    const here = asks.length ? hereOf(coords) : NOWHERE;
    const take = (left, place) => {
        const walk = { left, place, firsts, here };
        const scores = (k) => rungs.map((r) => rungOf(r).score(k, walk));
        const all = [...left].map((k) => [k, scores(k)]);
        all.sort((a, b) => { for (let i = 0; i < a[1].length; i++)
            if (a[1][i] !== b[1][i])
                return a[1][i] - b[1][i]; return 0; });
        return all[0][0];
    };
    const out = [];
    for (const left = new Set(asks); left.size;) {
        const q = take(left, placeOf);
        out.push(q);
        left.delete(q);
    }
    // The synergists and stabilizers are answered with the muscle (version 10.3), so they have no line of their own.
    // Since version 10.52 a question is answered here when it has its line in the Description (hasLine): a row's biceps
    // fill as a synergist before the target, and read as its option they took the question off every band, with no line
    // to bring it back, while Save set still waited for the target (the Technical Advisor's review of 10.52's lines).
    const valued = (k) => hasLine(coords, settled, k);
    const unsorted = keys.filter((k, i) => keys.indexOf(k) === i && filterOf(k) === k && !valued(k) && !out.includes(k));
    // The filters only offered take the same ladder, with no waits, lines or place: one sort, since nothing waits.
    const none = new Set();
    const restScores = new Map(unsorted.map((k) => [k, rungs.map((r) => rungOf(r).score(k, { left: none, place: () => Infinity, firsts, here: NOWHERE }))]));
    const rest = [...unsorted].sort((a, b) => { const x = restScores.get(a), y = restScores.get(b); for (let i = 0; i < x.length; i++)
        if (x[i] !== y[i])
            return x[i] - y[i]; return 0; });
    const outside = rest.filter((k) => !filterApplies(coords, k));
    const struck = rest.filter((k) => !outside.includes(k) && (asked.includes(k) || fx.skip.includes(k))).map((k) => ({ k, hidden: !asked.includes(k) }));
    const also = rest.filter((k) => !outside.includes(k) && !struck.some((s) => s.k === k));
    return { asked: out, also, struck, outside };
}
export const allKeys = (added) => [...KEY.attributes.map((a) => a.key), ...added.map((a) => a.key)];
// A question's label: the Key's, else the words a lifter added it in, else its key, as App.tsx's filter() gives it.
export const labelOf = (k, added) => KEY.attributes.find((a) => a.key === k)?.label || added.find((a) => a.key === k)?.ask || k;
export function coordKey(coords) {
    return JSON.stringify(Object.keys(coords).filter((k) => coords[k].length).sort().map((k) => [k, [...coords[k]].sort()]));
}
// What Save stores from a response's answers: the options with their fills, the kind, and the target from the
// rule that fires when none was tapped; the derived are the filters the response did not answer itself.
// With removed lists (the Log), it also returns `selected`, the response's own options, which is what the Exercise holds.
export function stored(own, removed) {
    const view = withFills(own, removed);
    return { coords: { ...view.coords }, derived: [...view.filled], ...(removed ? { selected: pruneOff(own), removed: pruneOff(removed) } : {}) };
}
function pruneOff(t) { return Object.fromEntries(Object.entries(t).filter(([, vs]) => Array.isArray(vs) && vs.length)); }
// An edit's option set (version 10.6): stored as a response's Save stores them, an option cleared in the edit left out,
// except, before piece 2, a muscle role, kept empty so a fill removed stays off on the next edit (version 10.37; since
// piece 2 `removed` keeps it off); an option the Exercise had derived stays marked derived while the edit leaves it as it was.
export function edited(ex, own, removed) {
    const s = stored(own, removed);
    const coords = Object.fromEntries(Object.entries(s.coords).filter(([k, vs]) => vs.length || (!removed && severalLists(k))));
    const unchanged = (k) => coordKey({ [k]: ex.coords[k] || [] }) === coordKey({ [k]: coords[k] || [] });
    const derived = [...ex.derived.filter((k) => has(coords, k) && unchanged(k)), ...s.derived.filter((k) => has(coords, k))];
    return { coords, derived: [...new Set(derived)], ...(s.selected ? { selected: s.selected } : {}), ...(s.removed ? { removed: s.removed } : {}) };
}
// What a card or a set line shows: every filter with its option, in the Key's filter order (version 10.23; until
// then the target first, then the movement, by this code); of the muscles, the target only (version 8). Each line of a
// full card is the filter's own name in the Key, a colon and its options (version 10.7); a one-line card shows the
// same options in the same order, without the names (version 10.36).
export function cardValues(coords, added) {
    const out = [];
    for (const k of allKeys(added)) {
        if (!has(coords, k) || !onCard(k))
            continue;
        if (k === 'activity_type')
            continue;
        out.push([k, coords[k]]);
    }
    return out;
}
// A line's label and the words after its option, the Description's and a card's (version 10.64, the founder's words of
// 2026-10-28 13:27:06 UTC, "it should say which "muscles: quads as target"", and their "Same", 13:38:09 UTC; the Design
// Advisor's 2.5, rules-bet/ahead/motion/): a question's label is the Key's; a list of a filter of several reads the
// filter's `filter_label`, "muscles" (an app word until piece 3 moved it into the Key), then the muscles and the list,
// its `one` word for one muscle and the Key's own label for several, which for the target is "target" itself.
export const lineParts = (k, n, added) => severalLists(k) ? { label: filterLabel(k) ?? labelOf(filterOf(k), added), role: ` as ${n === 1 ? oneWord(k) : labelOf(k, added)}` } : { label: labelOf(k, added), role: '' };
// Since names step 2b (name-rulings.md) the name is the expert's list's: the one name of the smallest passed sets that
// hold the Exercise's stored answers, fills included. Several names among them give none, so the exercise shows no
// name (its short list, no-built-names.md) and the review queue holds the item. No list held is an empty list. Hoisted, since the rulings sit below.
export function expertName(ex) {
    const names = expertNames(ex);
    return names.length === 1 ? names[0] : '';
}
// Every name the expert's list gives an exercise's options, one or several (typed search, Log 11.120: a search finds an
// exercise by every name it has).
export const expertNames = (ex) => namesOn(ex.coords, 'passed');
// A name with what tells it apart: a number after it, a word before it.
export function toldName(name, told) {
    if (!told || !name)
        return name;
    if (/^\d+$/.test(told))
        return `${name} ${told}`;
    const t = `${told} ${name[0].toLowerCase()}${name.slice(1)}`;
    return t[0].toUpperCase() + t.slice(1);
}
// The short list an exercise with no name shows (no-built-names.md; the founder, 6 Dec 2026: "A short list of
// options"): the options the lifter selected, never a fill (heldOf, the one place that tells the two apart), on the
// filters the Key marks `on_unnamed`, in the Key's filter order and each filter's asked order, in the words a screen
// shows. A filter the lifter added has no mark and never shows. Which filters show is the Key's alone (law 8).
export function selectedOptions(ex) {
    const picks = heldOf(ex).picks;
    return KEY.attributes.filter((a) => onUnnamed(a.key) && picks[a.key]?.length)
        .flatMap((a) => inAskedOrder(a.key, picks[a.key], ex.coords).map((v) => ({ filter: a.key, words: answerWords(a.key, v, ex.coords) })));
}
// The saved exercises closest to a set of options (log-finder-feed.md, Log 11.115; the founder, 6 Dec 2026: "Closest
// exercises", then "Still the closest exercises" once an option is tapped after a take; his words at 22:13 UTC, "not in
// a hardcoded way, but by comparing meaningful filters like joint actions, muscle roles etc.", and his tap at 22:41 UTC,
// "Same target, then shared muscle"). It names no filter: the Key's `closest` says which exercises are compared, in
// which tier, and what counts as a difference; key.ts says which and why. Option sets are read as stored, fills
// included, as a fit is. A blank is never a difference: an unanswered filter is the same exercise described less
// fully. Order: tier, then fewest differences (`steps`), then the most counted filters both agree on, so a near-empty
// exercise does not float up, then the order the rows came in. It never pads. `differs` is the row's own options where
// it differs, the words a screen shows; `on`, every filter that counted, a filter the row leaves short included. A Key
// with no `closest` gives null, apart from a list with nothing close ([]), so a screen can tell "no closest here" from
// "nothing is close".
export function closestTo(to, among, optionsOf) {
    const rule = KEY.closest;
    if (!rule)
        return null;
    const agree = (q, a, b) => a === b || above(q, a).has(b) || above(q, b).has(a);
    // One way round: true, false, or null when either side has nothing to compare.
    const oneWay = (m, x, y) => {
        const mine = x[m.of] || [], theirs = (m.with ?? [m.of]).flatMap((w) => y[w] || []);
        return !mine.length || !theirs.length ? null : mine.some((a) => theirs.some((b) => agree(m.of, a, b)));
    };
    const passes = (t, its) => t.all.every((group) => group.some((m) => {
        const ways = [oneWay(m, to, its), oneWay(m, its, to)];
        return ways.includes(true) || (ways.every((w) => w === null) && t.blank === 'passes');
    }));
    const out = [];
    among.forEach((row, at) => {
        const its = optionsOf(row);
        if (!passes(rule.gate, its))
            return;
        const tier = rule.tiers.findIndex((t) => passes(t, its)) + 1;
        if (!tier)
            return;
        const shown = [], hidden = [], on = [];
        let agrees = 0, steps = 0;
        // A joint's action is said with its joint ("shoulder extension"): the Key's `joints` pairs each joint with its filter.
        const jointOf = (k) => Object.entries(KEY.joints).find(([, f]) => f === k)?.[0];
        const said = (k, v) => { const w = answerWords(k, v, its), j = jointOf(k); return j && !w.startsWith(j) ? `${j} ${w}` : w; };
        const words = (k, vs) => inAskedOrder(k, vs, its).map((v) => ({ filter: k, words: said(k, v) }));
        let differs = shown;
        for (const c of rule.counts) {
            const k = c.filter, a = (to[k] || []).filter((v) => !c.never?.includes(v)), b = (its[k] || []).filter((v) => !c.never?.includes(v));
            if (!a.length || !b.length)
                continue;
            if (c.by === 'each') {
                const mine = a.filter((v) => !b.includes(v)), theirs = b.filter((v) => !a.includes(v));
                if (!mine.length && !theirs.length) {
                    agrees++;
                    continue;
                }
                steps += mine.length + theirs.length;
                on.push(k);
                (c.hidden ? hidden : shown).push(...words(k, theirs));
                continue;
            }
            const same = c.by === 'same' ? a.length === b.length && a.every((v) => b.includes(v)) : oneWay({ of: k }, to, its) === true;
            if (same) {
                agrees++;
                continue;
            }
            steps++;
            on.push(k);
            (c.hidden ? hidden : shown).push(...words(k, b));
        }
        if (!shown.length)
            differs = hidden;
        out.push({ row, differs, on, steps, agrees, tier, at });
    });
    return out.sort((x, y) => x.tier - y.tier || x.steps - y.steps || y.agrees - x.agrees || x.at - y.at).map(({ at: _at, ...c }) => c);
}
// One exercise's alias before any telling apart, the order said once: its own name (typed or borrowed, nameFor), else
// the name written down for it (name-rows.md), else the expert's, else none and its short list.
export function aliasOfOne(e, own) {
    if (own)
        return { text: own, from: 'own' };
    if (e.shown)
        return { text: toldName(e.shown.text, e.shown.told), from: e.shown.from, name: e.shown.text, ...(e.shown.told ? { told: e.shown.told } : {}) };
    const expert = expertName(e);
    return expert ? { text: expert, from: 'expert', name: expert } : { text: '', from: null, options: selectedOptions(e) };
}
// Every live exercise's alias by id (aliasOfOne), then those that read alike told apart by a number, oldest first, the
// oldest bare. Among names not own, a group sharing one name: a written name stands as it is and what told it apart is
// taken, so only the others are numbered. Among exercises with no name, a group whose short lists read the same; that
// number is never stored. (The word that told two apart came from the Key's built names and left with them.)
export function aliases(live, ownOf) {
    const out = {};
    for (const e of live)
        out[e.id] = aliasOfOne(e, ownOf(e));
    const groups = new Map();
    for (const e of live) {
        const a = out[e.id];
        const k = a.from === null ? (a.options.length ? `list ${a.options.map((o) => o.words).join(', ').toLowerCase()}` : '') : a.from !== 'own' && a.name ? `name ${a.name.toLowerCase()}` : '';
        if (k)
            (groups.get(k) || groups.set(k, []).get(k)).push(e);
    }
    for (const group of groups.values()) {
        const free = group.filter((e) => !e.shown);
        if (group.length < 2 || !free.length)
            continue;
        const taken = new Set(group.filter((e) => e.shown).map((e) => (e.shown.told || '1').toLowerCase()));
        let n = 0;
        for (const e of [...free].sort((x, y) => x.createdAt.localeCompare(y.createdAt))) {
            do
                n++;
            while (taken.has(String(n)));
            if (n < 2)
                continue;
            const a = out[e.id];
            out[e.id] = a.from === null ? { ...a, told: String(n) } : { ...a, text: toldName(a.name, String(n)), told: String(n) };
        }
    }
    return out;
}
// An option as a screen shows it (wordings-spec.md): the words of the wording that holds on the response's answers,
// else the stored value. A wording holds only when every question its condition reads is answered, so an unanswered
// one falls back to the question's own line.
let WORDINGS_OF = new Map();
export function wordingOn(k, coords) {
    return (WORDINGS_OF.get(k) || []).find((w) => Object.keys(w.when).every((q) => (coords[q] || []).length) && matches(coords, w.when));
}
// Each reader takes the response's option set, fills included (wordings-spec.md), so a question can be worded by
// the options before it; `coords` is required, so tsc finds every place an option is read back.
export const answerWords = (k, v, coords) => wordingOn(k, coords)?.answers?.find((a) => a.value === v)?.words ?? v;
// A question as asked on these options (wordings-spec.md): its line, and its options in the order shown.
export function askedOn(k, coords) {
    const a = (KEY.attributes || []).find((x) => x.key === k);
    const own = a?.values ?? [];
    const w = wordingOn(k, coords);
    const worded = (w?.answers || []).map((x) => x.value);
    return { ask: w?.ask ?? a?.ask ?? '', values: [...worded, ...own.filter((v) => !worded.includes(v))] };
}
// A question's help on these options (help-spec.md): its sentence, and a line for each option that has one. An option
// the wording that holds here words has no line, its words being the plain meaning (the Technical Advisor, 2026-11-26),
// so every screen agrees. null where the Key holds no help for the question: the screen then shows no way to open it.
let HELP_OF = new Map();
export function helpOn(k, coords) {
    const h = HELP_OF.get(k);
    if (!h)
        return null;
    const worded = new Set((wordingOn(k, coords)?.answers || []).map((a) => a.value));
    return { says: h.says, answers: Object.fromEntries((h.answers || []).filter((a) => !worded.has(a.value)).map((a) => [a.value, a.says])) };
}
// The filters of a list an option may still be selected in: those no rule hides it from.
export const openTo = (filter, view, option) => {
    const hides = effectsOf(view).exclude;
    return answersOf(filter).filter((k) => !(hides[k] || []).includes(option));
};
// `view` is the response with its fills; `values` the filter's options in the order asked here; `defaults` the
// pre-picked options; `want` the filter of the list a tap would select into. A list asked as several drops an option
// hidden from every one of them even when selected; any other filter keeps a selected option a rule hides. The two
// differ as the screen's two branches did before this (log-finder-feed.md), kept as they were and named, not unified.
export function shownOptions(filter, view, crossed, values, defaults, want) {
    const lists = answersOf(filter);
    const several = lists.length > 1;
    const hides = effectsOf(view).exclude;
    const open = (v) => lists.filter((k) => !(hides[k] || []).includes(v));
    const held = (v) => lists.findIndex((k) => (view[k] || []).includes(v));
    const shown = several ? values.filter((v) => open(v).length > 0) : values.filter((v) => !(hides[filter] || []).includes(v) || held(v) >= 0);
    const has = new Set(shown);
    const kids = new Map(shown.map((v) => [v, childrenOf(filter, v).filter((c) => has.has(c))]));
    const parents = new Map(shown.map((v) => [v, shown.filter((p) => kids.get(p).includes(v))]));
    const inside = (v, seen = new Set()) => kids.get(v).filter((c) => !seen.has(c) && !!seen.add(c)).reduce((n, c) => n + (held(c) >= 0 ? 1 : 0) + inside(c, seen), 0);
    return shown.map((v) => {
        const selected = held(v);
        const cross = crossed.includes(v);
        return { option: v, under: parents.get(v), children: kids.get(v), selected, inside: inside(v),
            default: defaults.includes(v), shut: several && want !== undefined && selected < 0 && !cross && !open(v).includes(want), crossed: cross };
    });
}
export function inOptionOrder(shown, first) {
    const place = new Map(first.map((v, i) => [v, i]));
    const of = new Map(shown.map((o) => [o.option, o]));
    // A parent takes the best place inside it, so the order's choice is reachable from the first level.
    const best = (v, seen = new Set()) => {
        if (seen.has(v))
            return Infinity;
        seen.add(v);
        return Math.min(place.get(v) ?? Infinity, ...(of.get(v)?.children ?? []).map((c) => best(c, seen)));
    };
    const sorted = (xs, key) => xs.map((x, i) => [x, i, best(key(x))]).sort((a, b) => a[2] - b[2] || a[1] - b[1]).map(([x]) => x);
    return sorted(shown, (o) => o.option).map((o) => ({ ...o, children: sorted(o.children, (c) => c), first: place.get(o.option) ?? -1 }));
}
// The lifter's own picks on a landed description, in today's words.
const ownOf = (d) => readAnswers(d.answers ?? answersAt(d)).answers;
const tally = (shown, lists, sets, least = 1) => {
    const n = new Map();
    for (const c of sets)
        for (const v of new Set(lists.flatMap((k) => c[k] || [])))
            n.set(v, (n.get(v) || 0) + 1);
    return shown.map((o) => o.option).filter((v) => (n.get(v) || 0) >= least).map((v, i) => [v, i]).sort((a, b) => n.get(b[0]) - n.get(a[0]) || a[1] - b[1]).map(([v]) => v);
};
// The saved exercises that hold every option picked by hand on the other filters.
const fitting = (past, lists, own) => {
    const picked = Object.fromEntries(Object.entries(own).filter(([k, v]) => !lists.includes(k) && v.length > 0));
    return past.exercises.filter((e) => !e.mergedInto && Object.entries(picked).every(([k, vs]) => vs.every((v) => (e.coords[k] || []).includes(v)))).map((e) => e.coords);
};
// Whether a condition can still come true: a filter not yet answered meets any terms; a $nor fails only on a part that
// already holds with every filter it names answered.
const canStill = (view, c) => Object.entries(c).every(([k, x]) => x === undefined ? true
    : !Array.isArray(x) ? !has(view, k) || valuesMeet(upward(k, view[k] || []), x)
        : k === '$and' ? x.every((s) => canStill(view, s))
            : k === '$or' ? x.some((s) => canStill(view, s))
                : k === '$nor' ? !x.some((s) => matches(view, s) && conditionKeys(s).every((q) => has(view, q)))
                    : unreadable(k));
export const OPTION_ORDERS = {
    // The Key's order, as the options come: the order says nothing.
    key: { words: "the Key's order", plain: "Options come in the Key's order, the same every time", make: () => () => [] },
    // The lifter's own picks on every landed description, two picks at least, most picked first.
    picked: { words: 'your most picked first', plain: "Options you picked on two or more of your exercises come first, most picked first", make: (past) => {
            const sets = past.descriptions.filter((d) => d.landedAt).map(ownOf);
            return (filter, shown) => tally(shown, answersOf(filter), sets, 2);
        } },
    // The options picked on the latest landed descriptions, latest first.
    recent: { words: 'your most recent first', plain: 'Options you picked on your latest exercises come first, latest first', make: (past) => {
            const sets = past.descriptions.filter((d) => d.landedAt).sort((a, b) => b.landedAt.localeCompare(a.landedAt)).map(ownOf);
            return (filter, shown) => { const lists = answersOf(filter); const seen = [...new Set(sets.flatMap((c) => lists.flatMap((k) => c[k] || [])))]; return seen.filter((v) => shown.some((o) => o.option === v)); };
        } },
    // The options the saved exercises fitting the picks so far hold, most held first.
    matching: { words: 'on your matching exercises first', plain: 'Options on more of your exercises that match your picks so far come first', make: (past) => (filter, shown, own) => tally(shown, answersOf(filter), fitting(past, answersOf(filter), own)) },
    // Of those, the option that splits the fitting exercises nearest in half first; one every fitting exercise holds last.
    narrows: { words: 'narrows your exercises most first', plain: 'The option that splits your matching exercises closest to half comes first, so one tap rules out the most', make: (past) => (filter, shown, own) => {
            const lists = answersOf(filter);
            const fit = fitting(past, lists, own);
            const held = (v) => fit.filter((c) => lists.some((k) => upward(k, c[k] || []).includes(v))).length;
            return shown.map((o, i) => [o.option, i, held(o.option)]).filter(([, , n]) => n > 0)
                .sort((a, b) => Math.abs(2 * a[2] - fit.length) - Math.abs(2 * b[2] - fit.length) || a[1] - b[1]).map(([v]) => v);
        } },
    // The option whose pick lets the rules fill the most elsewhere first: the rules run once as if each were picked.
    fills: { words: 'fills the most first', plain: 'The option whose pick lets the rules fill the most on other filters comes first', make: () => (filter, shown, own, view) => {
            const lists = answersOf(filter);
            const gain = (v) => {
                const k = openTo(filter, view, v)[0];
                if (!k)
                    return 0;
                const after = fillsOf({ ...own, [k]: isMulti(k) || lists.length > 1 ? [...(own[k] || []), v] : [v] }).coords;
                return Object.entries(after).filter(([q]) => !lists.includes(q)).reduce((n, [q, vs]) => n + vs.filter((x) => !(view[q] || []).includes(x)).length, 0);
            };
            return shown.filter((o) => o.selected < 0 && !o.crossed).map((o, i) => [o.option, i, gain(o.option)]).filter(([, , n]) => n > 0)
                .sort((a, b) => b[2] - a[2] || a[1] - b[1]).map(([v]) => v);
        } },
    // The options a fill rule names whose condition can still come true on the picks so far, in the Key's order.
    could: { words: 'rules could still fill first', plain: 'Options a rule could still fill from your picks so far come first', make: () => (filter, shown, _own, view) => {
            const lists = answersOf(filter);
            const named = new Set(KEY.lines.filter((l) => l.fill && canStill(view, l.when)).flatMap((l) => lists.flatMap((k) => l.fill[k] || [])));
            return shown.map((o) => o.option).filter((v) => named.has(v));
        } },
    // By the words on the pill.
    az: { words: 'A to Z', plain: 'Options go A to Z by the words on them', make: () => (filter, shown, _own, view) => shown.map((o) => o.option).sort((a, b) => answerWords(filter, a, view).localeCompare(answerWords(filter, b, view))) },
};
// The tap a description starts with, naming the option order switched on (the founder's card, 2 Dec 2026: "Yes, save
// its name"), so a later count can compare orders on real use.
export const ORDER_TAP = 'option_order';
const OPEN_TO = 8;
const openFrom = (order) => (past) => {
    const ordered = OPTION_ORDERS[order].make(past);
    return (filter, shown, own, view) => ordered(filter, shown, own, view).slice(0, OPEN_TO);
};
export const TREE_OPENINGS = {
    selected: { words: 'only to what is selected', plain: 'Only the parents of what is selected or pre-picked are open', make: () => () => [] },
    picked: { words: 'down to your most picked', plain: `Every parent on the way to the ${OPEN_TO} options you picked on the most exercises is open`, make: openFrom('picked') },
    recent: { words: 'down to your most recent', plain: `Every parent on the way to the ${OPEN_TO} options you picked most recently is open`, make: openFrom('recent') },
    matching: { words: 'down to your matching exercises', plain: `Every parent on the way to the ${OPEN_TO} options most held by your exercises that match your picks so far is open`, make: openFrom('matching') },
    could: { words: 'down to what the rules could fill', plain: `Every parent on the way to the first ${OPEN_TO} options a rule could still fill from your picks so far is open`, make: openFrom('could') },
};
// The strategy a phone starts on from one list: the name the Key gives while this code holds it, else the list's first,
// since a Key built beside newer code may name a strategy an older app lacks (the build refuses a name not in the lists).
export const startOf = (strategies, name) => name !== undefined && name in strategies ? name : Object.keys(strategies)[0];
// The tap a response starts with, naming the tree opening switched on, as ORDER_TAP names the option order.
export const OPENING_TAP = 'tree_opening';
const byCount = (filters, n, least = 1) => filters.map((k, i) => [k, i, n(k)]).filter(([, , c]) => c >= least).sort((a, b) => b[2] - a[2] || a[1] - b[1]).map(([k]) => k);
const holds = (c, k) => answersOf(k).some((q) => (c[q] || []).length > 0);
// How exercises split on a filter: the size of each group holding the same options on its lists.
const groupsOn = (k, fit) => {
    const n = new Map();
    for (const c of fit) {
        const v = JSON.stringify(answersOf(k).map((q) => [...(c[q] || [])].sort()));
        n.set(v, (n.get(v) || 0) + 1);
    }
    return [...n.values()];
};
// The most a filter's one option lets the rules fill elsewhere: the rules run once per option.
const fillGain = (k, own, view) => {
    const now = (c) => Object.values(c).reduce((n, vs) => n + vs.length, 0);
    const base = now(view);
    return Math.max(0, ...(KEY.attributes.find((a) => a.key === k)?.values ?? []).map((v) => now(fillsOf({ ...own, [k]: [v] }).coords) - base - 1));
};
export const FILTER_ORDERS = {
    // The Key's order: the order says nothing.
    key: { words: "the Key's order", plain: "Filters come in the Key's list order", make: () => () => [] },
    // The filters the lifter answered by hand on the most landed descriptions, two at least.
    picked: { words: 'your most answered first', plain: 'The filters you answer on most of your exercises come first', make: (past) => {
            const sets = past.descriptions.filter((d) => d.landedAt).map(ownOf);
            return (filters) => byCount(filters, (k) => sets.filter((c) => holds(c, k)).length, 2);
        } },
    // The filters in the order the lifter answered them on the latest landed descriptions.
    recent: { words: 'your recent order first', plain: 'Filters come in the order you answered them on your latest exercise', make: (past) => {
            const seen = [];
            for (const d of past.descriptions.filter((x) => x.landedAt).sort((a, b) => b.landedAt.localeCompare(a.landedAt))) {
                const own = ownOf(d);
                for (const k of answerOrder(d.taps, Object.keys(own), KEY.attributes.map((a) => a.key)).map((q) => answersOf(q)[0]))
                    if (!seen.includes(k))
                        seen.push(k);
                if (seen.length)
                    break;
            }
            return (filters) => seen.filter((k) => filters.includes(k));
        } },
    // The filters the saved exercises fitting the picks so far hold an option on, most first.
    matching: { words: 'set on your matching exercises first', plain: 'Filters that more of your matching exercises have an option on come first', make: (past) => (filters, own) => {
            const fit = fitting(past, [], own);
            return byCount(filters, (k) => fit.filter((c) => holds(c, k)).length);
        } },
    // The filter whose options split the fitting exercises most evenly first: fewest filters to one match. A rung only
    // since the fold (`FILTER_LADDERS_LEFT`): "narrows your exercises most, above the rules" reads it, and it has no
    // entry of its own on the switch.
    narrows: { words: 'narrows your exercises most first', plain: 'The filter that splits your matching exercises most evenly comes first, so the fewest filters reach one exercise', make: (past) => (filters, own) => {
            const fit = fitting(past, [], own);
            if (fit.length < 2)
                return [];
            const biggest = (k) => Math.max(...groupsOn(k, fit));
            return filters.map((k, i) => [k, i, biggest(k)]).filter(([, , b]) => b < fit.length).sort((a, b) => a[2] - b[2] || a[1] - b[1]).map(([k]) => k);
        } },
    // The filters a fill rule reads whose condition can still come true, in the Key's order.
    could: { words: 'rules could still fill from first', plain: 'Filters a rule could still fill from come first', make: () => (filters, _own, view) => {
            const read = new Set(KEY.lines.filter((l) => l.fill && canStill(view, l.when)).flatMap((l) => conditionKeys(l.when)));
            return filters.filter((k) => answersOf(k).some((q) => read.has(q)));
        } },
    // The filters Save waits for first.
    needed: { words: 'Save waits for these first', plain: 'Filters Save waits for come first', make: () => (filters, _own, view) => {
            const need = effectsOf(view).require;
            return filters.filter((k) => answersOf(k).some((q) => need.includes(q)));
        } },
    // Each filter weighed by the share of its shown options that an exercise in the results list matching the picks holds:
    // the more, the more it counts for the listed exercises one tap rules out; the fewer, the more for what one tap lets
    // the rules fill (the founder, 13 Dec 2026: "So let's just have a policy that figures it out!"; one-engine.md,
    // "Filter orders: narrows or fills"). Both per tap, each over its best at this step.
    narrows_or_fills: { words: 'narrows the results list or fills first', plain: 'Each filter is weighed by how many of its options are on an exercise in the results list that matches what you selected: the more are, the more it counts for how many of those exercises one tap rules out; the fewer, the more for how much one tap lets the rules fill', make: (past) => (filters, own, view) => {
            // The listed exercises that match the picks as the results list matches them (`fits` in the Log): a picked parent
            // matches an exercise holding one of its children. One per option set, the user's own first.
            const seen = new Set();
            const picked = Object.entries(own).filter(([, vs]) => vs.length > 0);
            const matches = (c) => picked.every(([k, vs]) => vs.every((v) => (c[k] || []).some((x) => x === v || above(k, x).has(v))));
            const fit = [...past.exercises, ...past.others].filter((e) => !e.mergedInto && !seen.has(coordKey(e.coords)) && !!seen.add(coordKey(e.coords)) && matches(e.coords)).map((e) => e.coords);
            const n = fit.length;
            const rows = filters.map((k, i) => {
                const shown = shownOptions(k, view, [], inAskedOrder(k, KEY.attributes.find((a) => a.key === k)?.values ?? [], view), []);
                const shownBy = new Map(shown.map((o) => [o.option, o]));
                // The parents above an option on its shortest way down, each one tap while closed.
                const depth = (v, path = new Set()) => {
                    const ups = (shownBy.get(v)?.under ?? []).filter((p) => !path.has(p));
                    return ups.length ? 1 + Math.min(...ups.map((p) => depth(p, new Set([...path, p])))) : 0;
                };
                const cost = shown.length ? shown.reduce((c, o) => c + 1 + depth(o.option), 0) / shown.length : 1;
                const held = new Set(fit.flatMap((c) => answersOf(k).flatMap((q) => upward(q, c[q] || []))));
                const share = shown.length ? shown.filter((o) => held.has(o.option)).length / shown.length : 0;
                const hides = n ? (n - groupsOn(k, fit).reduce((t, g) => t + g * g, 0) / n) / cost : 0;
                const fills = share < 1 && answersOf(k).length === 1 ? fillGain(k, own, view) / cost : 0;
                return { k, i, share, hides, fills };
            });
            const best = (f) => Math.max(0, ...rows.map(f));
            const [bestHides, bestFills] = [best((r) => r.hides), best((r) => r.fills)];
            const score = (r) => (bestHides ? r.share * r.hides / bestHides : 0) + (bestFills ? (1 - r.share) * r.fills / bestFills : 0);
            return rows.map((r) => [r.k, r.i, score(r)]).filter(([, , c]) => c > 0).sort((a, b) => b[2] - a[2] || a[1] - b[1]).map(([k]) => k);
        } },
};
// The entries that left the footer's switch, each with the entry a phone saved on it moves to (the founder's "Fold
// them in", 14 Dec 2026: "narrows your exercises most first" and "fills the most first" fold into "narrows the
// results list or fills first"; one-engine.md, "Two filter orders folded into one"). One fact for leaving and for
// moving: the ladders below leave these names out, and the Log's switch reads a saved one as the name beside it.
export const FILTER_LADDERS_LEFT = { narrows: 'narrows_or_fills', fills: 'narrows_or_fills' };
// The ladders the footer steps through (the Technical Advisor: named presets, one line each, so a count compares a
// closed set). The first is the Key's own; one per filter order with an entry stands it between the rules and the newest place, as
// Log 11.68 did; then the founder's first test (3 Dec: the rules on top, then his most answered) and the one his 94
// exercises found fastest (order-lab, 3 Dec: narrows above everything, 3.0 filters to a saved exercise against 4.3).
export const FILTER_LADDERS = {
    key: { words: "the Key's order", rungs: TODAY },
    ...Object.fromEntries(Object.entries(FILTER_ORDERS).filter(([n]) => n !== 'key' && !(n in FILTER_LADDERS_LEFT)).map(([n, o]) => [n, { words: o.words, rungs: ladderOf(n) }])),
    rules_picked: { words: 'the rules, then your most answered', rungs: ['waits', 'newest', 'picked', 'hides', 'key'] },
    narrows_top: { words: 'narrows your exercises most, above the rules', rungs: ['narrows', 'waits', 'newest', 'hides', 'key'] },
};
// A ladder's rungs in plain words, top rung first, for the footer (the founder, 3 Dec 2026: "It would be helpful if each
// option had a plain explanation").
export const rungWords = (rungs) => rungs.map((r) => RUNGS[r]?.plain ?? FILTER_ORDERS[r]?.plain ?? r);
// An option order is a ladder of two rungs: the order's own list on top, the Key's order for every option it leaves.
export const optionRungWords = (name) => name === 'key' || name === 'az' ? [OPTION_ORDERS[name].plain] : [OPTION_ORDERS[name]?.plain ?? name, "The rest keep the Key's order"];
export const FILTER_TAP = 'filter_order';
export function inAskedOrder(k, values, coords) {
    const order = askedOn(k, coords).values;
    const rank = (v) => (order.includes(v) ? order.indexOf(v) : order.length);
    return values.map((v, i) => [v, i]).sort((x, y) => rank(x[0]) - rank(y[0]) || x[1] - y[1]).map(([v]) => v);
}
// An option is a filter and its option, its words from the Key each time (version 10.90, log-finder-feed.md, the
// Technical Advisor's shape): labelled, the card's line, "load: machine", "muscles: biceps as synergist"; unlabelled,
// the options alone, a muscle with its role, as an unnamed exercise's title and a set filter's row read them.
export function optionWords(k, values, coords, added, labelled = true) {
    const { label, role } = lineParts(k, values.length, added);
    const said = values.map((v) => answerWords(k, v, coords)).join(', ');
    return labelled ? `${label}: ${said}${role}` : `${said}${role}`;
}
export function cardLines(coords, added) {
    // The Key's labels, the words the Description uses, not its keys (version 10.48, the Design Advisor: one name per thing),
    // in the Description's form since version 10.64, "load: machine".
    return cardValues(coords, added).map(([k, vs]) => optionWords(k, vs, coords, added));
}
// Every day this phone holds, oldest first, each in the order lifted (the store keeps its sets in time order: merged()
// sorts them, saveSet appends). A set joins the card before it when it is on the same Exercise and no other set sits
// between them. A deleted set is left out unless `struck` names it; one it names joins as if it stood, so its card stays
// as it was until the home screen is left.
// `exerciseOf` gives the Exercise a set stands on now; it is passed the set too (version 10.81), so a Move can place it.
export function daysOf(sets, exerciseOf, struck, today) {
    const days = new Map();
    for (const s of sets) {
        if (s.deleted && !struck.includes(s.id))
            continue;
        const eid = exerciseOf(s.exerciseId, s);
        const cards = days.get(s.session) || days.set(s.session, []).get(s.session);
        const last = cards[cards.length - 1];
        if (last && last.exerciseId === eid)
            last.sets.push(s);
        else
            cards.push({ exerciseId: eid, sets: [s] });
    }
    const earlier = [...days.keys()].filter((d) => d !== today).sort().map((session) => ({ session, cards: days.get(session) }));
    return { earlier, today: days.get(today) || [] };
}
// An Exercise merged into another reads as the one it was merged into, through at most 20 merges (version 10.8):
// `find` gives an Exercise by its id, from a phone's store or the timeline's records.
export function survivorOf(find, id) {
    for (let i = 0; i < 20; i++) {
        const x = find(id);
        if (!x?.mergedInto)
            return id;
        id = x.mergedInto;
    }
    return id;
}
// Borrowed names (version 10.81, bet 6, the founder's rule of 2026-11-04 00:50 UTC, a name keyed to a response's set
// of answers, and his picks in /mnt/project-files/bet-6/edit-scope-picks.md). Generic: no question of the Key is named
// here; a list the Key marks `in_names: false`, the muscle roles, never counts (his "Leave muscles out", 01:02 UTC). `holdsAll` is the
// test for "inside" and for an offer; Done before's match after the first answer keeps its own test, which compares the target.
const valuesOf = (c) => Object.entries(c || {}).filter(([k]) => inNames(k)).flatMap(([k, vs]) => (vs || []).map((v) => [k, v]));
export const holdsAll = (coords, answers) => valuesOf(answers).every(([k, v]) => (coords[k] || []).includes(v));
// Inside: holds every non-muscle answer of `outer`, and at least one more.
export const inside = (inner, outer) => holdsAll(inner, outer) && valuesOf(inner).length > valuesOf(outer).length;
export const ruledKey = (answers) => coordKey(Object.fromEntries(Object.entries(readAnswers(answers).answers).filter(([k, vs]) => inNames(k) && Array.isArray(vs))));
export const nameKey = (name) => name.trim().toLowerCase().replace(/\s+/g, ' ');
let HELD = [];
let RULINGS = null;
let PASSED = null;
let ALSO = null;
// The names the expert's list gives each option set, worked out once per option set (`namesOn`).
let NAMES_ON = null;
// Everything read from the expert's list depends on the list, the Key and the user's own options, so it is let go
// together, here only, whenever one of the three changes: holdRulings, holdKey and holdOwn.
function letGoOfRulings() { RULINGS = null; PASSED = null; ALSO = null; NAMES_ON = null; }
export function holdRulings(all) { HELD = all; letGoOfRulings(); }
const standing = () => {
    if (!RULINGS) {
        RULINGS = new Map();
        for (const r of [...HELD].sort((x, y) => x.t.localeCompare(y.t)))
            RULINGS.set(`${ruledKey(r.answers)}|${nameKey(r.name)}`, r);
    }
    return RULINGS;
};
// Every standing ruling, and the one on exactly these options and this name.
export const standingRulings = () => [...standing().values()];
export const rulingOn = (answers, name) => standing().get(`${ruledKey(answers)}|${nameKey(name)}`);
export function namedIn(answers, sets) {
    const holding = sets.filter((s) => valuesOf(s.answers).length && holdsAll(answers, s.answers));
    return holding.filter((s) => !holding.some((o) => o !== s && inside(o.answers, s.answers)));
}
// The expert's list: the standing rulings that passed, each set read in the held Key's words.
const passedSets = () => PASSED ??= standingRulings().filter((r) => r.verdict === 'passed').map((r) => ({ answers: readAnswers(r.answers).answers, name: r.name, from: 'expert' }));
// The expert's also-called names (`other` rulings, standing): never shown as an exercise's name, but a search finds an
// exercise by them, as "RDL" finds Romanian deadlift (the founder's "all sgtm", 7 Dec 2026 21:49 UTC; log-finder-feed.md).
const alsoSets = () => ALSO ??= standingRulings().filter((r) => r.verdict === 'other').map((r) => ({ answers: readAnswers(r.answers).answers, name: r.name, from: 'expert' }));
export const alsoCalled = (ex) => namesOn(ex.coords, 'other');
// The names the expert's list gives one option set (`passed`: its names; `other`: its also-called names). They depend
// on the options, the list, the Key and the user's own options, never on typed words or the screen, so each option set's
// are worked out once and kept until letGoOfRulings, and a letter typed in the search reads no exercise's names again.
const namesOn = (coords, verdict) => {
    const key = `${verdict} ${coordKey(coords)}`;
    NAMES_ON ??= new Map();
    let names = NAMES_ON.get(key);
    if (!names) {
        names = [...new Set(namedIn(coords, verdict === 'passed' ? passedSets() : alsoSets()).map((s) => s.name))];
        NAMES_ON.set(key, names);
    }
    return names;
};
// An Exercise's own name, else the name of the nearest named Exercise it sits inside (the one with the most answers) with
// the answers beyond it; two or more equally near with different names are a tie (his "Ask for a name", 01:29 UTC); equally
// near with one name lend it from the one named last.
// The nearest of `named`: those with the most non-muscle answers, the one named last first. Shared by nameFor and
// offersFor, so one rule says which name is nearest (version 10.81).
function nearest(named, coords, t) {
    if (!named.length)
        return [];
    const most = Math.max(...named.map((x) => valuesOf(coords(x)).length));
    return named.filter((x) => valuesOf(coords(x)).length === most).sort((a, b) => t(b).localeCompare(t(a)));
}
export function nameFor(ex, live) {
    if (nameOf(ex))
        return { own: nameOf(ex) };
    const near = nearest(live.filter((o) => o.id !== ex.id && !!nameOf(o) && inside(ex.coords, o.coords)), (o) => o.coords, (o) => o.name?.t || '');
    if (!near.length)
        return null;
    if (new Set(near.map(nameOf)).size > 1)
        return { tie: near };
    const from = near[0];
    const extras = {};
    for (const [k, v] of valuesOf(ex.coords))
        if (!(from.coords[k] || []).includes(v))
            (extras[k] = extras[k] || []).push(v);
    return { from, extras };
}
// The name an Exercise takes from another: its own, or the one it borrows (nameFor), '' for none or a tie.
export const lentName = (e, live) => { const n = nameFor(e, live); return !n || 'tie' in n ? '' : 'own' in n ? n.own : nameOf(n.from); };
// Writes down the name each of `ids` shows (name-rows.md), every live Exercise when `ids` is null: one with no typed
// name showing, that borrows none and has none written takes today's alias. A written name is never written again,
// so a later Key, or a new Exercise beside it, changes nothing it reads. The same state when nothing is written.
export function frozen(s, ids, t) {
    const live = s.exercises.filter((e) => !e.mergedInto);
    const lent = (e) => lentName(e, live);
    let now = null;
    const exercises = s.exercises.map((e) => {
        if (e.mergedInto || e.shown || (ids && !ids.has(e.id)) || lent(e))
            return e;
        const a = (now ??= aliases(live, lent))[e.id];
        if (!a || a.from === null || a.from === 'own' || !a.name)
            return e;
        return { ...e, shown: { text: a.name, from: a.from, ...(a.told ? { told: a.told } : {}), t: after(e, t) } };
    });
    return exercises.some((e, i) => e !== s.exercises[i]) ? { ...s, exercises } : s;
}
// After a cleared name's time, so the written name is the later of the two on every phone and has a row of its own.
const after = (e, t) => (e.name && e.name.t >= t ? new Date(Date.parse(e.name.t) + 1).toISOString() : t);
// The one writer of names both apps run on each change the lifter makes (never on a read): an Exercise that is new,
// that a set just landed on, or whose typed name was just cleared has its showing name written down. An Exercise an
// Edit just made takes the name of the one it came from, with its source, once that one's is written: the name follows
// the Edit (the founder, 27 Nov). Only at that moment: an Exercise read back is never named again from where it came.
export function named(prev, next, t) {
    if (prev.exercises === next.exercises && prev.sets === next.sets)
        return next;
    const before = new Map(prev.exercises.map((e) => [e.id, e]));
    const had = new Set(prev.sets.map((x) => x.id));
    const ids = new Set();
    for (const e of next.exercises) {
        const b = before.get(e.id);
        if (!b || (nameOf(b) && !nameOf(e)))
            ids.add(e.id);
    }
    for (const x of next.sets)
        if (!had.has(x.id))
            ids.add(x.exerciseId);
    if (!ids.size)
        return next;
    let out = next;
    for (const made of next.exercises.filter((e) => !before.has(e.id) && e.moveId && !e.mergedInto && !e.shown && !nameOf(e))) {
        const fromId = out.moves.find((m) => m.id === made.moveId)?.from;
        if (!fromId)
            continue;
        out = frozen(out, new Set([fromId]), t);
        const from = out.exercises.find((e) => e.id === fromId && !e.mergedInto);
        const took = !from ? null : nameOf(from) ? { name: { text: nameOf(from), t } } : from.shown ? { shown: { ...from.shown, t } } : null;
        if (took)
            out = { ...out, exercises: out.exercises.map((e) => (e.id === made.id ? { ...e, ...took } : e)) };
    }
    return frozen(out, ids, t);
}
export function offersFor(ex, live, others) {
    if (nameFor(ex, live))
        return [];
    const near = nearest(others.filter((o) => !!nameOf(o.exercise) && holdsAll(ex.coords, o.exercise.coords)), (o) => o.exercise.coords, (o) => o.exercise.name?.t || '');
    const rows = new Map();
    for (const o of near) {
        const givers = rows.get(nameOf(o.exercise)) || rows.set(nameOf(o.exercise), []).get(nameOf(o.exercise));
        if (!givers.some((g) => g.tester === o.tester))
            givers.push({ tester: o.tester, exerciseId: o.exercise.id });
    }
    const byTester = (a, b) => a.tester.localeCompare(b.tester);
    return [...rows].map(([text, givers]) => ({ text, givers: givers.sort(byTester) })).sort((a, b) => byTester(a.givers[0], b.givers[0]));
}
// A name kept or replaced is read case aside and with the spaces at its ends trimmed (the Lean Advisor's ruling on bet
// 6's measure, item 6).
export const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
// A day's heading, "Wednesday, Oct 28, 2026", the Timeline page's own (timeline/index.html), in the phone's language.
export const dayWords = (session) => { const [y, m, d] = session.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }); };
// The order the lifter answered in (version 10.54, the founder's 00:41 UTC 2026-10-22, "Wouldn't it be better to treat
// this consistently across new and existing descriptions?"; the Technical Advisor's one reader): read from the taps, a
// new response's and, in an edit, the saving description's and its edits' before them, never from the order of
// the keys in an object. An option's place is its last tap the lifter gave, a choice, a typed option or an added
// question, or a skip (version 10.54, so Back finds a skip in its turn), the muscle's three roles one question's
// answer together; a tap a rule wrote (`by: 'rule'`, from 10.54;
// older records hold a few unmarked, a compromise) gives none. An option no tap gave, from a rule or a Done-before
// card, goes right after the latest answer before it in the Key's order, the order a line comes after the lines it
// reads (version 10.23). Until 10.54 a new response moved a key to the end of its options on each tap and an edit
// rebuilt the order from the taps, two ways of holding one fact that could disagree. A card's answer held by its Edit
// (`card_answer`, version 10.62) places its option as the lifter's, in the order the card's Exercise was answered.
export const PLACING_KINDS = ['answer', 'other', 'add_question', 'skip', 'card_answer', 'card_skip'];
// The filters a trail leaves answered "not sure" or "doesn't apply" (log-finder-feed.md, Log 11.57), by the filter's
// first key: a skip with a reason, or one a saved exercise's Edit carried in (`card_skip`), stands until an option, a
// typed option or an unskip on that filter; an `edit` tap starts the trail over, since what the exercise carried follows
// it as `card_skip` taps. A rule's tap changes nothing here: whether a skipped filter still has no line is the reader's.
export function skipsIn(taps) {
    let out = {};
    for (const tap of taps) {
        if (tap.kind === 'edit') {
            out = {};
            continue;
        }
        if (!tap.attr || tap.mark || tap.by === 'rule')
            continue;
        const q = answersOf(tap.attr)[0];
        if ((tap.kind === 'skip' || tap.kind === 'card_skip') && tap.reason)
            out[q] = tap.reason;
        else if (['skip', 'unskip', 'other', 'card_answer'].includes(tap.kind) || (tap.kind === 'answer' && (Array.isArray(tap.value) ? tap.value.length > 0 : !!tap.value)))
            delete out[q];
    }
    return out;
}
// Notes (log-finder-feed.md "A set's note, an exercise's note, a filter's note"; the founder, 9 Dec 2026 03:04 UTC:
// "The filter scoped box should be in the filter card. The set scoped box should be on the set card ... The exercise
// scoped box should be on the exercise detail page"). Each note is a tap and the note that stands is worked out from
// the taps: the later tap replaces the earlier and empty words remove it. A filter's note (FILTER_NOTE_TAP, from Log
// 11.118) is keyed by the filter's first key and stands on that filter for every exercise; a set's or an exercise's
// note (NOTE_TAP) is one plain note, keyed by nothing.
export const FILTER_NOTE_TAP = 'filter_note';
export const NOTE_TAP = 'note';
const byTime = (a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0);
// A filter's notes, by the filter's first key.
export function notesIn(taps) {
    const out = {};
    for (const tap of taps) {
        if (tap.kind !== FILTER_NOTE_TAP || tap.on !== 'filter' || !tap.attr)
            continue;
        const q = answersOf(tap.attr)[0];
        if (tap.text)
            out[q] = tap.text;
        else
            delete out[q];
    }
    return out;
}
// A set's or an exercise's one note.
export function noteIn(taps, on) {
    let out = '';
    for (const tap of taps)
        if (tap.kind === NOTE_TAP && tap.on === on)
            out = tap.text ?? '';
    return out;
}
// A sitting that ended in Close: its last tap is `cancel`.
export const cancelled = (x) => x.taps?.[x.taps.length - 1]?.kind === 'cancel';
// The note taps that stand on one set or one exercise, oldest first.
// On set S: the response that logged it, the Edits not closed whose `edit` or `save` tap names it (Save with new numbers
// puts a copy of the set in its place), and the Moves that carry it. Written in Log a Set before the set exists, a
// set's note rides in the open description; Close leaves it on no set.
// On exercise X (a survivor's id): an exercise's note carries `exerciseId`, the saved exercise whose page it was written
// on, and stands on what that survives as, from any sitting however it ended. One with no `exerciseId` was written on a
// new exercise's page and stands on the exercise its sitting made (X's description, or the Move that made X); on none
// when the sitting landed on a saved exercise or was closed, as a typed name does.
export function noteTapsOn(s, at) {
    const find = (id) => s.exercises.find((e) => e.id === id);
    const notes = (taps, on) => taps.filter((t) => t.kind === NOTE_TAP && t.on === on);
    if ('exercise' in at) {
        const X = at.exercise;
        const is = (id) => !!id && survivorOf(find, id) === X;
        const made = s.exercises.filter((e) => is(e.id));
        const out = [];
        const take = (taps, mine) => { for (const t of notes(taps, 'exercise'))
            if (t.exerciseId ? is(t.exerciseId) : mine)
                out.push(t); };
        for (const d of s.descriptions)
            take(d.taps, made.some((e) => e.descriptionId === d.id) && !d.abandoned);
        for (const e of s.exercises)
            for (const x of e.edits ?? [])
                take(x.taps, false);
        for (const m of s.moves)
            take(m.taps, made.some((e) => e.moveId === m.id));
        return out.sort(byTime);
    }
    const S = at.set;
    const row = s.sets.find((x) => x.id === S);
    const sittings = [];
    const d = row?.descriptionId ? s.descriptions.find((x) => x.id === row.descriptionId) : undefined;
    if (d)
        sittings.push(d.taps);
    for (const e of s.exercises)
        for (const x of e.edits ?? [])
            if (!cancelled(x) && x.taps.some((t) => (t.kind === 'edit' || t.kind === 'save') && t.sets?.includes(S)))
                sittings.push(x.taps);
    for (const m of s.moves)
        if (m.sets.includes(S))
            sittings.push(m.taps);
    return notes(sittings.flat(), 'set').sort(byTime);
}
// The filter-note taps of every sitting of the lifter, closed and abandoned ones too, oldest first: a filter's note
// stands from any of them, on that filter for every exercise, until he empties it.
export function everyFilterNoteTap(s) {
    const all = [...s.descriptions.map((d) => d.taps), ...s.exercises.flatMap((e) => (e.edits ?? []).map((x) => x.taps)), ...s.moves.map((m) => m.taps)];
    return all.flat().filter((t) => t.kind === FILTER_NOTE_TAP).sort(byTime);
}
// The taps that answered an Exercise (until 9 Dec 2026 log/App.tsx's tapsOf): its response's, or the Move's that made it
// after the taps of the one it came from, then its edits' not closed. Read by the Log (editExercise, describeFrom) and
// by exerciseSkips.
export function trailOf(s, ex, depth = 0) {
    const move = ex.moveId ? s.moves.find((m) => m.id === ex.moveId) : undefined;
    const fromEx = move && depth < 20 ? s.exercises.find((x) => x.id === move.from) : undefined;
    const made = move ? [...(fromEx ? trailOf(s, fromEx, depth + 1) : []), ...move.taps] : s.descriptions.find((d) => d.id === ex.descriptionId)?.taps || [];
    return [...made, ...(ex.edits || []).filter((e) => !cancelled(e)).flatMap((e) => e.taps)];
}
// The filters an Exercise holds answered "not sure" or "doesn't apply" (Log 11.57; until 9 Dec 2026 the reading inside
// log/App.tsx's skipsOf): read from its own trail and, in the order they started, the later responses that landed a set
// on it and its edits (skipsIn), less any filter it holds an option for. The one reader of an exercise's skips: the Log
// carries them into the filter list as `card_skip` taps, and the desk reads them as cases (cases.ts).
// The responses that answered an Exercise, each its own list of taps, in the order they started: its own trail (without
// its edits), then the later responses that landed a set on it and its edits not closed. Read by exerciseSkips and
// exercisePassed.
export function responsesOf(s, ex) {
    const find = (id) => s.exercises.find((e) => e.id === id);
    const landed = s.descriptions.filter((d) => !d.abandoned && d.id !== ex.descriptionId && !!d.exerciseId && survivorOf(find, d.exerciseId) === ex.id);
    const later = [...landed.map((d) => ({ at: d.startedAt, taps: d.taps })), ...(ex.edits || []).filter((e) => !cancelled(e)).map((e) => ({ at: e.startedAt || e.t, taps: e.taps }))]
        .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
    return [trailOf(s, { ...ex, edits: [] }), ...later.map((x) => x.taps)];
}
// The option taps of a lifter's own on a filter: an option, a typed option, a question he added.
const OWN_OPTION_KINDS = ['answer', 'other', 'add_question'];
// The filters he passed on one response (the founder's card, 10 Dec 2026, "Skip it once you passed it"), by the filter's
// first key, true or false: a filter is passed when his last Next on it, or his last Skip with no reason, came with no
// option tap of his on that filter earlier in the response; an option tap of his after it takes it back.
export function passedIn(taps) {
    const out = {};
    const touched = new Set();
    for (const tap of taps) {
        if (tap.kind === 'edit') {
            for (const k of Object.keys(out))
                delete out[k];
            touched.clear();
            continue;
        }
        if (!tap.attr || tap.mark || tap.by === 'rule')
            continue;
        const q = answersOf(tap.attr)[0];
        if (OWN_OPTION_KINDS.includes(tap.kind)) {
            touched.add(q);
            out[q] = false;
        }
        else if (tap.kind === 'next' || (tap.kind === 'skip' && !tap.reason))
            out[q] = !touched.has(q);
        else if (tap.kind === 'skip')
            out[q] = false;
    }
    return out;
}
// The filters an Exercise's Next order leaves out (the founder's card, 10 Dec 2026): each response read on its own, a
// later one's reading replacing an earlier one's, every key of each filter he passed.
// Keyed to the option set, not an exercise's id (the founder, 10 Dec 2026 04:31 UTC: exercises are to be read from sets):
// every exercise holding these options gives its responses, oldest first.
export function exercisePassed(s, coords) {
    const at = {};
    const key = coordKey(coords);
    const all = s.exercises.filter((e) => coordKey(e.coords) === key).flatMap((e) => responsesOf(s, e)).filter((t) => t.length)
        .sort((a, b) => (a[0].t < b[0].t ? -1 : a[0].t > b[0].t ? 1 : 0));
    for (const taps of all)
        Object.assign(at, passedIn(taps));
    return Object.entries(at).filter(([, v]) => v).flatMap(([q]) => answersOf(q));
}
export function exerciseSkips(s, ex) {
    const skips = skipsIn(responsesOf(s, ex).flat());
    return Object.fromEntries(Object.entries(skips).filter(([q]) => answersOf(q).every((k) => !(ex.coords[k] || []).length)));
}
export function answerOrder(taps, present, keyOrder) {
    const at = {};
    taps.forEach((tap, i) => {
        if (!tap.attr || tap.by === 'rule' || !PLACING_KINDS.includes(tap.kind))
            return;
        for (const k of answersOf(tap.attr))
            at[k] = i;
    });
    const inKey = [...keyOrder.filter((k) => present.includes(k)), ...present.filter((k) => !keyOrder.includes(k))];
    let latest = -1;
    const place = Object.fromEntries(inKey.map((k) => { if (at[k] !== undefined) {
        latest = Math.max(latest, at[k]);
        return [k, at[k]];
    } return [k, latest + 0.5]; }));
    return inKey.sort((x, y) => place[x] - place[y]);
}
// Lists compared as Python compares tuples: item by item, then the shorter first.
export function compare(a, b) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
        const x = a[i], y = b[i];
        const c = Array.isArray(x) && Array.isArray(y) ? compare(x, y) : x === y ? 0 : x < y ? -1 : 1;
        if (c)
            return c;
    }
    return a.length - b.length;
}
export const atLeast = (v, w) => compare(v, w) >= 0;
// The Describer's code a description was made on, "10.48 (2026-10-19)" read as [10, 48]; [0] where none is recorded.
// From 10.55 `app` names the code and `version` the Key the response started on, which can be newer.
export function versionOf(d) {
    const ws = String(d.app || d.version || '').split(' ')[0].split('.');
    const n = ws.filter((w) => /^[0-9]+$/.test(w)).map(Number);
    return n.length ? n : [0];
}
// A response's logged answers, read from its taps as the exercise finder reads them: an option tap writes the question's
// whole answer, a typed option is added to a question of several answers and replaces the option of any other; a Back
// takes off every option of its question, the muscle's three roles together, unless the question was opened from its
// line since, when it puts back what the question held at that tap. A muscle role emptied stays answered; an emptied
// answer to any other question drops. From 10.48, one screen, a Back always takes its question's answer off, a line's tap
// puts nothing back, and a `left` tap drops the option of the question it names. From 10.62 an `edit` tap empties the
// answers, and each `card_answer` after it writes its question's answer as an option tap does. A mark's tap takes no
// answer. Moved from the route read (reach.ts), its known splits with App.tsx kept (describer/typescript-move.md, Risks),
// for its third use, the flags' sort (describer/flags.md). Taps are read as given: a caller renames them first.
export function answersAt(d) {
    const oneScreen = atLeast(versionOf(d), [10, 48]);
    const cardEdits = atLeast(versionOf(d), [10, 62]);
    let coords = {};
    let reopened = {};
    for (const tap of d.taps || []) {
        const q = tap.attr;
        const kind = tap.kind;
        if (cardEdits && kind === 'edit') {
            coords = {};
            reopened = {};
            continue;
        }
        if (!q)
            continue;
        if (tap.mark)
            continue; // a mark's tap, a `back` taking a mark included (10.69), takes no option
        const value = tap.value;
        if (kind === 'answer' || (cardEdits && kind === 'card_answer'))
            coords[q] = Array.isArray(value) ? [...value] : [value];
        else if (kind === 'other')
            coords[q] = isMulti(q) ? [...(coords[q] || []), value] : [value];
        else if (kind === 'reopen' && !oneScreen) {
            const ks = answersOf(q);
            reopened[ks[0]] = Object.fromEntries(ks.filter((x) => x in coords).map((x) => [x, coords[x]]));
        }
        // `back` takes off (10.48 to 10.86); `back_to` (10.87, back-goes-back.md) only brings a question up, so no option moves.
        else if (kind === 'back') {
            const ks = answersOf(q);
            const was = reopened[ks[0]];
            delete reopened[ks[0]];
            for (const x of ks) {
                if (was !== undefined && x in was)
                    coords[x] = was[x];
                else
                    delete coords[x];
            }
        }
        else if (kind === 'left' && oneScreen)
            delete coords[q];
    }
    return Object.fromEntries(Object.entries(coords).filter(([k, v]) => severalLists(k) || (v.length && !(v.length === 1 && v[0] == null))));
}
// The Key taken when a description starts (version 10.55, describer/key-without-release.md; the founder's "Build it
// now", "Each description" and "File on Pages", 2026-10-27): the file the build writes is served beside the app, and a
// phone takes a newer one of the same format at the next description's start, so a rule ships without a release.
// holdKey binds the Key and everything worked out from it, and is called at open and at the top of startDescribing only:
// Describe exercise is on the Set screen's bar alone, where no response is open, so a response never changes Key
// part-way; a card's Edit from Another set starts its row on the Key held (version 10.62). A value worked out from the
// Key at module level is bound here, or it keeps the old Key's after a swap.
export function holdKey(k) {
    KEY = k;
    ATTR = new Map(k.attributes.map((a) => [a.key, a]));
    VERSION = `${k.version} (${k.date})`;
    WORDINGS_OF = new Map();
    for (const w of k.wordings || [])
        WORDINGS_OF.set(w.of, [...(WORDINGS_OF.get(w.of) || []), w]);
    HELP_OF = new Map(k.help.map((h) => [h.of, h]));
    VALUE_RENAMED = new Map(Object.entries(k.renamed).map(([q, vs]) => [q, new Map(Object.entries(vs))]));
    REREAD = k.reread || [];
    withApplies = new Set(k.lines.flatMap((l) => l.applies || []));
    RULE_OF = new Map(k.one_rule.flatMap((ats, r) => ats.map((at) => [at, r])));
    relate();
    letGoOfRulings();
}
// The lifter's own options typed under a parent (Log 11.84), held beside the Key: each joins the Key's tree as a child of
// its parent, in a tree the Key does not mark exhaustive, unless the Key already places the word (the Key's place stands).
let OWN = [];
export function holdOwn(additions) { OWN = additions.filter((a) => a.under && a.value); relate(); letGoOfRulings(); }
// Whether a filter's option tree takes the lifter's own options under its parents: one the Key does not mark exhaustive.
export const ownChildren = (q) => RELATED.get(q)?.exhaustive === false;
function relate() {
    RELATED = new Map();
    for (const r0 of KEY.relations) {
        const r = { ...r0, children: Object.fromEntries(Object.entries(r0.children).map(([p, cs]) => [p, [...cs]])) };
        if (!r.exhaustive) {
            const placed = new Set(Object.entries(r.children).flatMap(([p, cs]) => [p, ...cs]));
            for (const a of OWN) {
                if (!r.questions.includes(a.attr))
                    continue;
                const v = renamedValue(a.attr, a.value);
                const p = renamedValue(a.attr, a.under);
                if (placed.has(v) || !placed.has(p))
                    continue;
                r.children[p] = [...(r.children[p] || []), v];
                placed.add(v);
            }
        }
        const names = [...new Set(Object.entries(r.children).flatMap(([p, cs]) => [p, ...cs]))];
        const down = (a) => [a, ...(r.children[a] || []).flatMap(down)];
        const up = (a) => names.filter((p) => (r.children[p] || []).includes(a)).flatMap((p) => [p, ...up(p)]);
        const held = { ...r, within: new Map(names.map((a) => [a, new Set(down(a))])), above: new Map(names.map((a) => [a, new Set(up(a))])) };
        for (const q of r.questions)
            RELATED.set(q, held);
    }
}
export const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
export const isString = (v) => typeof v === 'string';
export const isBoolean = (v) => typeof v === 'boolean';
export const listOf = (ok) => (v) => Array.isArray(v) && v.every(ok);
export const mapOf = (ok) => (v) => isObject(v) && Object.values(v).every(ok);
export const shaped = (shape) => (v) => isObject(v) && Object.entries(shape).every(([f, ok]) => ok(v[f]));
const maybe = (ok) => (v) => v === undefined || ok(v);
export const ATTRIBUTE_SHAPE = { key: isString, ask: isString, label: isString, about: isString, values: listOf(isString), multi: isBoolean, filled: isBoolean,
    one: maybe(isString), filter_label: maybe(isString), on_card: maybe(isBoolean), in_names: maybe(isBoolean), on_unnamed: maybe(isBoolean),
    on_search: maybe(isBoolean), search_words: maybe(mapOf(listOf(isString))) };
const isMeets = shaped({ of: isString, with: maybe(listOf(isString)) });
const isClosestTest = shaped({ all: listOf(listOf(isMeets)), blank: (v) => v === 'passes' || v === 'fails', words: maybe(isString) });
const isClosest = shaped({ gate: isClosestTest, tiers: listOf(isClosestTest),
    counts: listOf(shaped({ filter: isString, by: (v) => v === 'same' || v === 'share' || v === 'each', never: maybe(listOf(isString)), hidden: maybe(isBoolean) })) });
export const CLAIM_SHAPE = {
    fill: mapOf(listOf(isString)), exclude: mapOf(listOf(isString)),
    skip: listOf(isString), applies: listOf(isString), require: listOf(isString),
};
// A line is a condition and one claim (law 6).
export const isLine = (l) => isObject(l) && isObject(l.when) && Object.keys(l).length === 2
    && Object.entries(CLAIM_SHAPE).some(([c, ok]) => c in l && ok(l[c]));
export const isDefaultLine = (l) => isObject(l) && isObject(l.when) && Object.keys(l).length === 2 && mapOf(listOf(isString))(l.default);
// A row of the Key's table: a condition and the filters asked there (rules-are-facts.md).
export const isAskedWhere = (r) => isObject(r) && isObject(r.when) && Object.keys(r).length === 2 && listOf(isString)(r.filters);
export const KEY_SHAPE = {
    format: isString, version: (v) => isString(v) && /^\d+(\.\d+)*$/.test(v), date: isString,
    attributes: listOf(shaped(ATTRIBUTE_SHAPE)), after: mapOf(listOf(isString)), joints: mapOf(isString), lines: listOf(isLine), asked_where: listOf(isAskedWhere), defaults: listOf(isDefaultLine),
    relations: listOf(shaped({ questions: listOf(isString), children: mapOf(listOf(isString)), never_both: isBoolean, exhaustive: isBoolean, every_root_parent: (x) => x === undefined || isBoolean(x), bare_roots: (x) => x === undefined || listOf(isString)(x) })), one_rule: listOf(listOf((n) => Number.isInteger(n) && n >= 0)),
    retired: listOf(shaped({ attr: isString, value: isString })), renamed: mapOf(mapOf(isString)),
    reread: listOf((l) => isObject(l) && isObject(l.when) && (l.set !== undefined || l.clear !== undefined)
        && (l.set === undefined || mapOf(listOf(isString))(l.set)) && (l.clear === undefined || listOf(isString)(l.clear))),
    zero_weight: isObject,
    wordings: listOf((w) => isObject(w) && isString(w.of) && isObject(w.when) && (w.ask === undefined || isString(w.ask))
        && (w.answers === undefined || listOf((a) => isObject(a) && isString(a.value) && isString(a.words))(w.answers))),
    // Absent on a Key from before the part (the desk reads one as `--was`); an app takes only a Key of its own format.
    starts: (s) => s === undefined || (isObject(s) && Object.values(s).every(isString)),
    // Absent on a Key from before the part.
    closest: maybe(isClosest),
    muscle_opposites: (m) => m === undefined || (Array.isArray(m) && m.every((p) => Array.isArray(p) && p.length === 2 && p.every((x) => typeof x === 'string'))),
    muscle_sizes: (m) => m === undefined || (isObject(m) && Object.values(m).every((v) => typeof v === 'number' && v > 0)),
    help: (h) => listOf((x) => isObject(x) && isString(x.of) && isString(x.says)
        && (x.answers === undefined || listOf((a) => isObject(a) && isString(a.value) && isString(a.says))(x.answers)))(h),
};
// queueOf reads every filter's `after`, and the chain every line one_rule names. The format is checked as a string
// here; App.tsx's servedKey takes only its own format, and the timeline reads any.
export function readKey(raw) {
    if (!shaped(KEY_SHAPE)(raw))
        return null;
    const k = raw;
    return k.attributes.every((a) => Array.isArray(k.after[a.key])) && k.one_rule.every((ats) => ats.every((at) => at < k.lines.length)) ? k : null;
}
// The questions a condition names; byValue, only those it reads an option of: a question read by $exists alone is left
// out, since such a term says whether the question is answered, never which option (the build's fields_of until describer/typescript-move.md, commit 5).
export function fieldsOf(c, byValue = false) {
    const out = [];
    for (const [k, x] of Object.entries(c)) {
        if (x === undefined)
            continue;
        const fs = k === '$and' || k === '$or' || k === '$nor' ? x.flatMap((s) => fieldsOf(s, byValue))
            : byValue && !Array.isArray(x) && Object.keys(x).length === 1 && '$exists' in x ? [] : [k];
        for (const f of fs)
            if (!out.includes(f))
                out.push(f);
    }
    return out;
}
// The learned policy (the founder, 2026-11-03 03:34 UTC: "everything answered so far that already has a default … It
// would just use the default from curl, if valid … kind of an overridey system"): it reads the lifter's own saved
// descriptions and, for a question, looks at the past descriptions that gave the same options as this one to its first
// k answers in the order given, k from all of them down to one, and takes the first k where one option was given at
// least twice (law 4: one tap can be a slip) and by more than half of them (the Design Advisor). With no option given
// yet nothing is picked, so the response's first question never is. A vote is a saved response's answer as at
// Save whose last writing tap was the lifter's own option or typed option: never a rule's, a card's or a taken default,
// so it never learns from its own guesses. On a question of several answers the set ticked is one option. Each past description's answers,
// fills and votes are read once, when made; the counts on each call. A past description that contradicts this one gets
// no vote (version 10.85, the founder's "Fix it now", 2026-11-05 02:07 UTC, learned-no-contradiction.md): where both
// answer a question but the one asked, tapped or filled, with different sets (e.g. joints ankle on a calf raise against
// joints shoulder on a lateral raise); an option it lacks is no contradiction. The back-off then only ranks voters that
// hold more of the given answers ahead of those that never gave them. It names no question (law 8).
// `pick` (Log 11.105, the founder, 5 Dec 2026: "apply the strategy pattern. So I can swap out different strategies for
// setting the default"): 'most' is the vote above; 'latest' takes the set on the latest past description that matches at
// the deepest k, one description enough, since that is what "your last pick" means.
export function learned(descriptions, pick = 'most') {
    const past = descriptions.filter((d) => d.landedAt).sort((a, b) => b.landedAt.localeCompare(a.landedAt)).map((d) => {
        // Read as today's answers (reread.md): the taps keep their words, so without this a past description saved under an
        // old word would contradict one in today's answers and lose its vote on every later question. A question a line
        // decided keeps its vote, since the option began as the lifter's own tap, so a guess line's answer can be learned.
        const own = readAnswers(d.answers ?? answersAt(d)).answers;
        const votes = new Set(Object.keys(own).filter((q) => {
            const last = [...d.taps].reverse().find((t) => t.attr === q && !t.mark && ['answer', 'other', 'card_answer', 'back', 'left'].includes(t.kind));
            return !!last && (last.kind === 'answer' || last.kind === 'other') && !last.by;
        }));
        const held = heldAt(d, own);
        return { own, view: withFills(held.picks, held.removed).coords, votes };
    });
    const same = (a, b) => JSON.stringify([...(a || [])].sort()) === JSON.stringify([...(b || [])].sort());
    const contradicts = (pv, view, q) => Object.keys(view).some((a) => a !== q && answeredIn(view, a) && answeredIn(pv, a) && !same(pv[a], view[a]));
    // The question a blank description opens on is never pre-picked: it is a response's root, and a past answer to it
    // says nothing about this one (the founder, 3 Nov 2026 03:23 UTC: it "would need a much cleverer policy").
    const root = queueOf({}, [], KEY.attributes.map((a) => a.key), []).asked[0];
    return (q, view, given) => {
        // Never on the muscle question, whose role keys step (10.74); the Key's `target` takes several answers, so this
        // guard, not isMulti, keeps it out.
        if (q === root || severalLists(q) || !given.length)
            return null;
        // On a question of several answers the whole set ticked is one vote (version 10.74, the founder's "the default would
        // be that hips, knees, and ankles were the default", 2026-11-03 14:13 UTC): the set ticked most often wins, whole.
        const voters = past.filter((p) => p.votes.has(q) && (p.own[q]?.length === 1 || (isMulti(q) && (p.own[q]?.length ?? 0) > 1))
            && !contradicts(p.view, view, q));
        for (let k = given.length; k >= 1; k--) {
            const keys = given.slice(0, k);
            const counts = new Map();
            for (const p of voters)
                if (keys.every((a) => same(p.view[a], view[a]))) {
                    const set = JSON.stringify([...p.own[q]].sort());
                    counts.set(set, (counts.get(set) || 0) + 1);
                }
            const of = [...counts.values()].reduce((a, b) => a + b, 0);
            if (pick === 'latest') {
                const last = voters.find((p) => keys.every((a) => same(p.view[a], view[a])));
                if (last)
                    return { by: 'learned', value: [...last.own[q]], votes: counts.get(JSON.stringify([...last.own[q]].sort())), of };
                continue;
            }
            const [top] = [...counts.entries()].sort((a, b) => b[1] - a[1]);
            if (top && top[1] >= 2 && top[1] * 2 > of)
                return { by: 'learned', value: JSON.parse(top[0]), votes: top[1], of };
        }
        return null;
    };
}
// The written policy (version 10.76, writing-rules.md law 3): the picks of every default line whose condition the options
// with their fills meet; on a question of several answers they add up, as fills do (law 7), and on a question of one the
// build has made them agree. It names no question (law 8).
export function written(defaults) {
    return (q, view) => {
        const on = defaults.flatMap((l, at) => (l.default[q] && matches(view, l.when) ? [at] : []));
        return on.length ? { by: 'written', value: [...new Set(on.flatMap((at) => defaults[at].default[q] ?? []))], lines: on } : null;
    };
}
// The first policy that picks (law 3: "learned, and where nothing is learned, written").
export const firstOf = (...ps) => (q, view, given) => {
    for (const p of ps) {
        const d = p(q, view, given);
        if (d)
            return d;
    }
    return null;
};
// The default strategies (Log 11.105; law 3: "One setting of the app chooses which is live, and swapping it changes nothing
// else"; the founder, 5 Dec 2026: "apply the strategy pattern. So I can swap out different strategies for setting the
// default"). Each makes the live policy from the lifter's saved descriptions and the Key's default lines, names no filter
// and no option, and is switched in the Log's footer as the option orders are. Law 3 keeps the setting out of the Key
// (a way of guessing, not a claim about an exercise), so a phone starts on the first, law 3's setting, his pick of
// 3 Nov 2026 ("Learned first, then written"), so a phone that never switches keeps today's defaults.
export const DEFAULT_POLICIES = {
    learned_written: { words: "yours, then the Key's", plain: "An option you picked on two or more of your matching exercises, and on more than half of them, starts selected; where there is none, the Key's default does", make: (ds, lines) => firstOf(learned(ds), written(lines)) },
    latest_written: { words: "your last, then the Key's", plain: "What you picked on your latest matching exercise starts selected; where there is none, the Key's default does", make: (ds, lines) => firstOf(learned(ds, 'latest'), written(lines)) },
    written: { words: "the Key's only", plain: "Only the Key's defaults start selected; what you picked before never does", make: (_ds, lines) => written(lines) },
    learned: { words: 'yours only', plain: "Only an option you picked on two or more of your matching exercises, and on more than half of them, starts selected; the Key's defaults never do", make: (ds) => learned(ds) },
    none: { words: 'none', plain: 'Nothing starts selected; every filter waits for your tap', make: () => () => null },
};
// The tap a response starts with, naming the default strategy switched on, as ORDER_TAP names the option order.
export const DEFAULT_TAP = 'default_policy';
// The Log going to the background while a sitting is open, and coming back (Log 11.118, log-finder-feed.md "Leaving the
// app and scrolling the list"; the founder's card, 7 Dec 2026): the gap between them is the time away. And the results
// list coming to rest after a scroll his hand began, carrying the rows then on screen.
export const HIDDEN_TAP = 'app_hidden';
export const SHOWN_TAP = 'app_shown';
export const SCROLL_TAP = 'list_scroll';
// The taps a lifter made himself (Log 11.115, "What each tap was made over"), the ones that carry what he saw: not a
// rule's fill, not the switches a response opens with, not what a card, a reload, the sheet moving by itself or the
// app leaving and coming back wrote. A default he takes (by 'learned' or 'written') is his tap; so is a scroll's rest.
const NOT_BY_HAND = new Set(['describe', 'reload', 'sheet_auto', 'card_answer', 'card_skip', ORDER_TAP, FILTER_TAP, OPENING_TAP, DEFAULT_TAP, HIDDEN_TAP, SHOWN_TAP]);
export const byHand = (tap) => tap.by !== 'rule' && !NOT_BY_HAND.has(tap.kind);
// The results list as drawn at tap i of a response (Log 11.115): the last list carried at or before it; null when
// none was carried, before the list was drawn or by a Log before 11.115.
export function listAt(taps, i) {
    for (let j = Math.min(i, taps.length - 1); j >= 0; j--)
        if (taps[j].list)
            return { list: taps[j].list, ...(taps[j].listSplit !== undefined ? { split: taps[j].listSplit } : {}) };
    return null;
}
// The Key and the app a response's tap i was made on (Log 11.115): the Key it started on (a phone takes a newer Key
// only when a response starts, and a reload drops an open one made on another Key), and the app it started on or the
// last reload at or before i that wrote another.
export function versionsAt(d, i) {
    let app = d.app;
    for (let j = 0; j <= Math.min(i, d.taps.length - 1); j++)
        if (d.taps[j].kind === 'reload' && d.taps[j].app)
            app = d.taps[j].app;
    return { version: d.version, ...(app ? { app } : {}) };
}
// The default a filter shows (writing-rules.md law 3), read by both apps (the Technical Advisor's finding 9 on Log 11.18):
// the policy's pick checked against the Key, on what the lifter answered (`own`) and crossed. The screen's own guards (an
// edit, typed "other…", which filter is open) stay with each app. None when the lifter answered the filter or a role
// beside it; on a filter of one option that holds an option; where a rule hides the filter or no line allows it; where a
// pick is hidden, crossed, retired, or mutually exclusive with an option held. A fill is always right, so the default
// shown is the filled options plus its picks.
export const defaultShown = (own, crossed, attr, values, given, policy, removed) => {
    const w = withFills(own, removed), view = w.coords;
    if (!isMulti(attr) && hasLine(view, own, attr))
        return null;
    if (answersOf(attr).some((k) => answeredIn(own, k)))
        return null;
    if (effectsOf(view).skip.includes(attr) || !filterApplies(view, attr))
        return null;
    const d = policy(attr, view, given);
    if (!d || !d.value.length || d.value.some((v) => (effectsOf(view).exclude[attr] || []).includes(v) || (crossed[attr] || []).includes(v) || !values.includes(v)))
        return null;
    if (d.value.some((v) => cantJoin(view, attr, v) || answersOf(attr).some((k) => k !== attr && (view[k] || []).some((x) => x === v || nearOf(k, x, v)))))
        return null;
    const kept = w.filled.includes(attr) ? view[attr] || [] : [];
    return kept.length ? { ...d, value: [...kept, ...d.value.filter((v) => !kept.includes(v))] } : d;
};
