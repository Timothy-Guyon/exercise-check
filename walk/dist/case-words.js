// A case's line on the walk page's card, after "Open ·" or before what today's Key does.
export const SAID = {
    should_be_filled: 'Should have been filled this way',
    should_be_default: 'Should have been the default',
    cant_be_true: 'You said: can’t be true here',
    removed: 'You removed this',
    doesnt_apply: 'You said: doesn’t apply',
    not_sure: 'You said: not sure',
    note: 'Your note',
    addition: 'You typed this under “other…”',
    needs_name: 'Needs a name of its own',
    numbered: 'The name ends in a number',
    no_name: 'No name yet',
    same_name: 'Same name as another saved exercise',
};
// How a list row on the walk page counts its open cases, in this order: the words for one and for several; a name's
// kinds are said once, with no number.
export const COUNTED = {
    should_be_filled: { one: 'should have been filled' },
    should_be_default: { one: 'should have been the default' },
    cant_be_true: { one: 'can’t be true here' },
    removed: { one: 'removed' },
    doesnt_apply: { one: 'doesn’t apply' },
    not_sure: { one: 'not sure' },
    note: { one: 'note', many: 'notes' },
    addition: { one: 'typed under “other…”' },
    needs_name: { one: 'needs a name of its own', name: true },
    numbered: { one: 'name ends in a number', name: true },
    no_name: { one: 'no name yet', name: true },
    same_name: { one: 'same name as another', name: true },
};
// The review page's label for each kind, in the order its chips and each exercise's lines show them: the name first,
// then what he said on a filter, then what he did to an option.
export const LABEL = {
    no_name: 'No name',
    numbered: 'Name ends in a number',
    same_name: 'Same name as another',
    needs_name: 'Needs a name of its own',
    doesnt_apply: 'Doesn’t apply',
    not_sure: 'Not sure',
    note: 'Note',
    addition: 'Typed under “other…”',
    cant_be_true: 'Can’t be true here',
    removed: 'Removed a fill',
    should_be_filled: 'Should have been filled',
    should_be_default: 'Should have been the default',
};
// How today's Key stands on a case it has settled, n = how many options the line speaks of. Empty while it is open.
export function nowWords(c, n) {
    const it = n > 1 ? 'these' : 'this';
    const words = {
        selected: '', offered: '', given: '', asked: '', 'no name': '', typed: '',
        fills: `Today’s Key fills ${it}`,
        default: `Today’s Key makes ${it} the default`,
        removes: `Today’s Key removes ${it} here`,
        'not asked': 'Today’s Key no longer asks this filter here',
        'not given': `With all your options, no rule gives ${it} now`,
        gone: `This exercise no longer holds ${it}`,
        held: `You select ${it} yourself now`,
        'not in key': `Today’s Key no longer has ${c.option ? (n > 1 ? 'these options' : 'this option') : 'this filter'}`,
        'in key': `Today’s Key has ${n > 1 ? 'these options' : 'this option'} now`,
    };
    return c.now ? words[c.now] : '';
}
