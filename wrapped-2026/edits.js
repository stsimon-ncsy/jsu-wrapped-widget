// Rules for staff edits. The builder (inlined by build-wrapped-2026.js) and edit-service both use this file.
// An edit only holds what differs from our own data:
//   n numbers, t words, p photos {screen: {id, at}}, h hidden screens, c the staff's own screens, m name and logo (custom Wrappeds only)
export const NUMBERS = {
  teens: "Teens", visits: "Moments of connection", events: "Events", clubs: "JSU club meetings", latte: "Latte & Learns",
  shabbat: "Shabbat & Chag experiences", fresh: "New faces", repeat: "Connected more than once (%)", bigN: "Teens at your biggest event"
};
export const TEXTS = {
  "cover.h": ["Opening headline", 80], "cover.p": ["Opening line", 140],
  "guess.h": ["Guess question", 80],
  "types.h": ["Event types headline", 45], "types.clubs": ["Clubs label", 32], "types.latte": ["Latte & Learn label", 32], "types.shabbat": ["Shabbat label", 32],
  "active.h": ["Active each month headline", 60], "active.p": ["Active each month line", 160],
  "months.h": ["First connections headline", 60], "months.p": ["First connections line", 160],
  "map.h": ["Map headline", 60], "map.p": ["Map line", 120],
  "chapters.h": ["Circles headline", 60],
  "food.h": ["Food headline", 45], "food.p": ["Food line", 100],
  "schools.h": ["Schools headline", 60], "schools.p": ["Schools line", 100], "schools.public": ["Public and private schools label", 32], "schools.day": ["Day schools label", 32], "schools.community": ["Community schools label", 32],
  "grades.h": ["Grades headline", 60], "grades.p": ["Grades line", 120],
  "new.h": ["New faces headline", 80],
  "back.h": ["Came back headline", 50], "back.p": ["Came back line", 120],
  "room.h": ["Biggest event headline", 50], "room.name": ["Biggest event name", 70],
  "wide.h": ["Bigger sky headline", 70], "wide.p": ["Bigger sky line", 140],
  "end.h": ["Last headline", 50], "end.go": ["Get involved button", 24], "end.line": ["Line under the Get involved heading", 45], "end.give": ["Donate link", 200]
};
export const SCREENS = { cover: "Opening", guess: "Guess", types: "Event types", active: "Active each month", months: "First connections", map: "Map", chapters: "Regions or chapters", food: "Food", schools: "Schools", grades: "Grades", new: "New faces", back: "Came back", room: "Biggest event", wide: "Bigger sky" };
// Parts of a screen that can be hidden on their own. They share the list of hidden screens.
export const PARTS = { involved: "Get involved button" };
// Screens where a picture sits well behind the words. The others are drawn with the lights.
export const PHOTO_SCREENS = ["cover", "types", "back", "room"];
export const OWN_SCREENS = ["c1", "c2", "c3"];
export const OWN_TEXT = { big: ["Big number or word", 8], h: ["Headline", 70], p: ["Smaller line", 140] };
export const isCustom = (key) => /^custom:[a-z0-9-]{3,48}$/.test(key);
export const blankStory = (slug) => ({ kind: "custom", slug, name: "", region: "", brand: "ncsy", teens: 0, events: 0, visits: 0, schools: 0, fresh: 0, clubs: 0, clubSchools: 0, latte: 0, shab: 0, learning: 0, summer: 0, prescon: 0, shabbat: 0, bigN: 0, bigName: "", repeat: 0, wider: 0, chapterCount: 0, months: null, active: null, from: null, hide: false });
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const plain = (o) => o && typeof o === "object" && !Array.isArray(o) ? o : {};
// A chapter's own donation page. Only our own sites, so a story can never send people to pay somewhere else.
export function donateLink(v) {
  const s = String(v == null ? "" : v).trim();
  let u; try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : "https://" + s); } catch { return ""; }
  return u.protocol === "https:" && !u.username && !u.password && !u.port && /^([a-z0-9-]+\.)*(ncsy|jsu)\.org$/.test(u.hostname) ? u.href : "";
}
const tidy = (v) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, " ").replace(/\s+/g, " ").trim();

