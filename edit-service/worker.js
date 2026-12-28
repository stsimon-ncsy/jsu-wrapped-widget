// Saves staff edits to Wrapped stories, emails an approver, and serves approved edits to the story page.
import DATA from "../wrapped-2026/data.json";
import { NUMBERS, TEXTS, applyEdits, checkEdits } from "../wrapped-2026/edits.js";

const OURS = new Map(DATA.map((r) => [`${r.kind}:${r.slug}`, r]));
const DAY = 86400000, MAX_BODY = 20000, MAX_PENDING = 200;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const line = (s, max) => String(s || "").replace(/[\u0000-\u001f\u007f\u2028-\u202e\u2066-\u2069]+/g, " ").trim().slice(0, max);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const secret = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const hash = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const storyName = (key) => { const r = OURS.get(key); return !r ? key : r.kind === "national" ? "National" : r.name + (r.kind === "region" ? " region" : ""); };
const when = (ms) => new Date(ms).toLocaleString("en-US", { timeZone: "America/New_York", dateStyle: "medium", timeStyle: "short" }) + " ET";
const approvers = (env) => String(env.APPROVER_EMAILS || "").split(",").map((s) => s.trim()).filter(Boolean);

const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "GET,POST,OPTIONS" };
const json = (body, status = 200, cache = "no-store") => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json", "cache-control": cache, "x-content-type-options": "nosniff" } });

