// Makes wrapped-2026/map.json: outlines of US states and Canadian provinces for the map screen.
// Source: Natural Earth 1:50m admin-1 (public domain). Only needed again if the outlines should change.
//   npm i topojson-server topojson-simplify topojson-client d3-geo
//   node make-map.mjs ne_50m_admin_1_states_provinces.geojson map.json
import fs from "node:fs";
import { topology } from "topojson-server";
import { presimplify, simplify } from "topojson-simplify";
import { feature } from "topojson-client";
import { geoConicEqualArea } from "d3-geo";
const [src, out] = process.argv.slice(2);
const SKIP = ["AK", "HI", "YT", "NT", "NU"];
// A plain equal-area cone centered on the middle of the US and southern Canada. The map is 4000 units wide.
const p = geoConicEqualArea().parallels([30, 52]).rotate([96, 0]).center([0, 39]).scale(5000).translate([2000, 1500]);
const flat = ([x, y]) => p([x, y]);
const shapes = JSON.parse(fs.readFileSync(src, "utf8")).features
  .filter((f) => ["US", "CA"].includes(f.properties.iso_a2) && !SKIP.includes(f.properties.iso_3166_2.slice(3)))
  .map((f) => {
    const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    return { type: "Feature", properties: { id: f.properties.iso_3166_2.slice(3), name: f.properties.name_en || f.properties.name }, geometry: { type: "MultiPolygon", coordinates: polys.map((q) => q.map((r) => r.map(flat))) } };
  });
const t = simplify(presimplify(topology({ s: { type: "FeatureCollection", features: shapes } })), 14);
const area = (r) => Math.abs(r.reduce((a, q, i) => { const n = r[(i + 1) % r.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
const map = {};
for (const f of feature(t, t.objects.s).features.sort((a, b) => a.properties.id < b.properties.id ? -1 : 1)) {
  let polys = f.geometry.coordinates.map((q) => q[0]).filter((r) => r.length > 3).sort((a, b) => area(b) - area(a));
  polys = polys.filter((r, i) => !i || area(r) > 120);
  const box = [1e9, 1e9, -1e9, -1e9];
  const d = polys.map((r) => { let px, py; return r.slice(0, -1).map(([x, y], i) => { x = Math.round(x); y = Math.round(y);
    box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
    const s = i ? `l${x - px} ${y - py}` : `M${x} ${y}`; px = x; py = y; return s; }).join("") + "z"; }).join("");
  map[f.properties.id] = { name: f.properties.name, box, d };
}
fs.writeFileSync(out, JSON.stringify(map));
console.log(Object.keys(map).length, "outlines,", fs.statSync(out).size, "bytes");
