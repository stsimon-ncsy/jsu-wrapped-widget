// End-to-end check of the save service. Run it against `wrangler dev`, never the live service:
//   node smoke.mjs <file holding the output of wrangler dev>
import fs from "node:fs";
import assert from "node:assert/strict";
import DATA from "../wrapped-2026/data.json" with { type: "json" };
import { applyEdits, blankStory, checkEdits, TEXTS, useChapters } from "../wrapped-2026/edits.js";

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
  for (const teens of [3, r.teens + 1, r.teens * 2 + 7]) { const a = applyEdits(r, { n: { teens } }); if (r.months) assert.equal(a.months.reduce((x, y) => x + y, 0), teens); if (r.active) assert(a.active.every((x, i) => x >= a.months[i] && x <= teens), `${r.slug} active months`); if (r.map) { const v = applyEdits(r, { n: { teens, visits: teens * 3, events: 5 } }); assert(Object.keys(v.map).every((s) => v.mapEvents[s] >= 1 && v.mapEvents[s] <= 5 && v.mapVisits[s] >= v.map[s]), `${r.slug} map numbers`); } }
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

// photos: only real, clean, small JPEGs, only with permission, and they show in the review
const jpeg = (extra = "") => new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...new TextEncoder().encode(extra), ...new Uint8Array(400)]);
const photo = async (body) => { const r = await fetch(`${B}/photo`, { method: "POST", headers: { "content-type": "image/jpeg", "cf-connecting-ip": `10.${ip++ % 250}.3.3` }, body }); return [r.status, await r.json()]; };
assert.equal((await photo("<svg onload=alert(1)>".repeat(9)))[0], 415);
assert.equal((await photo(jpeg("Exif\0")))[0], 415, "location details refused");
assert.equal((await photo(new Uint8Array(500000).fill(255)))[0], 413);
const [ps, { id: pid }] = await photo(jpeg()); assert.equal(ps, 201);
const got = await fetch(`${B}/photo/${pid}`); assert.equal(got.headers.get("content-type"), "image/jpeg"); assert.equal((await got.arrayBuffer()).byteLength, 404);
assert.equal((await fetch(`${B}/photo/${crypto.randomUUID()}`)).status, 404);
const withPhoto = { n: {}, t: {}, p: { cover: { id: pid, at: 20 } } };
assert.match((await post({ story: K, ...by, edits: withPhoto }))[1].error, /permission/);
assert.match((await post({ story: K, ...by, permission: true, edits: { ...withPhoto, p: { cover: { id: crypto.randomUUID(), at: 20 } } } }))[1].error, /expired/);
assert.equal((await post({ story: K, ...by, permission: true, edits: { ...withPhoto, p: { cover: { data: "data:image/jpeg;base64,AAAA" } } } }))[0], 400);
assert.equal((await post({ story: K, ...by, permission: true, edits: { ...withPhoto, p: { months: { id: pid } } } }))[0], 400, "only some screens take photos");
const e = await send(K, withPhoto, { permission: true }); html = await (await fetch(e.link)).text();
assert(html.includes(`/photo/${pid}`) && /confirmed they have permission/.test(html));
await form(e.link, { do: "approve", version: await version(e.link) }); assert.equal((await live())[K].p.cover.id, pid);
await form(`${B}/admin/restore`, { story: K }, { cookie });

// the newer screens can be reworded and hidden, and the retired highlights screen can't
assert.equal(checkEdits(DATA.find((r) => r.kind === "national"), { t: { "food.h": "Powered by pizza", "schools.day": "yeshivas", "grades.p": "Hi" }, h: ["food", "schools", "grades"] }).errors.length, 0);
assert.equal((await post({ story: "national:national", ...by, edits: { t: { "shouts.n1": "Canada" } } }))[0], 400);

// own screens
assert.match((await post({ story: K, ...by, edits: { c: [{ id: "c1", big: "40+" }] } }))[1].error, /headline/);
assert.equal((await post({ story: K, ...by, edits: { c: [{ id: "c9", h: "Hi" }] } }))[0], 400);
const own = await send(K, { n: {}, t: {}, c: [{ id: "c1", h: "Ski <i>trip</i>", after: "nowhere" }] }); html = await (await fetch(own.link)).text();
assert(!html.includes("<i>trip") && html.includes("Own screen 1")); await form(own.link, { do: "reject", version: 0 });

