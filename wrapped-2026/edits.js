// Rules for staff edits. The builder (inlined by build-wrapped-2026.js) and edit-service both use this file.
// An edit is {n:{number id: value}, t:{text id: words}} and only holds what differs from our own data.
export const NUMBERS = {
  teens: "Teens", visits: "Moments of connection", events: "Events", clubs: "JSU club meetings", latte: "Latte & Learns",
  shabbat: "Shabbat & Chag experiences", fresh: "New faces", repeat: "Connected more than once (%)", bigN: "Teens at your biggest event"
};
export const TEXTS = {
  "cover.h": ["Opening headline", 80], "cover.p": ["Opening line", 140],
  "guess.h": ["Guess question", 80],
  "types.h": ["Event types headline", 45], "types.clubs": ["Clubs label", 32], "types.latte": ["Latte & Learn label", 32], "types.shabbat": ["Shabbat label", 32],
  "months.h": ["Months headline", 60], "months.p": ["Months line", 160],
  "chapters.h": ["Map headline", 60], "shouts.h": ["Shout-outs headline", 45],
  "new.h": ["New faces headline", 80],
  "back.h": ["Came back headline", 50], "back.p": ["Came back line", 120],
  "room.h": ["Biggest event headline", 50], "room.name": ["Biggest event name", 70],
  "wide.h": ["Bigger sky headline", 70], "wide.p": ["Bigger sky line", 140],
  "end.h": ["Last headline", 50]
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const plain = (o) => o && typeof o === "object" && !Array.isArray(o) ? o : {};

// The story after edits. Our own record is never changed.
export function applyEdits(ours, edits) {
  const n = plain(edits && edits.n), t = plain(edits && edits.t), r = { ...ours, t };
  for (const k of Object.keys(NUMBERS)) if (own(n, k)) r[k] = k === "repeat" ? n[k] / 100 : n[k];
  if (own(n, "shabbat")) r.shab = Math.min(r.shab || 0, n.shabbat);
  if (t["room.name"]) r.bigName = t["room.name"];
  // The months still have to add up to the teens, so spread a new total in the same proportions.
  if (r.teens !== ours.teens && ours.months) {
    const exact = ours.months.map((m) => m * r.teens / ours.teens);
    r.months = exact.map(Math.floor);
    let left = r.teens - r.months.reduce((a, b) => a + b, 0);
    exact.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { r.months[i]++; left--; } });
  }
  return r;
}

// Returns clean edits plus plain-language problems. Anything equal to our own number is dropped.
export function checkEdits(ours, raw) {
  const n = {}, t = {}, errors = [];
  for (const [k, v] of Object.entries(plain(raw && raw.n))) {
    if (!own(NUMBERS, k)) { errors.push("There is a number we do not recognize."); continue; }
    if (!Number.isInteger(v) || v < 0 || v > 2000000) { errors.push(`${NUMBERS[k]} should be a whole number.`); continue; }
    if (v !== (k === "repeat" ? Math.round(ours.repeat * 100) : ours[k])) n[k] = v;
  }
  for (const [k, v] of Object.entries(plain(raw && raw.t))) {
    if (!own(TEXTS, k)) { errors.push("There is some wording we do not recognize."); continue; }
    const words = String(v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, " ").replace(/\s+/g, " ").trim();
    if (!words) continue;
    if (words.length > TEXTS[k][1]) errors.push(`${TEXTS[k][0]} is too long. Keep it to ${TEXTS[k][1]} characters.`);
    else if (/:\/\/|www\.|@\w/i.test(words)) errors.push(`${TEXTS[k][0]} can't include links or email addresses.`);
    else t[k] = words;
  }
  if (!errors.length) {
    const r = applyEdits(ours, { n, t });
    if (r.teens < 3) errors.push("Teens should be at least 3.");
    if (r.visits < r.teens) errors.push("Moments of connection can't be lower than teens.");
    if (r.fresh > r.teens) errors.push("New faces can't be higher than teens.");
    if (r.bigN > r.teens) errors.push("Teens at your biggest event can't be higher than all your teens.");
    if (r.repeat > 1) errors.push("Connected more than once can't be over 100%.");
    if (own(n, "bigN") && n.bigN > 0 && !r.bigName) errors.push("Add the name of your biggest event.");
    if (t["room.name"] && !r.bigN) errors.push("Add how many teens were at your biggest event.");
  }
  return { edits: { n, t }, errors: [...new Set(errors)] };
}
