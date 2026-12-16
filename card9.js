/* Card fronts v9 — matched to Brennan's ChatGPT "White Law" card. Every box opens for editing. */
(function () {
// ---------- frame: twisted gold roots + purple crystal veins (600 x 656) ----------
function strand(x0, y0, x1, y1, amp, period, phase) {
  const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len, nx = -uy, ny = ux;
  const n = Math.max(8, Math.round(len / 6)); let d = "";
  for (let i = 0; i <= n; i++) { const t = i / n * len; const o = amp * Math.sin(t / period * 2 * Math.PI + phase) + amp * 0.35 * Math.sin(t / (period * 0.37) + phase * 2);
    d += (i ? " L" : "M") + (x0 + ux * t + nx * o).toFixed(1) + " " + (y0 + uy * t + ny * o).toFixed(1); }
  return d;
}
function rootEdge(x0, y0, x1, y1, seed) {
  let s = "";
  [[0, 7], [Math.PI, 6], [Math.PI / 2, 4]].forEach(([ph, a], k) => {
    const d = strand(x0, y0, x1, y1, a, 70 + k * 23, ph + seed);
    s += '<path d="' + d + '" fill="none" stroke="#2a1402" stroke-width="' + (11 - k * 2) + '" stroke-linecap="round"/>' +
         '<path d="' + d + '" fill="none" stroke="url(#gg)" stroke-width="' + (7 - k * 1.5) + '" stroke-linecap="round"/>' +
         '<path d="' + d + '" fill="none" stroke="#fff3c4" stroke-opacity=".55" stroke-width="1.2" stroke-linecap="round" transform="translate(-.8 -.8)"/>';
  });
  return s;
}
function vein(d) { return '<path d="' + d + '" fill="none" stroke="#14021f" stroke-width="9" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="url(#pp)" stroke-width="4.5" stroke-linecap="round" filter="url(#glow)"/>'; }
function crystals(cx, cy, rot, sc) {
  const shard = (a, h, w) => '<polygon points="0,0 ' + (-w) + ',' + (-h * 0.55) + ' 0,' + (-h) + ' ' + w + ',' + (-h * 0.55) + '" transform="rotate(' + a + ')" fill="url(#pc)" stroke="#f4d8ff" stroke-width=".8"/>';
  return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ') scale(' + sc + ')" filter="url(#glow)">' + shard(-35, 26, 5) + shard(-8, 36, 6) + shard(20, 30, 5.5) + shard(48, 20, 4) + '</g>';
}
function knot(cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#gg)" stroke="#2a1402" stroke-width="3"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.45) + '" fill="#7a2cc0" stroke="#f6d67a" stroke-width="1.5" filter="url(#glow)"/>'; }
function curl(d) { return '<path d="' + d + '" fill="none" stroke="#2a1402" stroke-width="8" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="url(#gg)" stroke-width="4.5" stroke-linecap="round"/>'; }
const W = 600, H = 656;
const FRAME9 = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 656">' +
  '<defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".2" stop-color="#d9a13a"/><stop offset=".4" stop-color="#8a5610"/><stop offset=".55" stop-color="#f6d67a"/><stop offset=".78" stop-color="#a86c1a"/><stop offset="1" stop-color="#fbe6a0"/></linearGradient>' +
  '<linearGradient id="pp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0c8ff"/><stop offset=".4" stop-color="#b050ff"/><stop offset=".7" stop-color="#6a18b0"/><stop offset="1" stop-color="#e0a8ff"/></linearGradient>' +
  '<linearGradient id="pc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe8ff"/><stop offset=".5" stop-color="#b65cff"/><stop offset="1" stop-color="#4a0c86"/></linearGradient>' +
  '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
  '<rect x="3" y="3" width="594" height="650" rx="20" fill="none" stroke="#120802" stroke-width="6"/>' +
  '<rect x="20" y="20" width="560" height="616" rx="12" fill="none" stroke="#3a1060" stroke-width="5"/>' +
  '<rect x="23" y="23" width="554" height="610" rx="11" fill="none" stroke="#c99a3c" stroke-opacity=".8" stroke-width="1.5"/>' +
  vein("M10 120 C26 170 4 220 18 280 C30 330 6 380 16 440 C24 490 8 540 14 600") +
  vein("M590 110 C574 160 596 220 582 280 C570 330 594 390 584 450 C576 500 592 550 586 610") +
  vein("M120 646 C180 634 240 652 300 640 C360 630 420 650 480 642") +
  vein("M140 10 C200 22 260 4 320 14 C380 24 430 6 470 12") +
  rootEdge(12, 40, 12, 616, 0) + rootEdge(588, 40, 588, 616, 1.3) + rootEdge(40, 12, 560, 12, 2.1) + rootEdge(40, 644, 560, 644, .7) +
  curl("M8 60 C10 30 30 10 62 8 C82 7 96 18 92 32 C88 44 72 42 70 32") + curl("M30 14 C40 40 30 58 14 70") +
  curl("M592 60 C590 30 570 10 538 8 C518 7 504 18 508 32 C512 44 528 42 530 32") + curl("M570 14 C560 40 570 58 586 70") +
  curl("M8 596 C10 626 30 646 62 648 C82 649 96 638 92 624 C88 612 72 614 70 624") + curl("M30 642 C40 616 30 598 14 586") +
  curl("M592 596 C590 626 570 646 538 648 C518 649 504 638 508 624 C512 612 528 614 530 624") + curl("M570 642 C560 616 570 598 586 586") +
  curl("M10 300 C30 290 40 300 34 312 C28 322 18 316 22 306") + curl("M590 360 C570 350 560 360 566 372 C572 382 582 376 578 366") +
  crystals(18, 205, 90, 0.9) + crystals(582, 250, -90, 0.9) + crystals(16, 520, 80, 1) + crystals(584, 470, -80, 1) +
  crystals(300, 650, 0, 0.8) + crystals(240, 8, 180, 0.6) + crystals(420, 650, 10, 0.7) +
  knot(14, 14, 10) + knot(586, 14, 10) + knot(14, 642, 10) + knot(586, 642, 10) + knot(12, 330, 7) + knot(588, 330, 7) +
  '</svg>');

// ---------- small icons ----------
const GOLD = '<defs><linearGradient id="IG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".55" stop-color="#e0a83a"/><stop offset="1" stop-color="#9a6214"/></linearGradient></defs>';
const ic = (body, vb) => '<svg viewBox="' + (vb || "0 0 24 24") + '" aria-hidden="true">' + GOLD + body + '</svg>';
const ICONS = {
  strength: ic('<path d="M4 17c0-4 2-7 5-9l2-4c1-1.5 3-1 3 .5l-1 3c2-.5 4 0 5 2 2 3 1 7-3 8-4 1-8 1-11-.5z" fill="url(#IG)" stroke="#3a2004" stroke-width=".8"/><path d="M9 13c2 1 4 1 6-1" fill="none" stroke="#5a3406" stroke-width="1"/>'),
  agility: ic('<path d="M13 2 4 14h6l-2 8 10-13h-6l3-7z" fill="url(#IG)" stroke="#3a2004" stroke-width=".8"/>'),
  temperament: ic('<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 7-10 13z" fill="url(#IG)" stroke="#3a2004" stroke-width=".8"/>'),
  diversity: ic('<path d="M7 2c0 6 10 6 10 10S7 16 7 22M17 2c0 6-10 6-10 10s10 4 10 10" fill="none" stroke="url(#IG)" stroke-width="2.2"/><path d="M8 5h8M9 9h6M9 15h6M8 19h8" stroke="#f6d67a" stroke-width="1.3"/>'),
  potential: ic('<path d="m12 2 3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21l1.5-7L2 9.3l7-.8z" fill="url(#IG)" stroke="#3a2004" stroke-width=".8"/>'),
  paw: ic('<ellipse cx="12" cy="16" rx="5" ry="4.2" fill="url(#IG)"/><ellipse cx="6" cy="10" rx="2.1" ry="2.7" fill="url(#IG)"/><ellipse cx="10" cy="6.5" rx="2.1" ry="2.7" fill="url(#IG)"/><ellipse cx="14" cy="6.5" rx="2.1" ry="2.7" fill="url(#IG)"/><ellipse cx="18" cy="10" rx="2.1" ry="2.7" fill="url(#IG)"/>'),
  bulb: ic('<path d="M12 2a7 7 0 0 0-4 12.7V18h8v-3.3A7 7 0 0 0 12 2z" fill="url(#IG)" stroke="#3a2004" stroke-width=".8"/><path d="M9 20h6M10 22h4" stroke="#e0a83a" stroke-width="1.6"/><path d="M12 0v1M3 3l1 1M21 3l-1 1" stroke="#f6d67a"/>'),
};
const CROWN = '<svg viewBox="0 0 60 36" aria-hidden="true">' + GOLD + '<path d="M4 30 2 8l14 12L30 2l14 18L58 8l-2 22z" fill="url(#IG)" stroke="#3a2004" stroke-width="1.6"/><rect x="4" y="29" width="52" height="5" rx="1.5" fill="url(#IG)" stroke="#3a2004"/><circle cx="30" cy="20" r="3.2" fill="#b050ff" stroke="#fff"/><circle cx="16" cy="23" r="2.3" fill="#d03050"/><circle cx="44" cy="23" r="2.3" fill="#d03050"/><circle cx="2" cy="8" r="2.4" fill="url(#IG)"/><circle cx="30" cy="2.5" r="2.4" fill="url(#IG)"/><circle cx="58" cy="8" r="2.4" fill="url(#IG)"/></svg>';
const SILHOUETTE = '<svg viewBox="0 0 64 64" aria-hidden="true">' + GOLD + '<g fill="url(#IG)" stroke="#3a2004" stroke-width="1.1"><ellipse cx="38.5" cy="13" rx="3.4" ry="11" transform="rotate(-14 38.5 13)"/><ellipse cx="46" cy="14" rx="3.1" ry="10" transform="rotate(12 46 14)"/><circle cx="11" cy="44" r="4.5"/><ellipse cx="28" cy="44" rx="17" ry="14"/><ellipse cx="43" cy="29" rx="9.5" ry="8"/><ellipse cx="37" cy="57" rx="9" ry="3.2"/></g><circle cx="46" cy="27" r="1.3" fill="#3a2004"/></svg>';
const HELIX = (function () { let s = '<svg viewBox="0 0 40 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="hx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4d0ff"/><stop offset="1" stop-color="#9b40f0"/></linearGradient></defs>';
  let a = "", b = ""; for (let y = 0; y <= 120; y += 3) { const x1 = 20 + 13 * Math.sin(y / 12), x2 = 20 - 13 * Math.sin(y / 12); a += (y ? "L" : "M") + x1.toFixed(1) + " " + y; b += (y ? "L" : "M") + x2.toFixed(1) + " " + y; if (y % 9 === 0) s += '<line x1="' + x1.toFixed(1) + '" y1="' + y + '" x2="' + x2.toFixed(1) + '" y2="' + y + '" stroke="#e8b8ff" stroke-opacity=".7" stroke-width="1.4"/>'; }
  return s + '<path d="' + a + '" fill="none" stroke="url(#hx)" stroke-width="3"/><path d="' + b + '" fill="none" stroke="#f6d67a" stroke-width="2.4"/></svg>'; })();
const BANNER = '<svg class="b9banner" viewBox="0 0 320 90" preserveAspectRatio="none" aria-hidden="true">' + GOLD.replace('id="IG"', 'id="BG"') +
  '<path d="M14 45 L34 14 H286 L306 45 L286 76 H34 Z" fill="#160a0c" fill-opacity=".9" stroke="#2a1402" stroke-width="9"/>' +
  '<path d="M14 45 L34 14 H286 L306 45 L286 76 H34 Z" fill="none" stroke="url(#BG)" stroke-width="5"/>' +
  '<path d="M26 45 L40 22 H280 L294 45 L280 68 H40 Z" fill="none" stroke="#f6d67a" stroke-opacity=".6" stroke-width="1.2"/>' +
  '<path d="M14 45 C6 38 2 30 6 22 M14 45 C6 52 2 60 6 68 M306 45 C314 38 318 30 314 22 M306 45 C314 52 318 60 314 68 M34 14 C28 6 18 6 14 10 M286 14 C292 6 302 6 306 10 M34 76 C28 84 18 84 14 80 M286 76 C292 84 302 84 306 80" fill="none" stroke="url(#BG)" stroke-width="3.2" stroke-linecap="round"/>' +
  '<circle cx="6" cy="22" r="2.6" fill="#b050ff"/><circle cx="314" cy="22" r="2.6" fill="#b050ff"/><circle cx="6" cy="68" r="2.6" fill="#b050ff"/><circle cx="314" cy="68" r="2.6" fill="#b050ff"/></svg>';
const SHIELD = '<svg class="b9shbg" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">' + GOLD.replace('id="IG"', 'id="SG"') +
  '<defs><linearGradient id="SP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0a46"/><stop offset="1" stop-color="#0e0418"/></linearGradient></defs>' +
  '<path d="M6 6 H94 V150 L50 194 L6 150 Z" fill="url(#SP)" fill-opacity=".93" stroke="#2a1402" stroke-width="7"/>' +
  '<path d="M6 6 H94 V150 L50 194 L6 150 Z" fill="none" stroke="url(#SG)" stroke-width="4"/>' +
  '<path d="M13 13 H87 V146 L50 183 L13 146 Z" fill="none" stroke="#b050ff" stroke-opacity=".75" stroke-width="1.5"/>' +
  '<path d="M6 92 H94" stroke="url(#SG)" stroke-width="2"/></svg>';

// ---------- data helpers ----------
const STATS = [["strength", "Strength"], ["agility", "Agility"], ["temperament", "Temperament"], ["diversity", "Genetic Diversity"], ["potential", "Breeding Potential"]];
const GENE_NAMES = { A: "Agouti", B: "Black", C: "Color", D: "Dilute", E: "Extension" };
const EXAMPLE = { strength: 95, agility: 88, temperament: 96, diversity: 94, potential: 95,
  traits: ["Majestic Presence", "Gentle Giant", "Strong Genetics", "True to His Line"],
  about: "White Law carries a calm confidence and commands attention with quiet pride. Known for his excellent structure and strong genetics, he is a true testament to the Continental Giant breed.",
  fun: "White Law's size and presence make him a standout in any breeding program." };
function cardData(r) { if (!r.card) r.card = {}; return r.card; }
function shown(v) { return (v === undefined || v === null || v === "") ? "" : String(v); }
window.b9CardData = cardData;
window.b9ArbaInfo = arbaInfo;

// ---------- ARBA standard lookup (real published facts only; see arba.js for sources) ----------
const ARBA_ALIAS = { "standard rex": "rex", "sable": "american sable", "hotot": "blanc de hotot", "continental": "continental giant", "conti": "continental giant" };
function normBreed(b) { return String(b || "").toLowerCase().replace(/[\u2019\u2018`]/g, "'").replace(/\s+/g, " ").trim(); }
function arbaBreed(name) {
  const n = normBreed(name); if (!n || typeof ARBA_BREEDS === "undefined") return null;
  for (const k of Object.keys(ARBA_BREEDS)) if (normBreed(k) === n) return { key: k, d: ARBA_BREEDS[k] };
  const a = ARBA_ALIAS[n];
  if (a) for (const k of Object.keys(ARBA_BREEDS)) if (normBreed(k) === normBreed(a)) return { key: k, d: ARBA_BREEDS[k] };
  return null;
}
function ageMonths(b) {
  if (!b) return null; const d = new Date(b + "T00:00:00"); if (isNaN(d)) return null;
  let m = (TODAY.getFullYear() - d.getFullYear()) * 12 + (TODAY.getMonth() - d.getMonth()); if (TODAY.getDate() < d.getDate()) m--;
  return m < 0 ? null : m;
}
function lbNum(t) {
  let v = 0; String(t).trim().split(/\s+/).forEach(p => { if (p.includes("/")) { const q = p.split("/").map(Number); v += q[0] / q[1]; } else v += Number(p); }); return v;
}
function fmtLb(x) { const w = Math.floor(x + 1e-9), f = x - w; const fr = Math.abs(f - .25) < .01 ? "1/4" : Math.abs(f - .5) < .01 ? "1/2" : Math.abs(f - .75) < .01 ? "3/4" : ""; return (w || !fr ? w : "") + (fr ? (w ? " " : "") + fr : ""); }
function parseStd(t) {
  t = String(t).replace(/[\u2013-]/g, "-").replace(/\s+/g, " ").trim(); let m;
  if ((m = t.match(/^Over (.+)$/i))) return { kind: "over", lo: lbNum(m[1]) };
  if ((m = t.match(/^Under (.+)$/i))) return { kind: "under", hi: lbNum(m[1]) };
  if ((m = t.match(/^(.+?)\s*-\s*(.+)$/))) return { kind: "range", lo: lbNum(m[1]), hi: lbNum(m[2]) };
  return null;
}
function stdText(t) { const p = parseStd(t); if (!p) return t + " lb";
  if (p.kind === "over") return "over " + fmtLb(p.lo) + " lb"; if (p.kind === "under") return "under " + fmtLb(p.hi) + " lb"; return fmtLb(p.lo) + "\u2013" + fmtLb(p.hi) + " lb"; }
function arbaInfo(r) {
  const breed = String(r.breed || "").trim();
  const out = { breed, found: null, lines: [], compare: "", colorNote: "" };
  if (!breed) { out.lines.push("No breed entered yet."); return out; }
  const hit = arbaBreed(breed);
  if (!hit) {
    if (/continental/i.test(breed)) out.lines.push("Continental Giant is not on the ARBA recognized breeds list (updated Dec 12, 2024), so there is no ARBA standard for it. ARBA standard: not loaded.");
    else out.lines.push("\u201c" + breed + "\u201d was not found on the ARBA recognized breeds list (updated Dec 12, 2024). ARBA standard: not loaded yet.");
    out.compare = "No ARBA weight standard is loaded for this breed.";
    return out;
  }
  const d = hit.d; out.found = hit.key; out.d = d;
  out.lines.push("ARBA recognized breed. Show classes: " + d.cls + " Class (" + (d.cls === 6 ? "senior, intermediate, junior" : "senior, junior") + "; buck or doe).");
  const vs = d.vars || [];
  out.lines.push(vs.length === 1 && vs[0] === "Standard" ? "Showroom variety: Standard." : "Recognized showroom varieties: " + vs.join(", ") + ".");
  if (d.max) out.lines.push("ARBA poster maximum weight: " + (d.max === "none" ? "none" : d.max + " lb") + ".");
  const sex = r.sex === "Buck" ? "buck" : r.sex === "Doe" ? "doe" : null;
  const sr = d.sr || null;
  if (sr) out.lines.push("Senior weight: " + (sex ? stdText(sr[sex][0]) + " (" + sex + ")" : "buck " + stdText(sr.buck[0]) + ", doe " + stdText(sr.doe[0])) + ". Senior = over " + sr.buck[1] + " months.");
  else out.lines.push("Senior weight: not loaded yet.");
  const w = r.weight ? Number(r.weight) : null;
  const months = ageMonths(r.birth);
  const wl = w ? (Math.round(w * 10) / 10) + " lb" : "";
  if (!w) out.compare = "No weight entered yet.";
  else if (!sex) out.compare = "Enter the sex to compare " + wl + " with the senior buck or doe weight.";
  else if (!sr) out.compare = "Senior weight for this breed is not loaded yet.";
  else if (months === null) out.compare = "Enter the birth date to know if " + wl + " is a senior weight.";
  else {
    const seniorAt = sr[sex][1];
    if (months < seniorAt) out.compare = wl + " at " + ageStr(r.birth) + ": still growing. Compared with the senior weight only once the rabbit is a senior (over " + seniorAt + " months). Senior " + sex + ": " + stdText(sr[sex][0]) + ".";
    else {
      const p = parseStd(sr[sex][0]); const who = "senior " + sex;
      if (p.kind === "range") out.compare = w < p.lo ? wl + " is under the " + who + " range of " + stdText(sr[sex][0]) + "." : w > p.hi ? wl + " is over the " + who + " range of " + stdText(sr[sex][0]) + "." : wl + " is inside the " + who + " range of " + stdText(sr[sex][0]) + ".";
      else if (p.kind === "over") out.compare = w > p.lo ? wl + " is over the " + who + " minimum of " + fmtLb(p.lo) + " lb." : wl + " is not over the " + who + " minimum of " + fmtLb(p.lo) + " lb.";
      else if (p.kind === "under") out.compare = w < p.hi ? wl + " is under the " + who + " limit of " + fmtLb(p.hi) + " lb." : wl + " is not under the " + who + " limit of " + fmtLb(p.hi) + " lb.";
    }
  }
  const col = String(r.color || "").replace(/ \(.*\)/, "").trim();
  if (col && vs.length && !(vs.length === 1 && vs[0] === "Standard") && !vs.some(v => /pattern/i.test(v))) {
    const hitC = vs.some(v => v.toLowerCase() === col.toLowerCase());
    out.colorNote = hitC ? col + " is a recognized " + hit.key + " variety." : col + " is not listed as a " + hit.key + " showroom variety (" + vs.join(", ") + ").";
  }
  return out;
}
function infoRows(r, ab) {
  const row = (k, v) => '<div class="b9i"><span>' + k + '</span><b>' + v + '</b></div>';
  const nr = '<s>\u2014</s>';
  const arbaLine = ab.found ? ab.d.cls + " Class" : (ab.breed ? "Not loaded" : "\u2014");
  let std = "";
  if (ab.found && ab.d.sr) { const sex = r.sex === "Buck" ? "buck" : r.sex === "Doe" ? "doe" : null; std = sex ? "Sr " + sex + " " + stdText(ab.d.sr[sex][0]) : "Sr buck " + stdText(ab.d.sr.buck[0]); }
  return '<div class="b9h">Rabbit Info</div>' +
    row("Age", r.birth ? esc(ageStr(r.birth)) : nr) +
    row("Weight", r.weight ? esc(weightStr(r.weight)) : nr) +
    row("Sex", r.sex ? esc(r.sex) : nr) +
    row("Ear no.", r.ear ? esc(r.ear) : nr) +
    '<div class="b9i b9arba"><span>ARBA</span><b>' + esc(arbaLine) + '</b></div>' +
    (std ? '<div class="b9std">' + esc(std) + '</div>' : (!ab.found && ab.breed ? '<div class="b9std">standard not loaded</div>' : "")) +
    (r.sample ? '<div class="b9samp">sample</div>' : "");
}
function arbaSheetHTML(r) {
  const ab = arbaInfo(r);
  return '<div class="panel" style="margin-top:10px"><div class="pt"><span>ARBA standard \u2014 ' + esc(ab.breed || "no breed") + '</span></div>' +
    ab.lines.map(l => '<div class="b9aline">' + esc(l) + '</div>').join("") +
    '<div class="b9aline b9cmp"><b>Weight check:</b> ' + esc(ab.compare || "\u2014") + '</div>' +
    (ab.colorNote ? '<div class="b9aline"><b>Color:</b> ' + esc(ab.colorNote) + '</div>' : "") +
    '<div class="b9aline"><b>Size group (small / medium / large):</b> not loaded yet. ARBA lists each breed as 4 Class or 6 Class; the small / medium / large grouping will be added from the guidelines.</div>' +
    (ab.found ? '<div class="b9src">Sources: ' + esc(ARBA_SOURCES.list) + '; ' + esc(ARBA_SOURCES.fair) + (ab.d.max ? '; ' + esc(ARBA_SOURCES.poster) : "") + '.</div>' : '<div class="b9src">Source: ' + esc(ARBA_SOURCES.list) + '.</div>') +
    '</div>';
}

// ---------- the front ----------
window.cardFront = cardFront = function (r, mini) {
  const c = r.card || {};
  const rar = rarityOf(r);
  const theme = coatThemeOf(r);
  const pending = r.colorStatus === "predicted";
  const colorName = String(r.color || "").replace(/ \(.*\)/, "") || "Not recorded";
  const sire = r.sire ? byId(r.sire) : null, dam = r.dam ? byId(r.dam) : null;
  const sireName = r.sireName || (sire ? sire.name : ""), damName = r.damName || (dam ? dam.name : "");
  const nm = String(r.name || "Unnamed");
  const nfs = Math.min(8.6, 50 / Math.max(5, nm.length * 0.78)).toFixed(2);
  const geneRows = LOCUS_KEYS.map(L => { const p = r.genes ? normPair(L, r.genes[L]) : null;
    return '<div class="b9g"><b>' + L + ':</b><span>' + GENE_NAMES[L] + '</span><em>' + (p ? esc(pairStr(p)) : "?") + '</em></div>'; }).join("");
  const anyGene = genesKnown(r) || (r.genes && LOCUS_KEYS.some(L => normPair(L, r.genes[L])));
  const ab = arbaInfo(r);
  const traits = (c.traits || []).filter(t => t && String(t).trim());
  const age = r.birth ? ageStr(r.birth) : "", wt = r.weight ? weightStr(r.weight) : "";
  const aboutTxt = shown(c.about) ? esc(c.about) : '<span class="b9nr">Not recorded yet — tap to write about ' + esc(nm) + '.</span>' +
    ((age || wt || r.ear) ? '<span class="b9rec">Records: ' + [age, wt, r.ear ? "ear " + esc(r.ear) : ""].filter(Boolean).join(" · ") + '</span>' : "");
  const funTxt = shown(c.fun) ? esc(c.fun) : '<span class="b9nr">Not recorded — tap to add one.</span>';
  const sampleNums = c.sampleFields || r.sample;
  return '<div class="face front b9' + (mini ? " mini-front" : "") + (r.photo ? " hasphoto" : " noimg") + ' coat-' + theme + ' rar-' + String(rar.tier).toLowerCase() + '">' +
    '<div class="scene" style="background-image:url(&quot;' + fancyScene(theme) + '&quot;)"></div>' +
    '<div class="b9sun"></div>' +
    '<div class="b9photo' + (r.photo && r.id === "law" ? " b9law" : "") + '" data-b9="photo" role="button" aria-label="Photo"><img src="' + photoSrc(r) + '" alt="' + esc(nm) + '"></div>' +
    '<div class="b9vign"></div>' +
    '<img class="b9frame" src="' + FRAME9 + '" alt="" aria-hidden="true">' +
    '<div class="b9shield" data-b9="rarity" role="button" aria-label="Rarity">' + SHIELD + '<span class="b9crown">' + CROWN + '</span>' +
      '<div class="b9tier" style="font-size:' + Math.min(2.9, 13.5 / (String(rar.tier).length * 0.82)).toFixed(2) + 'cqw">' + esc(String(rar.tier).toUpperCase()) + '</div><div class="b9rw">RABBIT</div>' +
      '<div class="b9stars">' + "★".repeat(rar.stars) + '<s>' + "★".repeat(5 - rar.stars) + '</s></div><div class="b9sil">' + SILHOUETTE + '</div></div>' +
    '<div class="b9color" data-b9="color" role="button" aria-label="Color"><span class="b9dot sw-' + theme + '"></span><div><span>Color</span><b>' + esc(colorName) + (pending ? " (pred.)" : "") + '</b></div></div>' +
    '<div class="b9plaque" data-b9="breed" role="button" aria-label="Breed"><i>◆</i>' + esc(r.breed || "Breed not recorded") + '<i>◆</i></div>' +
    '<div class="b9helix">' + HELIX + '</div>' +
    '<div class="b9panel b9genes" data-b9="genes" role="button" aria-label="Genetic profile"><div class="b9h">Genetic<br>Profile</div>' + geneRows +
      (anyGene ? "" : '<div class="b9foot">genes unknown</div>') + '</div>' +
    '<div class="b9parents" data-b9="parents" role="button" aria-label="Parents"><span>Parents</span><b>' + esc(sireName || "—") + ' × ' + esc(damName || "—") + '</b></div>' +
    '<div class="b9panel b9info" data-b9="info" role="button" aria-label="Rabbit info and ARBA standard">' + infoRows(r, ab) + '</div>' +
    '<div class="b9panel b9traits" data-b9="traits" role="button" aria-label="Special traits"><div class="b9h">Special Traits</div>' +
      (traits.length ? traits.slice(0, 4).map(t => '<div class="b9t"><i>' + ICONS.paw + '</i>' + esc(t) + '</div>').join("") : '<div class="b9t b9nr"><i>' + ICONS.paw + '</i>Not recorded</div>') + '</div>' +
    '<div class="b9name" data-b9="name" role="button" aria-label="Name">' + BANNER + '<span class="b9ncrown">' + CROWN + '</span>' +
      '<div class="b9nm" style="font-size:' + nfs + 'cqw">' + esc(nm) + '</div>' +
      '<div class="b9sub"><i></i>' + esc((r.breed || "Breed ?").toUpperCase()) + (r.sex ? " • " + esc(r.sex.toUpperCase()) : "") + '<i></i></div></div>' +
    '<div class="b9panel b9about" data-b9="about" role="button" aria-label="About"><div class="b9h">About <i>-</i></div><div class="b9txt">' + aboutTxt + '</div></div>' +
    '<div class="b9panel b9fun" data-b9="fun" role="button" aria-label="Fun fact"><div class="b9h"><i>' + ICONS.bulb + '</i>Fun Fact</div><div class="b9txt">' + funTxt + '</div><span class="b9bigpaw">' + ICONS.paw + '</span></div>' +
    '<div class="b9tags">' + (r.sample ? '<span class="sampletag">SAMPLE</span>' : "") + (r.status === "sold" ? '<span class="soldribbon">SOLD</span>' : "") + '</div>' +
    (mini ? "" : '<button class="b9flip" data-b9="flip" aria-label="Flip card">↻ Flip</button><button class="b9pic" data-b9="photo" aria-label="Change photo">📷 Photo</button>') +
  '</div>';
};

// ---------- edit sheets ----------
function sheet(title, body, onSave, extraBtns) {
  closeSheet();
  const d = document.createElement("div"); d.className = "b9sheetwrap"; d.id = "b9sheet";
  d.innerHTML = '<div class="b9sheet" role="dialog" aria-label="' + esc(title) + '"><div class="b9sh-h"><b>' + esc(title) + '</b><button class="b9x" data-x="1" aria-label="Close">✕</button></div>' +
    '<div class="b9sh-b">' + body + '</div><div class="b9sh-f">' + (extraBtns || "") + (onSave ? '<button class="btn" id="b9save">Save</button>' : "") + '<button class="btn alt" data-x="1">' + (onSave ? "Cancel" : "Close") + '</button></div></div>';
  document.body.appendChild(d);
  d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-x]")) closeSheet(); const nav = e.target.closest("[data-nav]"); if (nav) { closeSheet(); const [v, id] = nav.dataset.nav.split(":"); if (v === "flip") { const cd = document.querySelector("main .card"); if (cd) cd.classList.add("flipped"); } else go(v, id); } });
  if (onSave) d.querySelector("#b9save").onclick = () => { onSave(d); save(); closeSheet(); toast("Saved to " + (byId(route.id) || {}).name + "'s card"); renderCard(); };
  const first = d.querySelector("input,textarea,select"); if (first && !("ontouchstart" in window)) first.focus();
}
function closeSheet() { const o = document.getElementById("b9sheet"); if (o) o.remove(); }
const $ = (d, id) => d.querySelector("#" + id);
const val = (d, id) => $(d, id).value.trim();
function sampleBox(r, c) { return '<label class="b9chk"><input type="checkbox" id="b9samp" ' + ((c.sampleFields || r.sample) ? "checked" : "") + '> Mark these entries as sample (not real data)</label>'; }

function openSheet(kind, r) {
  const c = cardData(r);
  const isLaw = r.id === "law";
  if (kind === "info" || kind === "stats") {
    sheet("Rabbit info — " + r.name,
      '<label class="f">Birth date</label><input class="t" type="date" id="b9birth" value="' + esc(r.birth || "") + '">' +
      '<div class="kv"><span>Age now</span><span>' + esc(ageStr(r.birth)) + '</span></div>' +
      '<label class="f">Weight (lb)</label><input class="t" type="number" step="0.1" min="0" inputmode="decimal" id="b9wt" value="' + esc(r.weight || "") + '" placeholder="not recorded">' +
      '<label class="f">Sex</label><select class="t" id="b9sx2"><option value="" ' + (!r.sex ? "selected" : "") + '>—</option><option ' + (r.sex === "Buck" ? "selected" : "") + '>Buck</option><option ' + (r.sex === "Doe" ? "selected" : "") + '>Doe</option></select>' +
      '<label class="f">Ear no.</label><input class="t" id="b9ear" value="' + esc(r.ear || "") + '" placeholder="not recorded">' +
      '<label class="f">Health notes</label><textarea class="t" id="b9health" rows="2">' + esc(r.health || "") + '</textarea>' +
      arbaSheetHTML(r),
      (d) => { r.birth = val(d, "b9birth"); const w = val(d, "b9wt"); r.weight = w === "" ? null : Number(w); r.sex = val(d, "b9sx2"); r.ear = val(d, "b9ear"); r.health = val(d, "b9health"); },
      '<button class="btn alt" data-nav="flip">Full details (back)</button>');
    return;
  }
  if (kind === "genes") {
    const ph = genesKnown(r) ? phenotypeOf(r.genes) : null;
    const car = typeof carriersOf === "function" ? carriersOf(r.genes) : [];
    sheet("Genetic profile (DNA) — " + r.name,
      '<div class="info">Each rabbit has 2 copies of every color gene, one from each parent. Pick both copies for each gene, or leave “?” if you don\'t know.</div>' +
      '<div class="b9gl">' + LOCUS_KEYS.map(L => '<div><b>' + L + ' — ' + GENE_NAMES[L] + ':</b> ' + esc(LOCI[L].alleles.map(a => a + " = " + LOCI[L].labels[a]).join(", ")) + '</div>').join("") + '</div>' +
      geneSelects(r.genes, "b9g") +
      (ph ? '<div class="note">These genes make: <b>' + esc(ph.name) + '</b></div>' : '<div class="note">Some genes are unknown, so the app can\'t work out the color from genes yet.</div>') +
      (car && car.length ? '<div class="info">Hidden (carried): ' + esc(car.join(", ")) + '</div>' : ""),
      (d) => { r.genes = readGenes("b9g"); r.genesSource = LOCUS_KEYS.some(L => normPair(L, r.genes[L])) ? "entered" : "unknown"; },
      '<button class="btn alt" data-nav="colorpath:' + r.id + '">🧭 Color path</button><button class="btn alt" data-nav="chart">📊 Pairing chart</button>');
    return;
  }
  if (kind === "color") {
    sheet("Color — " + r.name,
      '<label class="f">Coat color</label><select class="t" id="b9col">' + colorOptions(r.color) + '</select>' +
      '<div class="info">The color path shows which pairings can get you to a color you want from this rabbit.</div>',
      (d) => { r.color = val(d, "b9col").replace(/ \(.*\)/, ""); if (r.colorStatus === "predicted") r.colorStatus = "confirmed"; },
      '<button class="btn alt" data-nav="colorpath:' + r.id + '">🧭 Open color path</button><button class="btn alt" data-nav="chart">📊 Pairing chart</button>');
    return;
  }
  if (kind === "breed") {
    sheet("Breed — " + r.name, '<label class="f">Breed</label><input class="t" id="b9br" list="b9breeds" value="' + esc(r.breed || "") + '"><datalist id="b9breeds"><option>Flemish Giant</option><option>Continental Giant</option><option>New Zealand</option><option>Californian</option></datalist>',
      (d) => { r.breed = val(d, "b9br"); });
    return;
  }
  if (kind === "name") {
    sheet("Name banner — " + r.name,
      '<label class="f">Name</label><input class="t" id="b9nm" value="' + esc(r.name || "") + '">' +
      '<label class="f">Breed</label><input class="t" id="b9br2" value="' + esc(r.breed || "") + '">' +
      '<label class="f">Sex</label><select class="t" id="b9sx"><option ' + (r.sex === "Buck" ? "selected" : "") + '>Buck</option><option ' + (r.sex === "Doe" ? "selected" : "") + '>Doe</option></select>',
      (d) => { const n = val(d, "b9nm"); if (n) r.name = n; r.breed = val(d, "b9br2"); r.sex = val(d, "b9sx"); });
    return;
  }
  if (kind === "parents") {
    sheet("Parents — " + r.name,
      '<label class="f">Sire (dad) in your deck</label><select class="t" id="b9si">' + rabbitOptions(r.sire, "Buck", r.id) + '</select>' +
      '<label class="f">…or sire name (not in deck)</label><input class="t" id="b9sin" value="' + esc(r.sireName || "") + '" placeholder="optional">' +
      '<label class="f">Dam (mom) in your deck</label><select class="t" id="b9da">' + rabbitOptions(r.dam, "Doe", r.id) + '</select>' +
      '<label class="f">…or dam name (not in deck)</label><input class="t" id="b9dan" value="' + esc(r.damName || "") + '" placeholder="optional">',
      (d) => { r.sire = val(d, "b9si") || null; r.dam = val(d, "b9da") || null; r.sireName = r.sire ? "" : val(d, "b9sin"); r.damName = r.dam ? "" : val(d, "b9dan"); },
      '<button class="btn alt" data-nav="pedigree:' + r.id + '">Pedigree</button>');
    return;
  }
  if (kind === "traits") {
    const t = c.traits || [];
    sheet("Special traits — " + r.name,
      '<div class="info">Up to 4 short traits. Leave blank if none.</div>' + [0, 1, 2, 3].map(i => '<input class="t" id="b9t' + i + '" value="' + esc(t[i] || "") + '" placeholder="Trait ' + (i + 1) + '" style="margin-bottom:6px">').join("") + sampleBox(r, c),
      (d) => { c.traits = [0, 1, 2, 3].map(i => val(d, "b9t" + i)).filter(Boolean); c.sampleFields = $(d, "b9samp").checked; });
    return;
  }
  if (kind === "about" || kind === "fun") {
    const k = kind; const lab = k === "about" ? "About" : "Fun fact";
    sheet(lab + " — " + r.name, '<textarea class="t" id="b9tx" rows="5" placeholder="not recorded">' + esc(c[k] || "") + '</textarea>' + sampleBox(r, c),
      (d) => { c[k] = val(d, "b9tx"); c.sampleFields = $(d, "b9samp").checked; });
    return;
  }
  if (kind === "photo") {
    sheet("Photo — " + r.name,
      '<div class="b9prev"><img src="' + photoSrc(r) + '" alt=""></div>' +
      '<label class="btn block" style="text-align:center;display:block">📷 Choose a new picture<input type="file" id="b9file" accept="image/*" style="display:none"></label>' +
      '<div class="info">Pick a photo from the phone or take one. It shows on the front of the card and is saved with the rabbit.</div>' +
      (r.photo && !r.sample ? '<button class="btn alt small" id="b9rmphoto" type="button">Remove photo (use the cartoon)</button>' : ""),
      null,
      '<button class="btn alt" data-nav="flip">↻ Flip card</button>');
    const sh = document.getElementById("b9sheet");
    const fin = (data) => { r.photo = data; save(); closeSheet(); toast("Photo saved to " + r.name + "'s card"); renderCard(); };
    sh.querySelector("#b9file").onchange = (e) => { const f = e.target.files[0]; if (f) readPhoto(f, fin); };
    const rm = sh.querySelector("#b9rmphoto"); if (rm) rm.onclick = () => fin(null);
    return;
  }
  if (kind === "rarity") {
    const rar = rarityOf(r);
    sheet("Rarity — " + r.name, '<div class="info">Rarity is worked out by the app from how many rabbits in your deck share this color: <b>' + rar.n + ' of ' + rar.total + '</b> → <b>' + esc(rar.tier) + '</b> (' + rar.stars + ' stars). Change the color and it updates by itself.</div>', null,
      '<button class="btn alt" data-nav="rare">📚 Rare colors</button>');
    const b = document.createElement("button"); b.className = "btn alt"; b.textContent = "Edit color"; b.onclick = () => openSheet("color", r);
    document.querySelector("#b9sheet .b9sh-f").prepend(b);
    return;
  }
}
window.b9OpenSheet = openSheet;

// capture-phase so a box tap edits instead of flipping; deck thumbnails still open the card
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-b9]");
  if (!el || route.view !== "card" || !el.closest("main") || el.closest(".mini")) return;
  const kind = el.dataset.b9;

  e.stopPropagation(); e.preventDefault();
  if (kind === "flip") { const cd = el.closest(".card"); if (cd) cd.classList.toggle("flipped"); return; }
  const r = byId(route.id); if (r) openSheet(kind, r);
}, true);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });

// ---------- pairing chart view ----------
function renderChart() {
  view().innerHTML = '<button class="back-link" data-go="more">‹ Back</button><h2>Color pairing chart</h2>' +
    '<div class="sub">How the color genes pass from parents to babies, plus what a 3-generation pedigree needs.</div>' +
    '<div class="row"><button class="btn alt small" data-go="colorpath">🧭 Color path</button><button class="btn alt small" data-go="breed">💞 Breeding predictor</button></div>' +
    '<img class="b9chart" src="assets/pairing-chart.png?v=arba1" alt="Rabbit color pairing chart and 3-generation pedigree guide">';
}
window.renderChart = renderChart;
const prevRender = render;
render = function () { closeSheet(); if (route.view === "chart") { document.querySelectorAll("#tabbar button").forEach(b => b.classList.toggle("active", b.dataset.go === "more")); return renderChart(); } return prevRender(); };
const prevMore = renderMore;
renderMore = function () { prevMore(); const btn = view().querySelector('[data-go="colorpath"]'); if (btn) btn.insertAdjacentHTML("afterend", '<button class="btn alt block" data-go="chart">📊 Color pairing chart</button>'); };
const prevCard = renderCard;
renderCard = function () {
  prevCard();
  const r = byId(route.id); if (!r) return;
  const info = view().querySelector(".info"); if (info) info.innerHTML = "Tap any box on the card to edit it — rabbit info (age, weight, sex, ear no., ARBA standard), DNA, color, breed, name, parents, traits, about, fun fact. Tap the picture or <b>📷 Photo</b> to change the photo. <b>↻ Flip</b> shows the back.";
  const rows = view().querySelectorAll(".row"); const row = rows[rows.length - 1];
  if (row) row.insertAdjacentHTML("beforeend", '<button class="btn alt small" data-go="chart">Pairing chart</button>');
};
})();

// ---------- back shows everything entered on the front (v10) ----------
(function () {
  const shown = (v) => (v === undefined || v === null || v === "") ? "" : String(v);
  const arbaInfo = window.b9ArbaInfo;
  const base = cardBack;
  window.cardBack = cardBack = function (r) {
    let html = base(r);
    const c = r.card || {};
    const sire = r.sire ? byId(r.sire) : null, dam = r.dam ? byId(r.dam) : null;
    const sireName = r.sireName || (sire ? sire.name : ""), damName = r.damName || (dam ? dam.name : "");
    const tag = (c.sampleFields || r.sample) ? ' <small class="b9bsamp">sample</small>' : "";
    const nr = '<span class="b9bnr">not recorded</span>';
    const kv = (k, v, t) => '<div class="kv"><span>' + k + '</span><span>' + (shown(v) ? esc(shown(v)) + (t || "") : nr) + '</span></div>';
    const traits = (c.traits || []).filter(t => t && String(t).trim());
    const panel = '<div class="panel b9entered"><div class="pt"><span>Rabbit information</span><span class="lbl">tap a box on the front to change</span></div>' +
      '<div class="b9bk-id"><img src="' + photoSrc(r) + '" alt=""><div>' +
        '<div class="kv"><span>Name</span><span>' + esc(r.name || "") + '</span></div>' +
        kv("Breed", r.breed) + kv("Color", r.color, r.colorStatus === "predicted" ? " (predicted)" : "") + kv("Sex", r.sex) +
        kv("Sire (dad)", sireName) + kv("Dam (mom)", damName) +
      '</div></div>' +
      kv("Age", r.birth ? ageStr(r.birth) : "") + kv("Born", r.birth ? fmtDate(r.birth) : "") + kv("Weight", r.weight ? weightStr(r.weight) : "") + kv("Ear no.", r.ear) +
      '<div class="pt b9sub2"><span>ARBA standard</span></div>' +
      (function () { const ab = arbaInfo(r); return ab.lines.map(l => '<div class="b9btext">' + esc(l) + '</div>').join("") +
        '<div class="b9btext b9cmp"><b>Weight check:</b> ' + esc(ab.compare || "—") + '</div>' +
        (ab.colorNote ? '<div class="b9btext"><b>Color:</b> ' + esc(ab.colorNote) + '</div>' : "") +
        '<div class="b9btext"><b>Size group (small / medium / large):</b> not loaded yet.</div>' +
        '<div class="b9src">Sources: ' + esc(ARBA_SOURCES.list) + (ab.found ? '; ' + esc(ARBA_SOURCES.fair) + (ab.d.max ? '; ' + esc(ARBA_SOURCES.poster) : "") : "") + '.</div>'; })() +
      '<div class="pt b9sub2"><span>Special traits</span>' + (traits.length ? tag : "") + '</div>' +
      (traits.length ? '<ul class="b9blist">' + traits.map(t => '<li>' + esc(t) + '</li>').join("") + '</ul>' : '<div style="font-size:11px">' + nr + '</div>') +
      '<div class="pt b9sub2"><span>About</span>' + (shown(c.about) ? tag : "") + '</div><div class="b9btext">' + (shown(c.about) ? esc(c.about) : nr) + '</div>' +
      '<div class="pt b9sub2"><span>Fun fact</span>' + (shown(c.fun) ? tag : "") + '</div><div class="b9btext">' + (shown(c.fun) ? esc(c.fun) : nr) + '</div>' +
      '<div class="pt b9sub2"><span>Photo</span></div><div style="font-size:11px">' + (r.photo ? "Real photo added" + (r.sample ? " (sample)" : "") : "Cartoon sample art — no photo yet. Tap the picture on the front to add one.") + '</div>' +
      '</div>';
    html = html.replace('<span>Stats</span><span class="lbl">from records</span>', '<span>Records</span><span class="lbl">age, weight, ear no.</span>');
    const at = html.indexOf('<div class="backscroll">');
    if (at < 0) return html;
    const ins = at + '<div class="backscroll">'.length;
    return html.slice(0, ins) + panel + html.slice(ins);
  };
  parseHash(); render();
})();