// Review links carry a key in the address, so these pages never send a referrer and are never cached or framed.
function page(title, body, env, status = 200, headers = {}) {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title><style>
*{box-sizing:border-box}body{font:16px/1.5 system-ui,sans-serif;color:#1b1440;background:#f1effb;margin:0}main{max-width:1040px;margin:auto;padding:28px 20px 60px}h1{font-size:28px;line-height:1.15;margin:0 0 6px}h2{font-size:19px;margin:30px 0 8px}
.q{color:#5d5686}.cols{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:36px;align-items:start}iframe{width:100%;height:700px;border:0;border-radius:18px;background:#120c38}
table{width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden}td,th{text-align:left;padding:10px 12px;border-bottom:1px solid #cfc9ea;vertical-align:top;overflow-wrap:anywhere}th{font-size:14px}td.new{font-weight:700}
button,.b{display:inline-block;font:inherit;font-weight:700;border:1.5px solid #1b1440;background:none;color:#1b1440;border-radius:9px;padding:11px 20px;cursor:pointer;text-decoration:none}.go{background:#1b1440;color:#fff}
input,textarea{font:inherit;width:100%;padding:9px 11px;border:1.5px solid #cfc9ea;border-radius:8px}label{display:block;font-weight:600;margin:14px 0 4px}.acts{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}.warn{background:#fff7e8;border:1.5px solid #e2b566;border-radius:9px;padding:11px 14px}
:focus-visible{outline:3px solid #ff7a2f;outline-offset:2px}form.i{display:inline}@media(max-width:860px){.cols{grid-template-columns:minmax(0,1fr)}}</style><main>${body}</main></html>`, {
    status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer", "x-content-type-options": "nosniff", "x-frame-options": "DENY",
      "content-security-policy": `default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; frame-src ${new URL(env.STORY_URL).origin}`, ...headers }
  });
}
const notice = (env, title, text, status = 200) => page(title, `<h1>${esc(title)}</h1><p>${esc(text)}</p>`, env, status);

async function send(env, subject, text, link, button) {
  const from = `wrapped@${new URL(env.SELF_URL).hostname.split(".").slice(-3).join(".")}`;
  const html = `<div style="font:16px/1.5 sans-serif;color:#1b1440">${text.map((t) => `<p>${esc(t).replace(/\n/g, "<br>")}</p>`).join("")}<p><a href="${esc(link)}" style="display:inline-block;background:#1b1440;color:#fff;padding:12px 22px;border-radius:9px;text-decoration:none;font-weight:bold">${esc(button)}</a></p></div>`;
  const results = await Promise.allSettled(approvers(env).map((to) => env.EMAIL.send({ to, from: { email: from, name: "Wrapped 2026" }, subject, html, text: `${text.join("\n\n")}\n\n${button}: ${link}` })));
  results.filter((r) => r.status === "rejected").forEach((r) => console.error("email failed", r.reason && r.reason.code, r.reason && r.reason.message));
  return results.some((r) => r.status === "fulfilled");
}

const getLive = async (env, story) => (await env.DB.prepare("SELECT edits, version FROM live WHERE story = ?").bind(story).first()) || { edits: '{"n":{},"t":{}}', version: 0 };

// What would change for the public if this were approved now.
function changes(story, live, next) {
  const ours = OURS.get(story), a = JSON.parse(live), b = JSON.parse(next), out = [];
  const num = (k, e) => { const r = applyEdits(ours, e); return k === "repeat" ? Math.round(r.repeat * 100) + "%" : Number(r[k] || 0).toLocaleString("en-US"); };
  for (const k of Object.keys(NUMBERS)) if (num(k, a) !== num(k, b)) out.push([NUMBERS[k], num(k, a), num(k, b)]);
  for (const k of Object.keys(TEXTS)) if ((a.t[k] || "") !== (b.t[k] || "")) out.push([TEXTS[k][0], a.t[k] || "(our wording)", b.t[k] || "(our wording)"]);
  return out;
}

async function submit(request, env) {
  const ip = request.headers.get("cf-connecting-ip") || "local";
  if (env.LIMIT && !(await env.LIMIT.limit({ key: ip })).success) return json({ error: "That was a lot of tries. Wait a minute and send again." }, 429);
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: "That is too much to send at once." }, 413);
  let body; try { body = JSON.parse(raw); } catch { return json({ error: "Something went wrong. Reload and try again." }, 400); }
  if (!body || typeof body !== "object") return json({ error: "Something went wrong. Reload and try again." }, 400);
  if (body.website) return json({ id: crypto.randomUUID() }); // hidden field only bots fill in
  const story = String(body.story || ""), ours = OURS.get(story);
  if (!ours) return json({ error: "We could not find that region or chapter." }, 400);
  const name = line(body.name, 80), email = line(body.email, 120), note = line(body.note, 500);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Add your name and a working email address." }, 400);
  const { edits, errors } = checkEdits(ours, body.edits);
  if (errors.length) return json({ error: errors[0] }, 400);
  const live = await getLive(env, story), next = JSON.stringify(edits), diff = changes(story, live.edits, next);
  if (!diff.length) return json({ error: "Nothing is different from the story that is live now." }, 400);
  const pending = await env.DB.prepare("SELECT COUNT(*) AS c FROM submissions WHERE status = 'pending'").first();
  if (pending.c >= MAX_PENDING) return json({ error: "Too many edits are waiting for approval. Try again tomorrow." }, 503);
  const id = crypto.randomUUID(), token = secret();
  await env.DB.prepare("INSERT INTO submissions (id, story, edits, base_version, name, email, note, token_hash, created_at) VALUES (?,?,?,?,?,?,?,?,?)")
    .bind(id, story, next, Number.isInteger(body.base) ? body.base : 0, name, email, note, await hash(token), Date.now()).run();
  const ok = await send(env, `Wrapped edit to review: ${storyName(story)}`, [
    `${name} (${email}) sent changes to the ${storyName(story)} story.`, diff.map(([l, a, b]) => `${l}: ${a} → ${b}`).join("\n"), ...(note ? [`Their note: ${note}`] : []), "Nothing changes for the public until you approve it."
  ], `${env.SELF_URL}/review/${token}`, "Review this edit").catch((e) => { console.error(e); return false; });
  if (ok) await env.DB.prepare("UPDATE submissions SET emailed = 1 WHERE id = ?").bind(id).run();
  return json({ id }, 201);
}

const byToken = async (env, token) => env.DB.prepare("SELECT * FROM submissions WHERE token_hash = ?").bind(await hash(token)).first();

async function reviewPage(env, s, action, problem = "") {
  const live = await getLive(env, s.story), diff = changes(s.story, live.edits, s.edits);
  if (s.status !== "pending") return notice(env, s.status === "approved" ? "This edit was approved" : "This edit was not approved", `${storyName(s.story)}, decided ${when(s.decided_at)}.`);
  const warn = problem || (live.version !== s.base_version ? `The ${storyName(s.story)} story has changed since this was sent. The table compares it with what is live now.` : "");
  return page(`Review: ${storyName(s.story)}`, `<h1>${esc(storyName(s.story))}</h1><p class="q">Sent by ${esc(s.name)} (${esc(s.email)}) on ${esc(when(s.created_at))}. Names are typed in, not checked.</p>
${s.note ? `<p><b>Their note:</b> ${esc(s.note)}</p>` : ""}${warn ? `<p class="warn">${esc(warn)}</p>` : ""}<div class="cols"><div><h2>What would change</h2>${diff.length ? `<table><tr><th></th><th>Live now</th><th>New</th></tr>${diff.map(([l, a, b]) => `<tr><th>${esc(l)}</th><td>${esc(a)}</td><td class="new">${esc(b)}</td></tr>`).join("")}</table>` : "<p>Nothing. This already matches the live story.</p>"}
<form method="post" action="${esc(action)}"><input type="hidden" name="version" value="${live.version}"><label for="reply">Message to staff (optional)</label><textarea id="reply" name="reply" rows="2" maxlength="300"></textarea><p class="q">They see this in the builder, on the computer they sent it from.</p><div class="acts"><button class="go" name="do" value="approve">Approve and publish</button><button name="do" value="reject">Don't publish</button></div></form></div>
<div><h2>Preview</h2><iframe title="Preview of the edited story" src="${esc(env.STORY_URL)}#play=${esc(s.story)}&amp;draft=${esc(s.id)}"></iframe></div></div>`, env);
}

// One batch is one transaction. The random decision id makes sure only the click that won the race publishes.
async function decide(env, s, approve, reply, version) {
  const live = await getLive(env, s.story);
  if (approve && live.version !== version) return "changed";
  const stamp = secret(), now = Date.now();
  const steps = [env.DB.prepare(`UPDATE submissions SET status = ?, reply = ?, decision = ?, decided_at = ? WHERE id = ? AND status = 'pending' AND (? = 0 OR COALESCE((SELECT version FROM live WHERE story = ?), 0) = ?)`)
    .bind(approve ? "approved" : "rejected", reply, stamp, now, s.id, approve ? 1 : 0, s.story, version)];
  if (approve) steps.push(publish(env, s.id, stamp, now));
  const [r] = await env.DB.batch(steps);
  return r.meta.changes ? "done" : "changed";
}
const publish = (env, id, stamp, now) => env.DB.prepare("INSERT INTO live (story, edits, version, submission_id, updated_at) SELECT story, edits, 1, id, ? FROM submissions WHERE id = ? AND decision = ? ON CONFLICT (story) DO UPDATE SET edits = excluded.edits, version = live.version + 1, submission_id = excluded.submission_id, updated_at = excluded.updated_at").bind(now, id, stamp);

async function review(request, env, load, action, after) {
  const s = await load();
  if (!s) return notice(env, "This link doesn't work", "Check that you copied all of it.", 404);
  if (request.method !== "POST" || s.status !== "pending") return reviewPage(env, s, action);
  const form = await request.formData(), act = form.get("do");
  if (act !== "approve" && act !== "reject") return reviewPage(env, s, action);
  const result = await decide(env, s, act === "approve", line(form.get("reply"), 300), Number(form.get("version")));
  if (result === "changed") return reviewPage(env, await load(), action, "The live story changed while you were looking. Check the table again before you approve.");
  if (after) return Response.redirect(env.SELF_URL + after, 303);
  return act === "approve" ? notice(env, "Published", `The ${storyName(s.story)} story will show these changes within about a minute.`) : notice(env, "Not published", "The live story stays as it was.");
}

/* ---------- the approver's list, opened with an emailed link ---------- */
const cookie = (request) => ((request.headers.get("cookie") || "").match(/(?:^|; )wrapped=([0-9a-f]{64})/) || [])[1];
const validKey = async (env, key, kind) => key && env.DB.prepare("SELECT hash FROM keys WHERE hash = ? AND kind = ? AND expires_at > ?").bind(await hash(key), kind, Date.now()).first();
const addKey = async (env, kind, ms) => { const k = secret(); await env.DB.prepare("INSERT INTO keys VALUES (?,?,?)").bind(await hash(k), kind, Date.now() + ms).run(); return k; };

async function admin(request, env, path) {
  const post = request.method === "POST", signedIn = await validKey(env, cookie(request), "session");
  const enter = path.match(/^\/admin\/enter\/([0-9a-f]{64})$/);
  if (enter) {
    // A button, because mail scanners open links on their own.
    if (!post) return page("Open the approvals list", `<h1>Open the approvals list</h1><form method="post"><button class="go">Continue</button></form>`, env);
    const used = await env.DB.prepare("DELETE FROM keys WHERE hash = ? AND kind = 'login' AND expires_at > ?").bind(await hash(enter[1]), Date.now()).run();
    if (!used.meta.changes) return notice(env, "This link has expired", "Ask for a new one from the approvals page.", 403);
    const key = await addKey(env, "session", 30 * DAY);
    return new Response(null, { status: 303, headers: { location: `${env.SELF_URL}/admin`, "set-cookie": `wrapped=${key}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict`, "cache-control": "no-store" } });
  }
  if (!signedIn) {
    if (post && path === "/admin") {
      if (env.LOGIN_LIMIT && !(await env.LOGIN_LIMIT.limit({ key: "login" })).success) return notice(env, "Wait a minute", "A link was just sent. Check your email.", 429);
      await send(env, "Your Wrapped approvals link", ["Use this to open the list of edits. It works once, for the next 30 minutes."], `${env.SELF_URL}/admin/enter/${await addKey(env, "login", 1800000)}`, "Open approvals");
      return notice(env, "Check your email", "We sent a link to the approver. It works once, for the next 30 minutes.");
    }
    return page("Wrapped approvals", `<h1>Wrapped approvals</h1><p>We'll email a sign-in link to the approver on file.</p><form method="post" action="/admin"><button class="go">Email me a link</button></form>`, env, path === "/admin" ? 200 : 403);
  }
  const one = path.match(/^\/admin\/s\/([0-9a-f-]{36})$/);
  if (one) return review(request, env, () => env.DB.prepare("SELECT * FROM submissions WHERE id = ?").bind(one[1]).first(), path, "/admin");
  if (path === "/admin/restore" && post) {
    const form = await request.formData(), story = String(form.get("story")), from = String(form.get("id") || ""), now = Date.now(), id = crypto.randomUUID(), stamp = secret();
    if (!OURS.has(story)) return notice(env, "Not found", "We could not find that story.", 404);
    const old = from ? await env.DB.prepare("SELECT edits FROM submissions WHERE id = ? AND story = ? AND decision IS NOT NULL AND status = 'approved'").bind(from, story).first() : { edits: '{"n":{},"t":{}}' };
    if (!old) return notice(env, "Not found", "We could not find that version.", 404);
    // A restore is recorded like any other approved change, so it can be undone too.
    await env.DB.batch([env.DB.prepare("INSERT INTO submissions (id, story, edits, base_version, name, email, note, status, token_hash, decision, emailed, created_at, decided_at) VALUES (?,?,?,0,'Approver','',?,'approved',?,?,1,?,?)")
      .bind(id, story, old.edits, from ? "Restored an earlier version" : "Went back to our numbers", await hash(secret()), stamp, now, now), publish(env, id, stamp, now)]);
    return Response.redirect(`${env.SELF_URL}/admin`, 303);
  }
  const [waiting, recent, live] = (await env.DB.batch([
    env.DB.prepare("SELECT id, story, name, created_at FROM submissions WHERE status = 'pending' ORDER BY created_at"),
    env.DB.prepare("SELECT id, story, name, note, status, decided_at FROM submissions WHERE status != 'pending' ORDER BY decided_at DESC LIMIT 100"),
    env.DB.prepare("SELECT story, submission_id, edits FROM live")])).map((r) => r.results);
  const now = new Map(live.map((l) => [l.story, l]));
  const act = (s) => { const l = now.get(s.story); if (s.status !== "approved") return ""; const isLive = l && l.submission_id === s.id, empty = l && l.edits === '{"n":{},"t":{}}';
    return isLive ? (empty ? "Live now" : `Live now <form class="i" method="post" action="/admin/restore"><input type="hidden" name="story" value="${esc(s.story)}"><button>Go back to our numbers</button></form>`)
      : `<form class="i" method="post" action="/admin/restore"><input type="hidden" name="story" value="${esc(s.story)}"><input type="hidden" name="id" value="${esc(s.id)}"><button>Restore this version</button></form>`; };
  return page("Wrapped approvals", `<h1>Wrapped approvals</h1><h2>Waiting (${waiting.length})</h2>${waiting.length ? `<table>${waiting.map((s) => `<tr><th>${esc(storyName(s.story))}</th><td>${esc(s.name)}, ${esc(when(s.created_at))}</td><td><a class="b" href="/admin/s/${esc(s.id)}">Review</a></td></tr>`).join("")}</table>` : "<p>Nothing is waiting.</p>"}
<h2>Recent decisions</h2>${recent.length ? `<table>${recent.map((s) => `<tr><th>${esc(storyName(s.story))}</th><td>${s.status === "approved" ? "Published" : "Not published"}, ${esc(when(s.decided_at))}<br><span class="q">${esc(s.name)}${s.note ? ": " + esc(s.note) : ""}</span></td><td>${act(s)}</td></tr>`).join("")}</table>` : "<p>No decisions yet.</p>"}`, env);
}

async function route(request, env) {
  const url = new URL(request.url), path = url.pathname, get = request.method === "GET";
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...CORS, "access-control-max-age": "86400" } });
  if (get && path === "/edits") {
    const { results } = await env.DB.prepare("SELECT story, edits, version FROM live").all();
    return json(Object.fromEntries(results.map((r) => [r.story, { v: r.version, ...JSON.parse(r.edits) }])), 200, "public, max-age=30");
  }
  if (request.method === "POST" && path === "/submit") return submit(request, env);
  const open = path.match(/^\/(status|draft)\/([0-9a-f-]{36})$/);
  if (get && open) {
    const s = await env.DB.prepare("SELECT story, edits, status, reply FROM submissions WHERE id = ?").bind(open[2]).first();
    return !s ? json({ error: "Not found" }, 404) : open[1] === "status" ? json({ status: s.status, reply: s.reply }) : json({ story: s.story, ...JSON.parse(s.edits) });
  }
  const rev = path.match(/^\/review\/([0-9a-f]{64})$/), back = path === "/admin" || path.startsWith("/admin/");
  if ((rev || back) && !get && request.method !== "POST") return notice(env, "Not found", "", 405);
  // Forms may only be sent from these pages. Browsers send "null" here because the pages hide their address.
  if ((rev || back) && request.method === "POST") { const o = request.headers.get("origin"), site = request.headers.get("sec-fetch-site"); if ((site && site !== "same-origin") || (o && o !== "null" && o !== url.origin)) return notice(env, "Blocked", "Open the page again and retry.", 403); }
  if (rev) return review(request, env, () => byToken(env, rev[1]), path);
  if (back) return admin(request, env, path);
  return notice(env, "Nothing here", "This service saves edits for Wrapped 2026.", 404);
}

export default {
  async fetch(request, env) {
    try { return await route(request, env); } catch (e) { console.error(e && e.stack || e); return json({ error: "Something went wrong on our side. Try again in a minute." }, 500); }
  },
  // Once a day: a reminder if edits are waiting, and old sign-in keys are cleared.
  async scheduled(event, env) {
    await env.DB.prepare("DELETE FROM keys WHERE expires_at < ?").bind(Date.now()).run();
    const { c } = await env.DB.prepare("SELECT COUNT(*) AS c FROM submissions WHERE status = 'pending' AND (created_at < ? OR emailed = 0)").bind(Date.now() - DAY / 2).first();
    if (c) await send(env, `${c} Wrapped edit${c === 1 ? " is" : "s are"} waiting for you`, ["Staff are waiting to see these go live."], `${env.SELF_URL}/admin`, "Open approvals");
  }
};
