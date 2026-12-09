// Rules that require a name (describer/name-requirements.md; the founder, 9 Dec 2026: "it could be super useful to make
// filter based rules about requiring a name"). Desk only: the app does not bundle this file, and nothing here is in the Key.
//
// One requirement is one option of one question that needs a name of its own, under every name or under one ruled set.
// A saved exercise that holds that option (and every option of the requirement's ruled set, when it has one) must fit a
// passed entry that holds that option and no other option of that question. Where none does, the exercise needs its own
// name, and the Domain Expert writes it: nothing here ever makes a name's words (the Key's built names left on 6 Dec 2026).
import { holdsAll, readAnswers, nameOf, nameKey, aliasOfOne, standingRulings, ruledKey } from "./engine.js";
// Of the rows that say the same thing (the same ruled set, question and option) the latest stands; one whose `stands`
// is false withdraws it, and at the same moment the withdrawal is the one read last.
export function standingRequirements(all) {
    const last = new Map();
    for (const r of [...all].sort((x, y) => x.t.localeCompare(y.t) || Number(y.stands) - Number(x.stands)))
        last.set(`${r.under ? ruledKey(r.under) : ''}|${r.question}|${r.value}`, r);
    return [...last.values()].filter((r) => r.stands);
}
export function needsOwnName(live, reqs) {
    const passed = standingRulings().filter((r) => r.verdict === 'passed').map((r) => ({ name: r.name, answers: readAnswers(r.answers).answers }));
    const read = reqs.map((q) => ({ q, under: q.under ? readAnswers(q.under).answers : null, option: readAnswers({ [q.question]: [q.value] }).answers }));
    const out = [];
    for (const e of live) {
        if (nameOf(e))
            continue;
        const fitting = passed.filter((s) => holdsAll(e.coords, s.answers));
        const shown = aliasOfOne(e, '');
        const base = nameKey(('name' in shown && shown.name) || shown.text);
        for (const { q, under, option } of read) {
            const [question, values] = Object.entries(option)[0] ?? [q.question, [q.value]];
            const value = values[0];
            if (!(e.coords[question] || []).includes(value))
                continue;
            if (under && !holdsAll(e.coords, under))
                continue;
            const naming = fitting.filter((s) => { const vs = s.answers[question] || []; return vs.length === 1 && vs[0] === value; });
            if (!naming.length)
                out.push({ requirement: q, exercise: e, shows: shown.text, kind: 'no name', entries: [] });
            else if (e.shown && !naming.some((s) => nameKey(s.name) === base))
                out.push({ requirement: q, exercise: e, shows: shown.text, kind: 'older name', entries: [...new Set(naming.map((s) => s.name))] });
        }
    }
    return out;
}
