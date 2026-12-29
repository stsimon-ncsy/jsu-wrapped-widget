// Checks failed emails, the email record and the daily reminder. Never run it against the live service. Two steps, same database:
//   1. wrangler dev with APPROVER_EMAILS:refused@example.org and a copy of wrangler.jsonc whose send_email has
//      "destination_address": "only@example.org", so sending is refused. Then: node smoke-mail.mjs fail
//   2. wrangler dev with APPROVER_EMAILS:approver@example.org, then: node smoke-mail.mjs remind <file holding its output>
import fs from "node:fs";
import assert from "node:assert/strict";

const B = "http://localhost:8787", [, , step, log] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const form = (url, data, headers = {}) => fetch(url, { method: "POST", redirect: "manual", headers: { "content-type": "application/x-www-form-urlencoded", ...headers }, body: new URLSearchParams(data) });
const mails = () => [...fs.readFileSync(log, "utf8").matchAll(/Text: (.+\.txt)/g)].map((m) => fs.readFileSync(m[1].trim(), "utf8"));
if (step === "fail") {
  const r = await form(`${B}/admin`, {}), html = await r.text();
  assert.equal(r.status, 502); assert.match(html, /didn&#39;t send/); assert.doesNotMatch(html, /on its way/);
  for (const teens of [901, 902]) assert.equal((await fetch(`${B}/submit`, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": `10.9.9.${teens % 100}` }, body: JSON.stringify({ story: "chapter:denver", base: 0, name: `Tester ${teens}`, email: "test@example.org", edits: { n: { teens } } }) })).status, 201, "an edit is kept even if its email fails");
} else {
  await fetch(`${B}/__scheduled?cron=0+14+*+*+*`); await wait(600);
  const mail = mails().pop(), links = [...mail.matchAll(/from (Tester \d+)[^\n]*?: (http\S+review\/[0-9a-f]{64})/g)];
  assert(links.length >= 2, mail); assert.match(mail, /\/admin/);
  const [, name, link] = links.at(-1), [, , other] = links.at(-2);
  let html = await (await fetch(link)).text(); assert(html.includes(name), "the button opens its own edit");
  assert.equal((await form(link, { do: "reject" })).status, 200); assert.match(await (await fetch(link)).text(), /was not approved/);
  assert.match(await (await fetch(other)).text(), /Approve and publish/, "the other edit still waits"); await form(other, { do: "reject" });
  assert.equal((await fetch(link.slice(0, -4) + "0000")).status, 404);
  const ok = await form(`${B}/admin`, {}); assert.equal(ok.status, 200); assert.match(await ok.text(), /on its way/); await wait(400);
  const cookie = (await form(mails().pop().match(/http\S+enter\/\w+/)[0], {})).headers.get("set-cookie").split(";")[0];
  html = await (await fetch(`${B}/admin`, { headers: { cookie } })).text();
  assert.match(html, /Daily reminder/); assert.match(html, /Not sent: /); assert.doesNotMatch(html, /refused@example/, "no addresses in the record");
}
console.log(step, "ok");
