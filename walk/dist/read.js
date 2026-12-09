// The one reader of the rows (technical-advisor-live-page-build-choices.md, 3): the Log's record.ts and the Naming walk
// both read through it. Fetch only: no localStorage, no React, and the server, code and tester are passed in.
import { TABLES, RULING_TABLES } from "./rows.js";
// The server, its public key and the pilot group's code: their one home, imported by record.ts (the Log) and by the
// Naming walk page, whose bundle never holds record.ts.
// The server copy (founder, 2026-10-08: "Saving the sets in the browser storage sounds like a recipe for data loss"):
// the link carries the group's code after '#', which the browser never sends to GitHub, and the typed name says whose
// record it is. With the public key the page can read a name's record and save through describer_save, which refuses
// a phone that has not read the name's newest row (S1).
export const SERVER = { url: 'https://hnyvbuvzfyjfffbonngo.supabase.co', key: 'sb_publishable_Lz-SVsTTyPr0GVf7bLfQ-Q_V3FLRyIW' };
// The pilot group's code, which the Log app uses when a link has none.
export const GROUP_CODE = 'atMenfskS9GP6F47';
// The store's key followed the founder's rename of the Finder, 2026-10-18 (20:55:53 UTC, "Rename it"). The Log's record,
// its phone name included, is saved under it; the Naming walk page only reads the name from it.
export const STORE = 'describer.v1';
export async function readSince(server, code, tester, after = 0) {
    const rows = [];
    let seq = after;
    let key = null;
    // A whole read or none: an Exercise half arrived is no record.
    for (;;) {
        const r = await fetch(`${server.url}/rest/v1/rpc/describer_since`, { method: 'POST', headers: { apikey: server.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: code, p_tester: tester, p_after: seq, p_limit: 2000, p_names: true }) });
        if (!r.ok)
            throw new Error(String(r.status));
        const page = (await r.json());
        // A row of a table this build does not know is left out, so a later build's table stops no read.
        rows.push(...(page.rows || []).filter((x) => !!TABLES[x.table]));
        seq = Number(page.seq) || seq;
        key = page.key ?? key;
        if (!page.more)
            return { rows, seq, key };
    }
}
// The group's name rulings as describer_rulings gives them (rows.ts RULING_TABLES): what a name's entry is read from.
// `after` = the last seq already held (0 reads them all); a failed page throws, so a caller never holds half a read.
// `keep` says which tables' rows the caller reads: the name rulings alone unless told (the Log); the Naming walk also
// keeps the rules that require a name (rows.ts REQUIREMENT_TABLES), which come through the same door.
export async function readRulingRows(server, code, after = 0, keep = (t) => !!RULING_TABLES[t]) {
    const rows = [];
    let seq = after;
    for (;;) {
        const r = await fetch(`${server.url}/rest/v1/rpc/describer_rulings`, { method: 'POST', headers: { apikey: server.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: code, p_after: seq, p_limit: 2000 }) });
        if (!r.ok)
            throw new Error(String(r.status));
        const page = (await r.json());
        rows.push(...(page.rows || []).filter((x) => keep(x.table)));
        seq = Number(page.seq) || seq;
        if (!page.more)
            return { rows, seq };
    }
}