// A custom Wrapped can add up several chapters. Someone who went to two of them is counted in both.
const CHAPTERS = new Map();
export function useChapters(records) { records.forEach((r) => { if (r.kind === "chapter") CHAPTERS.set(r.slug, { ...r }); }); }
export function baseOf(ours, edits) {
  const list = ours.kind === "custom" && edits && edits.m && Array.isArray(edits.m.from) ? edits.m.from.map((s) => CHAPTERS.get(s)).filter(Boolean) : [];
  if (list.length < 2) return ours;
  const r = { ...ours, from: list.map((c) => c.slug), hide: edits.m.hide === true, chapterCount: list.length }, big = list.filter((c) => c.bigName).sort((a, b) => b.bigN - a.bigN)[0];
  for (const k of ["teens", "events", "visits", "schools", "fresh", "clubs", "clubSchools", "latte", "shab", "learning", "summer", "prescon", "shabbat"]) r[k] = list.reduce((a, c) => a + (c[k] || 0), 0);
  r.repeat = list.reduce((a, c) => a + c.repeat * c.teens, 0) / r.teens;
  for (const k of ["months", "active"]) r[k] = Array.from({ length: 12 }, (_, i) => list.reduce((a, c) => a + c[k][i], 0));
  const lists = (k) => list.map((c) => c[k]).filter(Boolean), add = (k) => lists(k).length === list.length ? lists(k).reduce((a, x) => a.map((v, i) => v + x[i])) : null;
  r.schoolKinds = add("schoolKinds"); r.grades = add("grades"); r.food = {};
  for (const f of lists("food")) for (const k in f) r.food[k] = (r.food[k] || 0) + f[k];
  if (big) { r.bigN = big.bigN; r.bigName = big.bigName; }
  if (list.every((c) => c.brand === "jsu")) r.brand = "jsu";
  return r;
}

// The story after edits. Our own record is never changed.
export function applyEdits(plainOurs, edits) {
  const ours = baseOf(plainOurs, edits);
  const e = plain(edits), n = plain(e.n), t = plain(e.t), m = plain(e.m), r = { ...ours, t, p: plain(e.p), c: Array.isArray(e.c) ? e.c : [], h: Array.isArray(e.h) ? e.h : [] };
  for (const k of Object.keys(NUMBERS)) if (own(n, k)) r[k] = k === "repeat" ? n[k] / 100 : n[k];
  if (own(n, "shabbat")) r.shab = Math.min(r.shab || 0, n.shabbat);
  if (t["room.name"]) r.bigName = t["room.name"];
  if (ours.kind === "custom") { if (m.name) r.name = m.name; if (m.brand) r.brand = m.brand; }
  // The months still have to add up to the teens, so spread a new total in the same proportions.
  if (r.teens !== ours.teens && ours.months) {
    const exact = ours.months.map((x) => x * r.teens / ours.teens);
    r.months = exact.map(Math.floor);
    let left = r.teens - r.months.reduce((a, b) => a + b, 0);
    exact.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { r.months[i]++; left--; } });
    const scaled = (x) => Math.round(x * r.teens / ours.teens);
    if (ours.active) r.active = ours.active.map((x, i) => Math.min(r.teens, Math.max(r.months[i], scaled(x))));
    if (ours.map) r.map = Object.fromEntries(Object.entries(ours.map).map(([k, x]) => [k, scaled(x)]).filter((x) => x[1] > 0));
  }
  // Each place's events and moments follow the edited totals too.
  if (ours.map && (r.teens !== ours.teens || r.events !== ours.events || r.visits !== ours.visits)) {
    const follow = (from, k, fit) => Object.fromEntries(Object.keys(r.map).map((s) => [s, fit(Math.round(from[s] * r[k] / ours[k]), s)]));
    r.mapEvents = follow(ours.mapEvents, "events", (x) => Math.min(r.events, Math.max(1, x)));
    r.mapVisits = follow(ours.mapVisits, "visits", (x, s) => Math.max(r.map[s], x));
  }
  return r;
}

