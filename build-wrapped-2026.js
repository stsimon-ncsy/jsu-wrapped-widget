// Builds wrapped-2026.html (one self-contained page) from wrapped-2026/template.html and data.json.
// Optional artwork: drop bg-gold, bg-blue, bg-dawn or photo-<stat id> (png/jpg/webp) into wrapped-2026/art/.
const fs = require("fs");
const path = require("path");

const DIR = path.join(__dirname, "wrapped-2026");
const ART_DIR = path.join(DIR, "art");
const json = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
const dataUri = (file) => {
  const ext = path.extname(file).slice(1).toLowerCase().replace("jpg", "jpeg");
  return `data:image/${ext};base64,${fs.readFileSync(file).toString("base64")}`;
};

const records = JSON.parse(fs.readFileSync(path.join(DIR, "data.json"), "utf8"));
const map = JSON.parse(fs.readFileSync(path.join(DIR, "map.json"), "utf8"));
const seen = new Set();
const problems = [];

records.forEach((r) => {
  const key = `${r.kind}:${r.slug}`;
  const months = (r.months || []).reduce((sum, n) => sum + n, 0);
  if (!/^[a-z0-9-]+$/.test(r.slug)) problems.push(`${key}: link name has unsupported characters`);
  if (seen.has(key)) problems.push(`${key}: duplicate link name`);
  if (r.fresh > r.teens || r.repeat > 1 || r.visits < r.teens) problems.push(`${key}: totals do not add up`);
  if (months !== r.teens) problems.push(`${key}: months add up to ${months}, not ${r.teens}`);
  if (!Array.isArray(r.active) || r.active.length !== 12 || r.active.some((n, i) => n < r.months[i] || n > r.teens)) problems.push(`${key}: teens active each month do not fit the other totals`);
  if (r.map && (Object.keys(r.map).some((k) => !map[k]) || Object.values(r.map).reduce((sum, n) => sum + n, 0) > r.teens)) problems.push(`${key}: map does not fit the teens`);
  if (r.map && Object.keys(r.map).some((k) => !(r.mapEvents[k] > 0 && r.mapEvents[k] <= r.events && r.mapVisits[k] >= r.map[k] && r.mapVisits[k] <= r.visits))) problems.push(`${key}: events or moments on the map do not fit the totals`);
  if (r.schoolKinds && (r.schoolKinds.length !== 3 || r.schoolKinds.reduce((sum, n) => sum + n, 0) !== r.schools)) problems.push(`${key}: school types do not add up to the schools`);
  if (r.clubKinds && (!r.schoolKinds || r.clubKinds.length !== 3 || r.clubKinds.some((n, i) => n > r.schoolKinds[i]) || r.clubKinds.reduce((sum, n) => sum + n, 0) !== r.clubSchools)) problems.push(`${key}: schools with a JSU club do not fit the schools`);
  if (!Array.isArray(r.grades) || r.grades.length !== 6 || r.grades.reduce((sum, n) => sum + n, 0) > r.teens) problems.push(`${key}: grades do not fit the teens`);
  if (!r.food || Object.values(r.food).some((n) => !(n > 0 && n <= r.events))) problems.push(`${key}: food events do not fit the events`);
  seen.add(key);
});

if (problems.length) {
  throw new Error(`wrapped-2026/data.json\n${problems.join("\n")}`);
}

const art = {};
if (fs.existsSync(ART_DIR)) {
  fs.readdirSync(ART_DIR).filter((f) => /^[\w-]+\.(png|jpe?g|webp)$/i.test(f)).forEach((f) => {
    art[path.parse(f).name] = dataUri(path.join(ART_DIR, f));
  });
}

const logos = {
  ncsy: dataUri(path.join(__dirname, "assets", "ncsy-logo.png")),
  jsu: dataUri(path.join(__dirname, "assets", "jsu-logo.png"))
};
const settings = JSON.parse(fs.readFileSync(path.join(DIR, "settings.json"), "utf8"));
const rules = fs.readFileSync(path.join(DIR, "edits.js"), "utf8").replace(/^export /gm, "");
const html = fs.readFileSync(path.join(DIR, "template.html"), "utf8")
  .replace("/*RULES*/", () => rules)
  .replace("/*EDITS_URL*/", () => json(settings.editsUrl || ""))
  .replace("/*DATA*/", () => json(records))
  .replace("/*MAP*/", () => json(map))
  .replace("/*ART*/", () => json(art))
  .replace("/*LOGOS*/", () => json(logos));

fs.writeFileSync(path.join(__dirname, "wrapped-2026.html"), html);
console.log(`wrapped-2026.html built: ${records.length} records, artwork: ${Object.keys(art).join(", ") || "none yet"}`);
