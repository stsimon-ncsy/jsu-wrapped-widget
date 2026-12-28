// End-to-end check of the save service. Run it against `wrangler dev`, never the live service:
//   node smoke.mjs <file holding the output of wrangler dev>
import fs from "node:fs";
import assert from "node:assert/strict";
import DATA from "../wrapped-2026/data.json" with { type: "json" };
import { applyEdits, checkEdits, TEXTS } from "../wrapped-2026/edits.js";

const B = "http://localhost:8787", log = process.argv[2];
let ip = Date.now() % 200;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const post = async (body, from = `10.${ip++ % 250}.${ip % 250}.7`) => { const r = await fetch(`${B}/submit`, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": from }, body: typeof body === "string" ? body : JSON.stringify(body) }); return [r.status, await r.json()]; };
const mails = () => [...fs.readFileSync(log, "utf8").matchAll(/Text: (.+\.txt)/g)].map((m) => fs.readFileSync(m[1].trim(), "utf8"));
const lastMail = async () => { await wait(300); return mails().pop(); };
const form = (url, data, headers = {}) => fetch(url, { method: "POST", redirect: "manual", headers: { "content-type": "application/x-www-form-urlencoded", ...headers }, body: new URLSearchParams(data) });
const live = async () => (await fetch(`${B}/edits`)).json();
const by = { name: "Test Person", email: "test@example.org" };
const send = async (story, edits, extra = {}) => { const [s, r] = await post({ story, base: (await live())[story]?.v || 0, ...by, edits, ...extra }); assert.equal(s, 201, JSON.stringify(r)); return { id: r.id, link: (await lastMail()).match(/http\S+review\/\w+/)[0] }; };
const version = async (link) => (await (await fetch(link)).text()).match(/name="version" value="(\d+)"/)[1];
const S = "chapter:brooklyn-test-missing", K = process.env.STORY || "chapter:atlanta", ours = DATA.find((r) => `${r.kind}:${r.slug}` === K);
assert(ours, "test story exists");

// the shared rules, on every story
for (const r of DATA) {
  for (const teens of [3, r.teens + 1, r.teens * 2 + 7]) { const a = applyEdits(r, { n: { teens } }); if (r.months) assert.equal(a.months.reduce((x, y) => x + y, 0), teens); }
  assert.deepEqual(checkEdits(r, { n: { teens: r.teens } }).edits, { n: {}, t: {} }, "our own number is not an edit");
  assert.equal(checkEdits(r, {}).errors.length, 0, r.slug);
}
// refused
const bad = [
  [{ story: S, ...by, edits: { n: { teens: 9 } } }, 400], ["{nope", 400], ["null", 400], ["x".repeat(20001), 413],
  [{ story: K, ...by, edits: {} }, 400], [{ story: K, name: "", email: "a@b.co", edits: { n: { teens: ours.teens + 1 } } }, 400], [{ story: K, name: "A", email: "nope", edits: { n: { teens: ours.teens + 1 } } }, 400],
  ...[{ n: { teens: -1 } }, { n: { teens: 1.5 } }, { n: { teens: "9" } }, { n: { teens: ours.visits + 1 } }, { n: { fresh: ours.teens + 1 } }, { n: { repeat: 101 } }, { n: { constructor: 1 } }, { t: { __proto__x: "a" } }, { t: { "cover.h": "see https://x.co" } }, { t: { "cover.h": "a".repeat(TEXTS["cover.h"][1] + 1) } }].map((edits) => [{ story: K, ...by, edits }, 400])
];
for (const [body, want] of bad) { const [got, r] = await post(body); assert.equal(got, want, JSON.stringify(body).slice(0, 90)); assert(r.error); }
const before = mails().length, [trap] = await post({ story: K, ...by, website: "x", edits: { n: { teens: ours.teens + 1 } } });
await wait(300); assert.equal(trap, 200); assert.equal(mails().length, before, "bots do not trigger email");
const many = []; for (let i = 0; i < 7; i++) many.push((await post({}, "10.9.9.9"))[0]);
assert(many.includes(429), "rate limited");

// waiting changes nothing, approving publishes, a used link is dead
const v0 = (await live())[K]?.v || 0, a = await send(K, { n: { teens: ours.teens + 5 }, t: { "cover.h": "Hi <b>there</b>" } }, { note: "<img src=x>" });
assert.equal((await live())[K]?.v || 0, v0);
let html = await (await fetch(a.link)).text();
assert(!html.includes("<img src=x>") && !html.includes("<b>there</b>"), "escaped");
assert.equal((await fetch(a.link, { method: "HEAD" })).status, 405);
assert.equal((await (await fetch(`${B}/status/${a.id}`)).json()).status, "pending", "opening a link never approves");
assert(!("email" in await (await fetch(`${B}/status/${a.id}`)).json()), "no personal details in public answers");
assert.equal((await form(a.link, { do: "approve", version: v0 }, { origin: "https://evil.example" })).status, 403);
const b = await send(K, { n: { teens: ours.teens + 9 }, t: {} });
assert.match(await (await form(a.link, { do: "approve", version: v0, reply: "Nice" })).text(), /Published/);
let now = await live(); assert.equal(now[K].v, v0 + 1); assert.equal(now[K].n.teens, ours.teens + 5);
assert.deepEqual(await (await fetch(`${B}/status/${a.id}`)).json(), { status: "approved", reply: "Nice" });
assert.match(await (await form(a.link, { do: "reject", version: v0 + 1 })).text(), /was approved/);
// a second edit reviewed against the old version has to be looked at again
assert.match(await (await form(b.link, { do: "approve", version: v0 })).text(), /changed while you were looking/);
assert.equal((await live())[K].v, v0 + 1);
// two clicks at once publish once
const vb = await version(b.link); await Promise.all([1, 2, 3].map(() => form(b.link, { do: "approve", version: vb })));
assert.equal((await live())[K].v, v0 + 2);
const c = await send(K, { n: { teens: ours.teens + 11 }, t: {} }); await form(c.link, { do: "reject", version: v0 + 2, reply: "Check with me" });
assert.equal((await live())[K].v, v0 + 2); assert.equal((await (await fetch(`${B}/status/${c.id}`)).json()).status, "rejected");
assert.equal((await fetch(`${B}/review/${"0".repeat(64)}`)).status, 404);

// approver's list
assert.equal((await fetch(`${B}/admin/s/${b.id}`)).status, 403);
assert.equal((await form(`${B}/admin/restore`, { story: K })).status, 403);
await form(`${B}/admin`, {}); const enter = (await lastMail()).match(/http\S+enter\/\w+/)[0];
assert.match(await (await fetch(enter)).text(), /Continue/);
const inn = await form(enter, {}), cookie = inn.headers.get("set-cookie").split(";")[0];
assert.equal(inn.status, 303); assert.equal((await form(enter, {})).status, 403, "sign-in link works once");
html = await (await fetch(`${B}/admin`, { headers: { cookie } })).text(); assert.match(html, /Recent decisions/);
await form(`${B}/admin/restore`, { story: K, id: c.id }, { cookie }); assert.equal((await live())[K].v, v0 + 2, "a refused edit can't be restored");
await form(`${B}/admin/restore`, { story: K, id: a.id }, { cookie }); assert.equal((await live())[K].n.teens, ours.teens + 5);
await form(`${B}/admin/restore`, { story: K }, { cookie }); assert.deepEqual((await live())[K].n, {});
const d = await send(K, { n: { teens: ours.teens + 21 }, t: {} });
assert.match(await (await fetch(`${B}/admin`, { headers: { cookie } })).text(), new RegExp(d.id));
assert.equal((await form(`${B}/admin/s/${d.id}`, { do: "approve", version: v0 + 4 }, { cookie })).status, 303);
assert.equal((await live())[K].v, v0 + 5);
await form(`${B}/admin/restore`, { story: K }, { cookie });
console.log("save service ok");