// Returns clean edits plus plain-language problems: {text, screen, field, missing}.
// "missing" means unfinished, so the builder can still preview it. Anything else is wrong and is not shown.
export function checkEdits(plainOurs, raw) {
  const from = plainOurs.kind === "custom" && Array.isArray(plain(plain(raw).m).from) ? [...new Set(plain(raw).m.from.map(String))].sort() : [];
  const ours = baseOf(plainOurs, { m: { from } });
  const e = plain(raw), n = {}, t = {}, p = {}, c = [], m = {}, errors = [], custom = ours.kind === "custom";
  const bad = (text, screen, field, missing = false) => errors.push({ text, screen, field, missing });
  const words = (v, label, max, screen, field) => {
    const w = tidy(v);
    if (w.length > max) bad(`${label} is too long. Keep it to ${max} characters.`, screen, field);
    else if (/:\/\/|www\.|@\w/i.test(w)) bad(`${label} can't include links or email addresses.`, screen, field);
    return w;
  };
  const numberScreen = { teens: "cover", visits: "guess", events: "guess", clubs: "types", latte: "types", shabbat: "types", fresh: "new", repeat: "back", bigN: "room" };
  const at = (k) => custom ? "cover" : numberScreen[k];
  for (const [k, v] of Object.entries(plain(e.n))) {
    if (!own(NUMBERS, k)) { bad("There is a number we do not recognize.", "cover", ""); continue; }
    if (!Number.isInteger(v) || v < 0 || v > 2000000) { bad(`${NUMBERS[k]} should be a whole number.`, at(k), `n:${k}`); continue; }
    if (v !== (k === "repeat" ? Math.round(ours.repeat * 100) : ours[k])) n[k] = v;
  }
  for (const [k, v] of Object.entries(plain(e.t))) {
    if (!own(TEXTS, k)) { bad("There is some wording we do not recognize.", "cover", ""); continue; }
    if (k === "end.give") {
      const s = tidy(v), u = donateLink(s);
      if (s && (!u || u.length > TEXTS[k][1])) bad("The Donate link has to be a page on ncsy.org or jsu.org.", "end", "t:end.give"); else if (s) t[k] = u;
      continue;
    }
    const w = words(v, TEXTS[k][0], TEXTS[k][1], custom && k === "room.name" ? "cover" : k.split(".")[0], `t:${k}`);
    if (w) t[k] = w;
  }
  for (const s of (Array.isArray(e.c) ? e.c : []).slice(0, OWN_SCREENS.length + 1)) {
    const x = plain(s);
    if (!OWN_SCREENS.includes(x.id) || c.some((o) => o.id === x.id)) { bad("There is a screen we do not recognize.", "cover", ""); continue; }
    const o = { id: x.id, after: own(SCREENS, String(x.after)) ? x.after : "cover" };
    for (const f of Object.keys(OWN_TEXT)) { const w = words(x[f], OWN_TEXT[f][0], OWN_TEXT[f][1], x.id, `c:${f}`); if (w) o[f] = w; }
    if (!o.h) bad("Your own screen needs a headline.", x.id, "c:h", true);
    c.push(o);
  }
  for (const [k, v] of Object.entries(plain(e.p))) {
    const x = plain(v), known = PHOTO_SCREENS.includes(k) || c.some((o) => o.id === k);
    if (!known) { if (!OWN_SCREENS.includes(k)) bad("There is a photo we do not recognize.", "cover", ""); continue; }
    const pos = Number.isInteger(x.at) && x.at >= 0 && x.at <= 100 ? x.at : 50;
    if (/^[0-9a-f-]{36}$/.test(x.id)) p[k] = { id: x.id, at: pos };
    else if (/^data:image\/jpeg;base64,/.test(x.data)) p[k] = { data: x.data, at: pos }; // not sent yet, only in the builder
    else bad("A photo did not load. Add it again.", k, "photo");
  }
  const h = [...new Set(Array.isArray(e.h) ? e.h.map(String) : [])].sort();
  if (h.some((k) => k === "cover" || !own(SCREENS, k) && !own(PARTS, k))) bad("There is a hidden screen we do not recognize.", "cover", "");
  if (custom) {
    const w = words(plain(e.m).name, "The name", 40, "cover", "m:name");
    if (w) m.name = w; else bad("Give this Wrapped a name.", "cover", "m:name", true);
    if (["jsu", "ncsy"].includes(plain(e.m).brand) && plain(e.m).brand !== ours.brand) m.brand = plain(e.m).brand;
    if (from.some((s) => !CHAPTERS.has(s))) bad("There is a chapter we do not recognize.", "cover", "x:from");
    else if (from.length > 30) bad("Combine up to 30 chapters.", "cover", "x:from");
    else if (from.length) { m.from = from; if (from.length < 2) bad("Pick at least two chapters to combine.", "cover", "x:from", true); if (plain(e.m).hide === true) m.hide = true; }
  }
  if (!errors.some((x) => !x.missing)) {
    const r = applyEdits(plainOurs, { n, t, m });
    if (custom && !own(n, "teens") && !ours.teens) bad("Add how many teens took part.", "cover", "n:teens", true);
    else if (r.teens < 3) bad("Teens should be at least 3.", "cover", "n:teens");
    if (r.visits < r.teens && !(custom && !r.visits)) bad("Moments of connection can't be lower than teens.", at("visits"), "n:visits");
    if (r.fresh > r.teens) bad("New faces can't be higher than teens.", at("fresh"), "n:fresh");
    if (r.bigN > r.teens) bad("Teens at your biggest event can't be higher than all your teens.", at("bigN"), "n:bigN");
    if (r.repeat > 1) bad("Connected more than once can't be over 100%.", at("repeat"), "n:repeat");
    if (own(n, "bigN") && n.bigN > 0 && !r.bigName) bad("Add the name of your biggest event.", at("bigN"), "t:room.name", true);
    if (t["room.name"] && !r.bigN) bad("Add how many teens were at your biggest event.", at("bigN"), "n:bigN", true);
  }
  // Older saved edits have only n and t, so leave out what is empty.
  const edits = { n, t };
  if (h.length) edits.h = h;
  if (Object.keys(p).length) edits.p = p;
  if (c.length) edits.c = c;
  if (Object.keys(m).length) edits.m = m;
  return { edits, errors };
}