// a custom Wrapped: unfinished is refused, then it goes live, then it can be taken down
const C = `custom:smoke-${Date.now().toString(36)}`;
assert.match((await post({ story: C, ...by, edits: { n: { teens: 40 } } }))[1].error, /name/);
assert.match((await post({ story: C, ...by, edits: { m: { name: "Ski Trip" } } }))[1].error, /teens/);
assert.equal((await post({ story: "custom:../x", ...by, edits: { n: { teens: 40 }, m: { name: "x" } } }))[0], 400);
const w = await send(C, { n: { teens: 40 }, t: {}, m: { name: "Ski Trip" } }); assert.match(await lastMail(), /new Wrapped: Ski Trip/); assert(!(await live())[C]);
await form(w.link, { do: "approve", version: await version(w.link) }); assert.equal((await live())[C].m.name, "Ski Trip");
assert.match(await (await fetch(`${B}/admin`, { headers: { cookie } })).text(), /Take it down/);
await form(`${B}/admin/restore`, { story: C }, { cookie }); assert(!(await live())[C]);

// hidden screens: reviewed, saved, and only ones we know
assert.equal((await post({ story: K, ...by, edits: { h: ["cover"] } }))[0], 400); assert.equal((await post({ story: K, ...by, edits: { h: ["nope"] } }))[0], 400);
const hid = await send(K, { n: {}, t: {}, h: ["months", "active", "months"] }); html = await (await fetch(hid.link)).text();
assert(html.includes("Hidden screens") && html.includes("Active each month, First connections"), "the approver sees hidden screens");
await form(hid.link, { do: "approve", version: await version(hid.link) }); assert.deepEqual((await live())[K].h, ["active", "months"]);
await form(`${B}/admin/restore`, { story: K }, { cookie });

// the Get involved button on the last screen can be reworded and hidden
const inv = await send(K, { n: {}, t: { "end.go": "Join us" }, h: ["involved"] }); html = await (await fetch(inv.link)).text();
assert(html.includes("Join us") && html.includes("Get involved button") && !html.includes("undefined"), "the approver sees the button change");
await form(inv.link, { do: "reject", version: 0 });

// a chapter's own donate link has to be on our sites, and the approver sees the whole address
for (const bad of ["https://evil.com/", "https://ncsy.org.evil.com/", "https://ncsy.org@evil.com/", "http://ncsy.org/donate", "javascript:alert(1)", "https://evilncsy.org/", "https://ncsy.org:8443/", "donate here"]) assert.equal((await post({ story: K, ...by, edits: { t: { "end.give": bad } } }))[0], 400, bad);
const give = await send(K, { n: {}, t: { "end.give": "midwest.ncsy.org/donate/?a=1&b=<b>", "end.line": "Join us for Shabbaton in March" } }); html = await (await fetch(give.link)).text();
assert(html.includes("https://midwest.ncsy.org/donate/?a=1") && html.includes("Join us for Shabbaton in March") && !html.includes("b=<b>"), "the approver sees the donate link and the line");
await form(give.link, { do: "reject", version: 0 });

// several chapters added up
useChapters(DATA);
const three = ["stamford", "greater-hartford", "greater-new-haven"], parts = three.map((s) => DATA.find((r) => r.kind === "chapter" && r.slug === s)), sum = (k) => parts.reduce((a, c) => a + c[k], 0);
const mix = applyEdits(blankStory("mix"), { m: { name: "Connecticut", from: three } });
for (const k of ["teens", "events", "visits", "fresh", "clubs", "latte", "shabbat"]) assert.equal(mix[k], sum(k), k);
assert.equal(mix.months.reduce((a, b) => a + b, 0), sum("teens")); assert.deepEqual(mix.active, parts[0].active.map((_, i) => parts.reduce((a, c) => a + c.active[i], 0))); assert.equal(mix.bigN, Math.max(...parts.map((c) => c.bigN))); assert(mix.repeat > 0 && mix.repeat <= 1);
assert.equal(applyEdits(blankStory("mix"), { n: { teens: 380 }, m: { name: "Connecticut", from: three } }).months.reduce((a, b) => a + b, 0), 380);
const M = `custom:mix-${Date.now().toString(36)}`, combo = (from, more = {}) => ({ n: {}, t: {}, m: { name: "Connecticut", from, ...more } });
assert.equal((await post({ story: M, ...by, edits: combo(["stamford"]) }))[0], 400, "one chapter is not a combination");
assert.match((await post({ story: M, ...by, edits: combo(["stamford", "nowhere"]) }))[1].error, /do not recognize/);
const x = await send(M, combo([...three, "stamford"], { hide: true })); html = await (await fetch(x.link)).text();
assert(html.includes("Combines") && parts.every((c) => html.includes(c.name)), "the approver sees which chapters");
await form(x.link, { do: "approve", version: await version(x.link) });
assert.deepEqual((await live())[M].m, { name: "Connecticut", from: [...three].sort(), hide: true });
assert.deepEqual(checkEdits(DATA.find((r) => r.slug === "stamford"), { m: { from: three } }).edits, { n: {}, t: {} }, "only custom Wrappeds combine");
await form(`${B}/admin/restore`, { story: M }, { cookie });
console.log("save service ok");
