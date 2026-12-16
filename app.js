/* Rabbit Deck prototype — local only, data in localStorage */
const KEY = "rabbitDeckPrototype.v1";
const TODAY = new Date();

// ---------- sample data ----------
const G = (A, B, C, D, E) => ({ A, B, C, D, E });
function sampleState() {
  const R = (o) => Object.assign({ sample: true, photo: null, health: "", ear: "", reg: "", weight: null, sire: null, dam: null, status: "active", colorStatus: "confirmed", genesSource: "entered (sample)" }, o);
  const rabbits = [
    R({ id: "oak", name: "Old Oak", breed: "Flemish Giant", color: "Fawn", sex: "Buck", birth: "2022-03-10", weight: 15.2, ear: "S-A1", genes: G(["A","A"],["B","B"],["C","C"],["D","D"],["e","e"]), health: "Sample note: healthy, good feet." }),
    R({ id: "meadow", name: "Meadow", breed: "Flemish Giant", color: "Sandy", sex: "Doe", birth: "2022-04-02", weight: 14.6, ear: "S-A2", genes: G(["A","A"],["B","B"],["C","C"],["D","D"],["E","e"]), health: "Sample note: carries ee (found from past litters)." }),
    R({ id: "duke", name: "Duke", breed: "Flemish Giant", color: "Black", sex: "Buck", birth: "2022-02-18", weight: 15.8, ear: "S-B1", genes: G(["a","a"],["B","B"],["C","C"],["D","d"],["E","E"]) }),
    R({ id: "clover", name: "Clover", breed: "Flemish Giant", color: "Blue", sex: "Doe", birth: "2022-05-21", weight: 14.1, ear: "S-B2", genes: G(["a","a"],["B","B"],["C","C"],["d","d"],["E","E"]) }),
    R({ id: "harvest", name: "Harvest King", breed: "Flemish Giant", color: "Fawn", sex: "Buck", birth: "2023-06-14", weight: 14.9, ear: "S-C1", sire: "oak", dam: "meadow", genes: G(["A","A"],["B","B"],["C","C"],["D","D"],["e","e"]), health: "Sample note: rich golden color." }),
    R({ id: "honey", name: "Honey", breed: "Flemish Giant", color: "Sandy", sex: "Doe", birth: "2023-06-14", weight: 13.8, ear: "S-C2", sire: "oak", dam: "meadow", genes: G(["A","A"],["B","B"],["C","C"],["D","D"],["E","e"]) }),
    R({ id: "law", name: "White Law", breed: "Continental Giant", color: "White", sex: "Buck", birth: "2023-01-09", weight: 17.4, ear: "S-D1", sire: "duke", dam: "clover", photo: "assets/white-law.jpg", genes: G(["?","?"],["?","?"],["?","?"],["?","?"],["?","?"]), genesSource: "unknown (sample)", health: "Sample note: calm temperament." }),
    R({ id: "pearl", name: "Pearl", breed: "Continental Giant", color: "Black", sex: "Doe", birth: "2023-03-30", weight: 15.5, ear: "S-D2", sire: "duke", dam: "clover", genes: G(["a","a"],["B","B"],["C","C"],["D","d"],["E","E"]) }),
    R({ id: "sunny", name: "Sunny", breed: "Flemish Giant", color: "Fawn", sex: "Doe", birth: "2024-08-03", weight: 12.7, ear: "S-E1", sire: "harvest", dam: "honey", genes: G(["A","A"],["B","B"],["C","C"],["D","D"],["e","e"]) }),
  ];
  const litters = [
    { id: "L1", sample: true, sire: "oak", dam: "meadow", bred: "2023-05-12", born: "2023-06-14", kits: [{ color: "Fawn", count: 3 }, { color: "Sandy", count: 5 }], born_alive: 8, weaned: 7, kitIds: ["harvest", "honey"], notes: "Sample litter" },
    { id: "L2", sample: true, sire: "duke", dam: "clover", bred: "2022-12-07", born: "2023-01-09", kits: [{ color: "Black", count: 4 }, { color: "Blue", count: 3 }], born_alive: 7, weaned: 7, kitIds: [], notes: "Sample litter" },
    { id: "L3", sample: true, sire: "harvest", dam: "honey", bred: "2024-07-01", born: "2024-08-03", kits: [{ color: "Fawn", count: 4 }, { color: "Sandy", count: 3 }], born_alive: 7, weaned: 6, kitIds: ["sunny"], notes: "Sample litter" },
    { id: "L4", sample: true, sire: "harvest", dam: "sunny", bred: "2026-11-20", born: "2026-12-12", kits: [{ color: "Fawn", count: 6 }], born_alive: 6, weaned: 0, kitIds: [], notes: "Sample litter — kits not carded yet" },
  ];
  const sales = [
    { id: "S1", sample: true, rabbit: "pearl", date: "2026-10-04", price: 150, buyer: "Sample buyer", note: "Sample price" },
  ];
  // pedigree-odds sample: Birch's sire was fawn, so Birch (sandy) must carry e, even though Birch's own E genes are not entered
  rabbits.push(R({ id: "birch", name: "Birch (sample)", breed: "Flemish Giant", color: "Sandy", sex: "Buck", birth: "2023-06-14", weight: 14.2, ear: "S-C3", sire: "oak", dam: "meadow", genes: G(["A","A"],["B","B"],["C","C"],["D","D"],["?","?"]), genesSource: "E not entered (sample)" }));
  rabbits.push(R({ id: "aspen", name: "Aspen (sample)", breed: "Flemish Giant", color: "Sandy", sex: "Doe", birth: "2024-08-03", weight: 12.9, ear: "S-E3", sire: "birch", dam: "honey", genes: G(["A","A"],["B","B"],["C","C"],["D","D"],["?","?"]), genesSource: "E not entered (sample)" }));
  rabbits.find(r => r.id === "pearl").status = "sold";
  return { rabbits, litters, sales, version: 1 };
}

let state = load();
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.rabbits) return s; } catch (e) {}
  const s = sampleState(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  return s;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast("Could not save (storage full?)"); } }
const byId = (id) => state.rabbits.find(r => r.id === id);
const uid = (p) => p + Math.random().toString(36).slice(2, 8);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(msg) { const t = document.getElementById("toast"); t.textContent = msg; t.classList.remove("hidden"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add("hidden"), 2200); }

// ---------- helpers ----------
function ageStr(b) {
  if (!b) return "—";
  const d = new Date(b + "T00:00:00"); if (isNaN(d)) return "—";
  let m = (TODAY.getFullYear() - d.getFullYear()) * 12 + (TODAY.getMonth() - d.getMonth());
  if (TODAY.getDate() < d.getDate()) m--;
  if (m < 0) return "—";
  if (m < 1) { const days = Math.floor((TODAY - d) / 86400000); return days + (days === 1 ? " day" : " days"); }
  if (m < 12) return m + " mo";
  const y = Math.floor(m / 12), r = m % 12; return y + " yr" + (r ? " " + r + " mo" : "");
}
function fmtDate(s) { if (!s) return "—"; const d = new Date(s + "T00:00:00"); return isNaN(d) ? s : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }
function weightStr(w) { return w ? Number(w).toFixed(1) + " lb" : "—"; }
function genesKnown(r) { return r && r.genes && LOCUS_KEYS.every(L => normPair(L, r.genes[L])); }
function geneCode(r) { if (!r.genes) return "unknown"; return LOCUS_KEYS.map(L => pairStr(normPair(L, r.genes[L]))).join(" "); }

// color family key for rarity (groups "Fawn (orange agouti)" with "Fawn")
function colorKey(c) { const k = colorKeyRaw(c); return (k === "chestnut" || k === "agouti") ? "sandy" : k; }
function colorKeyRaw(c) { return String(c || "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z ]/g, "").trim().split(" ")[0] || "unknown"; }
function rarityOf(r) {
  const all = state.rabbits; const k = colorKey(r.color);
  const n = all.filter(x => colorKey(x.color) === k).length;
  const share = all.length ? n / all.length : 1;
  let tier, stars;
  if (share <= 0.125) { tier = "Rare"; stars = 4; } else if (share <= 0.25) { tier = "Uncommon"; stars = 3; } else { tier = "Common"; stars = 2; }
  return { tier, stars, n, total: all.length, share };
}
function offspringOf(id) { return state.rabbits.filter(r => r.sire === id || r.dam === id); }
function littersOf(id) { return state.litters.filter(l => l.sire === id || l.dam === id); }

function pedigree(r) {
  const P = (x, k) => (x && x[k]) ? byId(x[k]) : null;
  const s = P(r, "sire"), d = P(r, "dam");
  const gp = [P(s, "sire"), P(s, "dam"), P(d, "sire"), P(d, "dam")];
  const ggp = []; gp.forEach(g => { ggp.push(P(g, "sire")); ggp.push(P(g, "dam")); });
  return [[r], [s, d], gp, ggp];
}
function ancestors(r, depth, set = new Set()) {
  if (!r || depth <= 0) return set;
  [r.sire, r.dam].forEach(pid => { if (pid) { set.add(pid); ancestors(byId(pid), depth - 1, set); } });
  return set;
}
function generationOf(r, seen = new Set()) {
  if (!r) return 0; if (seen.has(r.id)) return 0; seen.add(r.id);
  const ps = [byId(r.sire), byId(r.dam)].filter(Boolean);
  if (!ps.length) return 0;
  return 1 + Math.max(...ps.map(p => generationOf(p, new Set(seen))));
}

function placeholderArt(r) {
  const c = String(r.color || "").toLowerCase();
  let fur = "#b9b0a0", fur2 = "#8f8678", eye = "#3a1d1d";
  if (c.includes("fawn")) { fur = "#e0ad4a"; fur2 = "#b07f26"; } else if (c.includes("sandy") || c.includes("chestnut") || c.includes("agouti")) { fur = "#b8905c"; fur2 = "#8a6738"; }
  else if (c.includes("black")) { fur = "#3a3a42"; fur2 = "#1c1c22"; eye = "#8a4a2a"; } else if (c.includes("blue")) { fur = "#8d9ab0"; fur2 = "#66738a"; }
  else if (c.includes("white") || c.includes("rew") || c.includes("albino")) { fur = "#f4f2ec"; fur2 = "#cfcabe"; eye = c.includes("rew") || c.includes("albino") ? "#b8324a" : "#4a6aa8"; }
  else if (c.includes("chocolate")) { fur = "#6a4630"; fur2 = "#45291a"; } else if (c.includes("lilac")) { fur = "#bfaec2"; fur2 = "#94829a"; }
  else if (c.includes("orange")) { fur = "#e8923a"; fur2 = "#b5651f"; } else if (c.includes("cream")) { fur = "#efdcb0"; fur2 = "#c9b184"; }
  const theme = coatThemeOf(r);
  const sky = { fawn: ["#7a3fb0", "#f0a24a"], sandy: ["#6a3a8a", "#d9a060"], black: ["#2a1a55", "#5a3a90"], blue: ["#2f4a8a", "#8fb4e0"], white: ["#5a2a8a", "#f2b35a"], chocolate: ["#4a2a5a", "#b07a4a"], lilac: ["#5a3a8a", "#d8b0e0"], orange: ["#6a2f7a", "#f0a050"] }[theme] || ["#5b2f8f", "#a070d0"];
  const kit = /day|mo/.test(ageStr(r.birth)) && !/yr/.test(ageStr(r.birth)) && r.birth && (TODAY - new Date(r.birth + "T00:00:00")) < 120 * 86400000;
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 400'>"
    + "<defs>"
    + "<linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='" + sky[0] + "'/><stop offset='.62' stop-color='" + sky[1] + "'/><stop offset='1' stop-color='#3a2010'/></linearGradient>"
    + "<radialGradient id='sun' cx='.5' cy='.5' r='.5'><stop offset='0' stop-color='#fff6d0' stop-opacity='.95'/><stop offset='.35' stop-color='#ffd27a' stop-opacity='.6'/><stop offset='1' stop-color='#ffb347' stop-opacity='0'/></radialGradient>"
    + "<radialGradient id='fur' cx='.38' cy='.3' r='.8'><stop offset='0' stop-color='" + fur + "'/><stop offset='1' stop-color='" + fur2 + "'/></radialGradient>"
    + "<linearGradient id='grass' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#5a7a2a'/><stop offset='1' stop-color='#24380f'/></linearGradient>"
    + "<filter id='glow'><feGaussianBlur stdDeviation='3'/></filter>"
    + "</defs>"
    + "<rect width='300' height='400' fill='url(#sky)'/>"
    + "<g stroke='#ffe7a8' stroke-opacity='.22' stroke-width='7'>" + [0,30,60,90,120,150,180].map(a => "<path d='M232 150L" + (232 + 400 * Math.cos(a * Math.PI / 180 - 2.6)).toFixed(0) + " " + (150 + 400 * Math.sin(a * Math.PI / 180 - 2.6)).toFixed(0) + "'/>").join("") + "</g>"
    + "<circle cx='232' cy='150' r='95' fill='url(#sun)'/>"
    + "<circle cx='232' cy='150' r='26' fill='#fff3c8' opacity='.9'/>"
    + "<path d='M0 300 Q60 270 130 292 T300 280 V400 H0z' fill='#3d5a22' opacity='.85'/>"
    + "<path d='M0 330 Q80 305 160 328 T300 318 V400 H0z' fill='url(#grass)'/>"
    + "<g fill='#1d2a0c' opacity='.7'><ellipse cx='30' cy='120' rx='40' ry='70'/><ellipse cx='10' cy='200' rx='26' ry='60'/></g>"
    + "<g fill='#2a3d12' opacity='.55'><ellipse cx='285' cy='250' rx='30' ry='55'/></g>"
    // rim light
    + "<g filter='url(#glow)' opacity='.85' fill='#ffd98a'>"
    + "<ellipse cx='116' cy='104' rx='27' ry='84' transform='rotate(-14 116 104)'/><ellipse cx='186' cy='104' rx='27' ry='84' transform='rotate(14 186 104)'/>"
    + "<ellipse cx='150' cy='305' rx='100' ry='82'/><circle cx='150' cy='206' r='66'/></g>"
    // ears
    + "<ellipse cx='116' cy='106' rx='23' ry='80' fill='url(#fur)' transform='rotate(-14 116 106)'/><ellipse cx='186' cy='106' rx='23' ry='80' fill='url(#fur)' transform='rotate(14 186 106)'/>"
    + "<ellipse cx='117' cy='112' rx='11' ry='60' fill='#f0a9a9' opacity='.8' transform='rotate(-14 117 112)'/><ellipse cx='185' cy='112' rx='11' ry='60' fill='#f0a9a9' opacity='.8' transform='rotate(14 185 112)'/>"
    // body + haunch
    + "<ellipse cx='150' cy='306' rx='94' ry='78' fill='url(#fur)'/>"
    + "<ellipse cx='92' cy='318' rx='34' ry='44' fill='" + fur2 + "' opacity='.45'/>"
    + "<ellipse cx='160' cy='330' rx='48' ry='40' fill='#fff' opacity='.18'/>"
    + "<ellipse cx='226' cy='340' rx='20' ry='14' fill='" + fur + "'/>"
    // head
    + "<circle cx='150' cy='206' r='61' fill='url(#fur)'/>"
    + "<ellipse cx='150' cy='232' rx='30' ry='20' fill='#fff' opacity='.22'/>"
    + "<ellipse cx='124' cy='196' rx='11' ry='12' fill='" + eye + "'/><ellipse cx='176' cy='196' rx='11' ry='12' fill='" + eye + "'/>"
    + "<circle cx='127' cy='192' r='3.6' fill='#fff'/><circle cx='179' cy='192' r='3.6' fill='#fff'/>"
    + "<ellipse cx='150' cy='222' rx='9' ry='6' fill='#e08c95'/>"
    + "<path d='M150 228v6M150 234q-7 6-12 1M150 234q7 6 12 1' stroke='" + fur2 + "' stroke-width='2' fill='none' stroke-linecap='round'/>"
    + "<g stroke='#fff' stroke-opacity='.75' stroke-width='1.4'><path d='M128 224L86 216M128 229L84 232M172 224L214 216M172 229L216 232'/></g>"
    + (kit ? "<text x='150' y='30' font-size='15' fill='#fff6d8' text-anchor='middle' font-family='Georgia,serif' opacity='.9'>baby rabbit</text>" : "")
    + "<rect x='78' y='378' width='144' height='18' rx='9' fill='#1a0a08' opacity='.7'/>"
    + "<text x='150' y='391' font-size='12' fill='#f7dc8a' text-anchor='middle' font-family='sans-serif'>sample art · no photo</text>"
    + "</svg>";
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}
function photoSrc(r) { return r.photo || placeholderArt(r); }


// ---------- card front styling helpers (restyle v2) ----------
function coatThemeOf(r) {
  const c = String(r.color || "").toLowerCase();
  if (c.includes("fawn")) return "fawn";
  if (c.includes("sandy") || c.includes("chestnut") || c.includes("agouti")) return "sandy";
  if (c.includes("black")) return "black";
  if (c.includes("blue") || c.includes("steel")) return "blue";
  if (c.includes("chocolate")) return "chocolate";
  if (c.includes("lilac")) return "lilac";
  if (c.includes("white") || c.includes("rew") || c.includes("albino")) return "white";
  if (c.includes("orange") || c.includes("red")) return "orange";
  if (c.includes("cream")) return "cream";
  if (c.includes("chinchilla")) return "chinchilla";
  if (c.includes("himalayan")) return "himalayan";
  return "default";
}
const TYPE_ICONS = {
  fawn: '<circle cx="12" cy="12" r="4.2" fill="#fff3c4"/><g stroke="#fff3c4" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/></g>',
  orange: '<circle cx="12" cy="12" r="4.2" fill="#fff3c4"/><g stroke="#fff3c4" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/></g>',
  sandy: '<g stroke="#fff1c9" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M12 21V6"/><path d="M12 8c-3 0-4.5-1.8-4.5-4 2.6 0 4.5 1.6 4.5 4zM12 8c3 0 4.5-1.8 4.5-4-2.6 0-4.5 1.6-4.5 4z"/><path d="M12 13c-3 0-4.5-1.8-4.5-4 2.6 0 4.5 1.6 4.5 4zM12 13c3 0 4.5-1.8 4.5-4-2.6 0-4.5 1.6-4.5 4z"/><path d="M12 18c-3 0-4.5-1.8-4.5-4 2.6 0 4.5 1.6 4.5 4zM12 18c3 0 4.5-1.8 4.5-4-2.6 0-4.5 1.6-4.5 4z"/></g>',
  cream: '<g stroke="#fff1c9" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M12 21V6"/><path d="M12 8c-3 0-4.5-1.8-4.5-4 2.6 0 4.5 1.6 4.5 4zM12 8c3 0 4.5-1.8 4.5-4-2.6 0-4.5 1.6-4.5 4z"/><path d="M12 13c-3 0-4.5-1.8-4.5-4 2.6 0 4.5 1.6 4.5 4zM12 13c3 0 4.5-1.8 4.5-4-2.6 0-4.5 1.6-4.5 4z"/><path d="M12 18c-3 0-4.5-1.8-4.5-4 2.6 0 4.5 1.6 4.5 4zM12 18c3 0 4.5-1.8 4.5-4-2.6 0-4.5 1.6-4.5 4z"/></g>',
  black: '<path d="M15.5 3.5a8.8 8.8 0 1 0 5 15.6A9.6 9.6 0 0 1 15.5 3.5z" fill="#f1ecff"/><path d="M18.5 3l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="#f1ecff"/>',
  blue: '<g stroke="#eaf6ff" stroke-width="1.6" stroke-linecap="round"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.6 4.3L12 6.4l2.4-2.1M9.6 19.7L12 17.6l2.4 2.1M4.2 10.6l3-.6-.4-3M19.8 13.4l-3 .6.4 3M4.2 13.4l3 .6-.4 3M19.8 10.6l-3-.6.4-3"/></g>',
  chocolate: '<path d="M12 21c0-6 2-11 8-15-1 8-3.5 12.5-8 15z" fill="#f3dcc0"/><path d="M12 21c0-5-2-8.5-7-11 .8 6 3 9.4 7 11z" fill="#e2c09a"/>',
  lilac: '<g fill="#f6e6ff"><ellipse cx="12" cy="7" rx="2.6" ry="4"/><ellipse cx="12" cy="17" rx="2.6" ry="4"/><ellipse cx="7" cy="12" rx="4" ry="2.6"/><ellipse cx="17" cy="12" rx="4" ry="2.6"/></g><circle cx="12" cy="12" r="2.2" fill="#ffd86b"/>',
  white: '<path d="M12 2.2l2.3 6.2 6.5.3-5.1 4 1.8 6.3L12 15.4 6.5 19l1.8-6.3-5.1-4 6.5-.3z" fill="#ffffff" stroke="#e6d6ff" stroke-width=".6"/>',
  chinchilla: '<path d="M12 2.5l2.4 7.1L21.5 12l-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4z" fill="#f2f2f6"/>',
  himalayan: '<path d="M3 19l6-11 3.5 5.5L15 9l6 10z" fill="#f4f7ff"/><path d="M7.4 11l1.6-3 1.6 2.4-1.2.6-1-.8z" fill="#7d8fc0"/>',
  default: '<ellipse cx="12" cy="15.5" rx="4.6" ry="3.8" fill="#f7e9c8"/><circle cx="6.4" cy="10.6" r="1.8" fill="#f7e9c8"/><circle cx="10" cy="7.6" r="1.8" fill="#f7e9c8"/><circle cx="14" cy="7.6" r="1.8" fill="#f7e9c8"/><circle cx="17.6" cy="10.6" r="1.8" fill="#f7e9c8"/>'
};
function typeIcon(theme) {
  return '<svg class="ticon" viewBox="0 0 24 24" aria-hidden="true">' + (TYPE_ICONS[theme] || TYPE_ICONS.default) + "</svg>";
}
function frontOrnaments() {
  const corner = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M4 40C4 18 18 4 40 4" fill="none" stroke="#5a3406" stroke-width="5" stroke-linecap="round"/><path d="M4 40C4 18 18 4 40 4" fill="none" stroke="#f7dc8a" stroke-width="2.4" stroke-linecap="round"/><path d="M12 46C14 28 28 14 46 12" fill="none" stroke="#c9922e" stroke-width="1.6"/><path d="M40 4c6 2 9 6 10 12-5-2-8-5-10-12zM4 40c2 6 6 9 12 10-2-5-5-8-12-10z" fill="#e6b84a" stroke="#6b3d0c" stroke-width=".8"/><path d="M17 17l5-5 5 5-5 5z" fill="#b45cff" stroke="#f7dc8a" stroke-width="1.2"/><circle cx="22" cy="17" r="1.4" fill="#f3d9ff"/></svg>';
  return '<i class="orn tl">' + corner + '</i><i class="orn tr">' + corner + '</i><i class="orn bl">' + corner + '</i><i class="orn br">' + corner + '</i>' +
    '<i class="gem gt"></i><i class="gem gb"></i><i class="gem gl"></i><i class="gem gr"></i>';
}

// ---------- card rendering ----------
function corners() { return '<i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i>'; }
function cardFront(r, mini) {
  const rar = rarityOf(r);
  const pending = r.colorStatus === "predicted";
  const theme = coatThemeOf(r);
  const tierName = { Rare: "Rare", Uncommon: "Uncommon", Common: "Common" }[rar.tier] || rar.tier;
  const colorName = String(r.color || "Color ?").replace(/ \(.*\)/, "");
  const sire = r.sire ? byId(r.sire) : null, dam = r.dam ? byId(r.dam) : null;
  return '<div class="face front restyle-v2' + (mini ? " mini-front" : "") + ' coat-' + theme + " rar-" + String(rar.tier).toLowerCase() + '">' + frontOrnaments() +
    '<div class="rays"></div>' +
    '<div class="cardtop">' +
      '<div class="rarity"><span class="rcrown">♛</span><b>' + tierName + '</b><span class="rword">Rabbit</span><span class="stars">' + "★".repeat(rar.stars) + "☆".repeat(5 - rar.stars) + '</span></div>' +
      '<div class="topright"><div class="breedtag">' + esc(r.breed || "Breed ?") + '</div>' +
        '<div class="typeorb" title="' + esc(colorName) + ' type">' + typeIcon(theme) + '</div></div>' +
    '</div>' +
    '<div class="photo"><img src="' + photoSrc(r) + '" alt="' + esc(r.name) + '">' +
      (r.sample ? '<span class="sampletag">SAMPLE</span>' : "") +
      (pending ? '<span class="pendingtag">COLOR PREDICTED</span>' : "") +
      (r.status === "sold" ? '<span class="soldribbon">SOLD</span>' : "") +
      '<span class="sexbadge">' + (r.sex === "Buck" ? "♂ Buck" : r.sex === "Doe" ? "♀ Doe" : "sex ?") + '</span>' +
    '</div>' +
    '<div class="nameplate"><span class="npcrown">♛</span><i class="tail l"></i><i class="tail r"></i>' +
      '<div class="nm">' + esc(r.name) + '</div>' +
      '<div class="sub2"><span class="cname">' + esc(colorName) + (pending ? " (predicted)" : "") + '</span> · ' + esc(r.breed || "") + (r.sex ? " · " + esc(r.sex) : "") + '</div></div>' +
    '<div class="frontinfo">' +
      '<div class="fi parents"><span><i>Sire</i>' + esc(sire ? sire.name : "Unknown") + '</span><span><i>Dam</i>' + esc(dam ? dam.name : "Unknown") + '</span></div>' +
      '<div class="fi stats"><span><i>Age</i>' + ageStr(r.birth) + '</span><span><i>Weight</i>' + weightStr(r.weight) + '</span>' + (r.ear ? '<span class="ear"><i>Ear</i>' + esc(r.ear) + '</span>' : "") + '</div>' +
    '</div>' +
  '</div>';
}
function cardBack(r) {
  const ped = pedigree(r); const rar = rarityOf(r);
  const nm = (x) => x ? esc(x.name) : "Unknown";
  const kids = offspringOf(r.id).length;
  const lits = littersOf(r.id);
  const kits = lits.reduce((s, l) => s + (l.born_alive || l.kits.reduce((a, k) => a + k.count, 0)), 0);
  const sale = state.sales.filter(s => s.rabbit === r.id);
  const carriers = carriersOf(r.genes);
  const geneRows = LOCUS_KEYS.map(L => {
    const p = r.genes ? normPair(L, r.genes[L]) : null;
    const lab = p ? LOCI[L].labels[p[0]] : "unknown";
    return `<div class="geneline"><span><b>${L}</b> ${esc(LOCI[L].name)}</span><span><span class="genecode">${pairStr(p)}</span> ${esc(lab)}</span></div>`;
  }).join("");
  return `<div class="face back">${corners()}
    <h4>${esc(r.name)}</h4><div class="bsub">${esc(r.breed || "")} · ${esc(r.sex || "")} · ${esc(r.color || "")}${r.colorStatus === "predicted" ? " (predicted)" : ""}</div>
    <div class="backscroll">
    <div class="panel"><div class="pt"><span>Stats</span><span class="lbl">from records</span></div>
      <div class="kv"><span>Age</span><span>${ageStr(r.birth)}</span></div>
      <div class="kv"><span>Born</span><span>${fmtDate(r.birth)}</span></div>
      <div class="kv"><span>Weight</span><span>${weightStr(r.weight)}${r.weight ? " (entered)" : ""}</span></div>
      <div class="kv"><span>Ear no.</span><span>${esc(r.ear || "—")}</span></div>
      <div class="kv"><span>Litters / kits</span><span>${lits.length} / ${kits}</span></div>
      <div class="kv"><span>Offspring carded</span><span>${kids}</span></div>
      <div class="kv"><span>Color in deck</span><span>${rar.n} of ${rar.total} · ${rar.tier}</span></div>
      ${sale.length ? `<div class="kv"><span>Sold</span><span>$${Number(sale[0].price).toFixed(0)}${sale[0].sample ? " (sample price)" : ""}</span></div>` : ""}
    </div>
    <div class="panel"><div class="pt"><span>Genetic profile</span><span class="lbl">${esc(r.genesSource || "entered")}</span></div>${geneRows}
      ${carriers.length ? `<div class="info" style="margin:3px 0 0">Hidden: ${esc(carriers.join(", "))}</div>` : ""}
    </div>
    <div class="panel"><div class="pt"><span>Lineage</span><span class="lbl">auto-linked</span></div>
      <div class="lin3"><div><span class="role">Sire:</span> ${nm(ped[1][0])}</div><div><span class="role">Dam:</span> ${nm(ped[1][1])}</div>
      <div><span class="role">GP:</span> ${nm(ped[2][0])}</div><div><span class="role">GP:</span> ${nm(ped[2][1])}</div>
      <div><span class="role">GP:</span> ${nm(ped[2][2])}</div><div><span class="role">GP:</span> ${nm(ped[2][3])}</div></div>
    </div>
    <div class="panel"><div class="pt"><span>Health notes</span></div><div style="font-size:11px">${esc(r.health || "None recorded")}</div></div>
    </div>
    <div class="tapflip">Tap to flip back</div>
  </div>`;
}
function cardHTML(r, opts = {}) {
  return `<div class="cardwrap ${opts.mini ? "mini" : ""}" data-card="${r.id}"><div class="card ${opts.flipped ? "flipped" : ""}">${cardFront(r, opts.mini)}${cardBack(r)}</div></div>`;
}

// ---------- routing ----------
let route = { view: "deck", id: null, extra: null };
function go(v, id, extra) { location.hash = "#/" + v + (id ? "/" + id : "") + (extra ? "/" + extra : ""); }
function parseHash() {
  const h = location.hash.replace(/^#\/?/, ""); const p = h.split("/").filter(Boolean);
  route = { view: p[0] || "deck", id: p[1] || null, extra: p[2] || null };
}
window.addEventListener("hashchange", () => { parseHash(); render(); window.scrollTo(0, 0); });
const view = () => document.getElementById("view");

function render() {
  const v = route.view;
  document.querySelectorAll("#tabbar button").forEach(b => b.classList.toggle("active", b.dataset.go === v || (b.dataset.go === "more" && ["sales", "share", "pedigree", "more"].includes(v)) || (b.dataset.go === "deck" && v === "card") || (b.dataset.go === "litters" && ["litter", "kits"].includes(v))));
  const fn = { deck: renderDeck, add: renderForm, edit: renderForm, card: renderCard, breed: renderBreed, litters: renderLitters, litter: renderLitter, kits: renderKits, tree: renderTree, pedigree: renderPedigree, sales: renderSales, share: renderShare, more: renderMore }[v] || renderDeck;
  fn();
}

// ---------- deck ----------
let deckFilter = "all";
function matches(r, q) { if (!q) return true; q = q.toLowerCase(); return (r.name || "").toLowerCase().includes(q) || (r.color || "").toLowerCase().includes(q) || (r.breed || "").toLowerCase().includes(q); }
function renderDeck() {
  const q = document.getElementById("search").value.trim();
  let list = state.rabbits.filter(r => matches(r, q));
  if (deckFilter === "bucks") list = list.filter(r => r.sex === "Buck");
  if (deckFilter === "does") list = list.filter(r => r.sex === "Doe");
  if (deckFilter === "pending") list = list.filter(r => r.colorStatus === "predicted");
  const chips = [["all", "All"], ["bucks", "Bucks"], ["does", "Does"], ["pending", "Color to confirm"]];
  view().innerHTML = `<h2>My Deck <span style="font-size:14px;color:var(--muted)">(${state.rabbits.length} cards)</span></h2>
    <div class="sub">Tap a card to open it. Rarity = how uncommon the color is in this deck.</div>
    <div class="chips">${chips.map(([k, l]) => `<button class="chip ${deckFilter === k ? "on" : ""}" data-filter="${k}">${l}</button>`).join("")}</div>
    ${q ? `<div class="info">Showing ${list.length} result${list.length === 1 ? "" : "s"} for “${esc(q)}”</div>` : ""}
    <div class="deckgrid">${list.map(r => `<div class="mini" data-open="${r.id}">${cardHTML(r, { mini: true })}</div>`).join("") || '<div class="info">No rabbits match.</div>'}</div>
    <button class="btn alt block" data-go="share">👀 Show my deck (share preview)</button>`;
}
const COLOR_LIST = ["Fawn", "Sandy", "Black", "Blue", "Chocolate", "Lilac", "White", "REW (Albino white)", "Orange", "Cream", "Steel", "Chinchilla", "Himalayan", "Other"];
function colorOptions(sel) { const list = COLOR_LIST.slice(); if (sel && !list.includes(sel)) list.unshift(sel); return list.map(c => `<option ${c === sel ? "selected" : ""}>${esc(c)}</option>`).join(""); }
function renderCard() {
  const r = byId(route.id); if (!r) { go("deck"); return; }
  const flipped = route.extra === "back";
  const sale = state.sales.find(s => s.rabbit === r.id);
  view().innerHTML = `<button class="back-link" data-go="deck">‹ Back to deck</button>
    <div style="max-width:360px;margin:0 auto">${cardHTML(r, { flipped })}</div>
    <div class="info" style="text-align:center">Tap the card to flip it. Front: photo. Back: stats, genes, lineage.</div>
    ${r.colorStatus === "predicted" ? `<div class="note">This kit's color is <b>predicted</b> from its parents' genes${r.predictedColor ? " (most likely: " + esc(r.predictedColor) + ")" : ""}. Baby coat color can change as kits grow — look at the baby and confirm or correct it.</div>
      <div class="row"><select class="t" id="confirmColor" style="flex:1">${colorOptions(r.color)}</select><button class="btn" id="confirmBtn">Confirm color</button></div>` : ""}
    <div class="row" style="margin-top:10px">
      <button class="btn alt small" data-go="pedigree" data-id="${r.id}">Pedigree</button>
      <button class="btn alt small" data-go="edit" data-id="${r.id}">Edit</button>
      <button class="btn alt small" data-go="breed" data-id="${r.id}">Breed…</button>
      ${r.status !== "sold" ? `<button class="btn alt small" id="sellBtn">Record sale</button>` : `<span class="pill">Sold${sale ? " $" + sale.price + (sale.sample ? " (sample)" : "") : ""}</span>`}
    </div>`;
}

// ---------- entry form ----------
let formPhoto = null;
function rabbitOptions(sel, sex, excludeId) {
  const list = state.rabbits.filter(r => (!sex || r.sex === sex) && r.id !== excludeId);
  return `<option value="">— Unknown —</option>` + list.map(r => `<option value="${r.id}" ${r.id === sel ? "selected" : ""}>${esc(r.name)} (${esc(r.color)}, ${esc(r.breed)})</option>`).join("");
}
function geneSelects(genes, prefix = "g") {
  return `<div class="genes">` + LOCUS_KEYS.map(L => {
    const p = genes ? normPair(L, genes[L]) : null;
    const opts = (v) => `<option value="?">?</option>` + LOCI[L].alleles.map(a => `<option value="${a}" ${v === a ? "selected" : ""}>${a} — ${esc(LOCI[L].labels[a])}</option>`).join("");
    return `<div class="gl">${L}</div><select class="t" id="${prefix}${L}1">${opts(p ? p[0] : "?")}</select><select class="t" id="${prefix}${L}2">${opts(p ? p[1] : "?")}</select>`;
  }).join("") + `</div>`;
}
function readGenes(prefix = "g") {
  const g = {};
  for (const L of LOCUS_KEYS) { g[L] = [document.getElementById(prefix + L + "1").value, document.getElementById(prefix + L + "2").value]; }
  return g;
}
function renderForm() {
  const editing = route.view === "edit" ? byId(route.id) : null;
  const r = editing || { name: "", breed: "Flemish Giant", color: "Fawn", sex: "Buck", birth: "", weight: "", ear: "", health: "", sire: null, dam: null, genes: null };
  formPhoto = r.photo || null;
  view().innerHTML = `<h2>${editing ? "Edit " + esc(r.name) : "Add a Rabbit"}</h2>
    <div class="sub">${editing ? "" : "Fill in what you know. Genes can be left as ? if unknown."}</div>
    <label class="f">Photo</label>
    <div class="photoPick"><div class="prev" id="photoPrev">${formPhoto ? `<img src="${formPhoto}">` : "🐇"}</div>
      <div><input type="file" id="photoInput" accept="image/*" capture="environment"><div class="info">Take a photo or pick one.</div></div></div>
    <label class="f">Name</label><input class="t" id="fName" value="${esc(r.name)}" placeholder="e.g. Harvest King">
    <div class="grid2">
      <div><label class="f">Breed</label><input class="t" id="fBreed" value="${esc(r.breed)}" list="breeds"><datalist id="breeds"><option>Flemish Giant</option><option>Continental Giant</option><option>New Zealand</option><option>Californian</option></datalist></div>
      <div><label class="f">Color</label><select class="t" id="fColor">${colorOptions(r.color)}</select></div>
      <div><label class="f">Sex</label><select class="t" id="fSex"><option ${r.sex === "Buck" ? "selected" : ""}>Buck</option><option ${r.sex === "Doe" ? "selected" : ""}>Doe</option></select></div>
      <div><label class="f">Birth date</label><input class="t" type="date" id="fBirth" value="${esc(r.birth || "")}"></div>
      <div><label class="f">Weight (lb)</label><input class="t" type="number" step="0.1" id="fWeight" value="${esc(r.weight || "")}"></div>
      <div><label class="f">Ear number</label><input class="t" id="fEar" value="${esc(r.ear || "")}"></div>
    </div>
    <label class="f">Health notes</label><textarea class="t" id="fHealth">${esc(r.health || "")}</textarea>
    <h3>Parents (pick from your deck — grandparents link automatically)</h3>
    <div class="grid2">
      <div><label class="f">Sire (buck)</label><select class="t" id="fSire">${rabbitOptions(r.sire, "Buck", r.id)}</select></div>
      <div><label class="f">Dam (doe)</label><select class="t" id="fDam">${rabbitOptions(r.dam, "Doe", r.id)}</select></div>
    </div>
    <div class="info" id="gpPreview"></div>
    <h3>Gene codes (if known)</h3>
    <div class="info">Two copies per gene. ? = unknown. The predictor needs known genes.</div>
    ${geneSelects(r.genes)}
    <button class="btn block" id="saveRabbit">${editing ? "Save changes" : "Save rabbit & make card"}</button>
    ${editing ? `<button class="btn alt block" data-go="card" data-id="${editing.id}">Cancel</button>` : ""}`;
  const upd = () => {
    const s = byId(document.getElementById("fSire").value), d = byId(document.getElementById("fDam").value);
    const n = (x) => x ? x.name : "Unknown";
    document.getElementById("gpPreview").textContent = (s || d) ? `Grandparents: ${n(s && byId(s.sire))} / ${n(s && byId(s.dam))} (sire's side) · ${n(d && byId(d.sire))} / ${n(d && byId(d.dam))} (dam's side)` : "";
  };
  document.getElementById("fSire").onchange = upd; document.getElementById("fDam").onchange = upd; upd();
  document.getElementById("photoInput").onchange = (e) => readPhoto(e.target.files[0], (d) => { formPhoto = d; document.getElementById("photoPrev").innerHTML = `<img src="${d}">`; });
  document.getElementById("saveRabbit").onclick = () => {
    const name = document.getElementById("fName").value.trim(); if (!name) { toast("Please enter a name"); return; }
    const genes = readGenes();
    const data = { name, breed: document.getElementById("fBreed").value.trim(), color: document.getElementById("fColor").value, sex: document.getElementById("fSex").value,
      birth: document.getElementById("fBirth").value, weight: parseFloat(document.getElementById("fWeight").value) || null, ear: document.getElementById("fEar").value.trim(),
      health: document.getElementById("fHealth").value.trim(), sire: document.getElementById("fSire").value || null, dam: document.getElementById("fDam").value || null, genes, photo: formPhoto };
    if (data.sire === (editing && editing.id) || data.dam === (editing && editing.id)) { toast("A rabbit can't be its own parent"); return; }
    if (editing) { Object.assign(editing, data); editing.genesSource = "entered"; if (editing.colorStatus === "predicted") editing.colorStatus = "confirmed"; save(); toast("Saved"); go("card", editing.id); }
    else { const nr = Object.assign({ id: uid("r"), sample: false, status: "active", colorStatus: "confirmed", genesSource: "entered" }, data); state.rabbits.push(nr); save(); toast("Card created"); go("card", nr.id); }
  };
}
function readPhoto(file, cb) {
  if (!file) return; const img = new Image(); const url = URL.createObjectURL(file);
  img.onload = () => { const max = 640; const sc = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); cb(c.toDataURL("image/jpeg", 0.82)); };
  img.src = url;
}

// ---------- breeding predictor ----------
let breedPick = { buck: null, doe: null, preview: null, saved: false };
function frac(p) { const den = [1, 2, 3, 4, 8, 16, 32, 64]; for (const dd of den) { const n = p * dd; if (Math.abs(n - Math.round(n)) < 1e-9) { const nn = Math.round(n); return nn === dd ? "" : ` (${nn} in ${dd})`; } } return ""; }
function pct(p) { const x = p * 100; return (Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : x.toFixed(1)) + "%"; }
function oddsHTML(outcomes) { return `<div class="odds">${outcomes.map(o => `<div class="o"><div class="ol"><span>${esc(o.name)}</span><b>${pct(o.p)}${frac(o.p)}</b></div><div class="bar"><i style="width:${o.p * 100}%"></i></div></div>`).join("")}</div>`; }
function renderBreed() {
  if (route.id && byId(route.id)) { const r = byId(route.id); if (r.sex === "Buck") breedPick.buck = r.id; else if (r.sex === "Doe") breedPick.doe = r.id; route.id = null; }
  const bucks = state.rabbits.filter(r => r.sex === "Buck"), does = state.rabbits.filter(r => r.sex === "Doe");
  if (!breedPick.buck || !byId(breedPick.buck)) breedPick.buck = (bucks.find(b => b.id === "harvest") || bucks[0] || {}).id;
  if (!breedPick.doe || !byId(breedPick.doe)) breedPick.doe = (does.find(d => d.id === "honey") || does[0] || {}).id;
  const b = byId(breedPick.buck), d = byId(breedPick.doe);
  const pickHTML = (r, role) => `<div><label class="f">${role}</label><select class="t" data-pick="${role}">${(role === "Buck" ? bucks : does).map(x => `<option value="${x.id}" ${r && x.id === r.id ? "selected" : ""}>${esc(x.name)} — ${esc(x.color)}</option>`).join("")}</select>
     <div class="pickcard" style="margin-top:6px">${r ? `<img src="${photoSrc(r)}"><div class="cap">${esc(r.name)}<br><span style="font-family:monospace;font-size:10px">${geneCode(r)}</span></div>` : ""}</div></div>`;
  let odds = "";
  if (b && d) {
    const pred = predictOffspring(b, d);
    if (!pred.ok) odds = `<div class="note">Can't predict yet — gene codes missing for: ${esc(pred.missing.join(", "))}. Edit the rabbit to add genes.</div>`;
    else {
      const ab = ancestors(b, 4), ad = ancestors(d, 4);
      const related = ab.has(d.id) || ad.has(b.id) || [...ab].some(a => ad.has(a));
      odds = `<h3>Predicted baby colors</h3>${oddsHTML(pred.outcomes)}
      <div class="info">Odds are averages across many kits, from the parents' gene codes (A, B, C, D, E). Color names can differ by breed.</div>
      ${related ? '<div class="note">These two are related (share family within 4 generations). Line breeding is common, but watch health.</div>' : ""}
      <div class="box"><b style="color:var(--gold2)">Goal helper</b><div class="row" style="margin-top:6px"><span>I want:</span><select class="t" id="goalSel" style="flex:1">${goalOptions(pred)}</select></div><div id="goalOut" class="info"></div>
        <button class="btn alt small" id="suggestBtn">Suggest best pairs for this goal</button><div id="suggestOut"></div></div>
      <button class="btn block" id="breedBtn">💞 Breed this pair (preview litter)</button>
      <div id="previewArea">${breedPick.preview ? previewHTML(b, d) : ""}</div>`;
    }
  }
  view().innerHTML = `<h2>Breeding Predictor</h2><div class="sub">Pick a buck and a doe to see the baby color odds.</div>
    <div class="pair">${pickHTML(b, "Buck")}<div class="x">×</div>${pickHTML(d, "Doe")}</div>${odds}`;
  document.querySelectorAll("[data-pick]").forEach(s => s.onchange = () => { if (s.dataset.pick === "Buck") breedPick.buck = s.value; else breedPick.doe = s.value; breedPick.preview = null; renderBreed(); });
  const bb = document.getElementById("breedBtn"); if (bb) bb.onclick = () => { breedPick.preview = makePreview(b, d); breedPick.saved = false; renderBreed(); document.getElementById("previewArea").scrollIntoView({ behavior: "smooth" }); };
  const gs = document.getElementById("goalSel"); if (gs) { const updGoal = () => { const pred = predictOffspring(b, d); const o = pred.outcomes.find(x => x.name === gs.value); document.getElementById("goalOut").textContent = o ? `${b.name} × ${d.name}: ${pct(o.p)} chance of ${o.name} kits.` : `${b.name} × ${d.name} are not predicted to make ${gs.value}.`; }; gs.onchange = updGoal; updGoal(); }
  const sb = document.getElementById("suggestBtn"); if (sb) sb.onclick = () => suggestPairs(gs.value);
}
function goalOptions(pred) { const names = new Set(pred.outcomes.map(o => o.name)); ["Fawn (orange agouti)", "Chestnut agouti (Sandy)", "Black (self)", "Blue (self)"].forEach(n => names.add(n)); return [...names].map(n => `<option>${esc(n)}</option>`).join(""); }
function suggestPairs(goal) {
  const bucks = state.rabbits.filter(r => r.sex === "Buck" && genesKnown(r)), does = state.rabbits.filter(r => r.sex === "Doe" && genesKnown(r));
  const res = [];
  for (const b of bucks) for (const d of does) { const p = predictOffspring(b, d); const o = p.outcomes.find(x => x.name === goal); if (o && o.p > 0) res.push({ b, d, p: o.p }); }
  res.sort((x, y) => y.p - x.p);
  document.getElementById("suggestOut").innerHTML = res.length ? res.slice(0, 5).map(x => `<div class="item" data-pair-b="${x.b.id}" data-pair-d="${x.d.id}"><div class="grow"><div class="t1">${esc(x.b.name)} × ${esc(x.d.name)}</div><div class="t2">${pct(x.p)} ${esc(goal)}</div></div></div>`).join("") : `<div class="info">No pair in your deck is predicted to make ${esc(goal)}.</div>`;
}
function makePreview(b, d) {
  const pred = predictOffspring(b, d); if (!pred.ok) return null;
  const N = 6; const raw = pred.outcomes.map(o => ({ o, x: o.p * N }));
  raw.forEach(r => r.n = Math.floor(r.x)); let left = N - raw.reduce((s, r) => s + r.n, 0);
  raw.slice().sort((a, c) => (c.x - c.n) - (a.x - a.n)).forEach(r => { if (left > 0) { r.n++; left--; } });
  const kits = []; raw.forEach(r => { for (let i = 0; i < r.n; i++) kits.push({ color: r.o.name, p: r.o.p, genes: likelyGenotypeFor(pred, r.o.name) }); });
  return { kits, sire: b.id, dam: d.id };
}
function previewHTML(b, d) {
  const pv = breedPick.preview; if (!pv) return "";
  const breed = b.breed === d.breed ? b.breed : b.breed + " × " + d.breed;
  return `<h3>Preview litter <span class="pill sample">hypothetical — not born</span></h3>
    <div class="info">6 possible kits, counted to match the odds. Real litters vary.</div>
    <div class="previewgrid">${pv.kits.map((k, i) => { const fake = { id: "pv" + i, name: "Kit " + (i + 1), breed, color: k.color.replace(/ \(.*\)/, ""), sex: "", birth: "", genes: k.genes, sire: b.id, dam: d.id, colorStatus: "predicted", genesSource: "predicted", photo: null, sample: false }; return `<div>${cardHTML(fake, { mini: true })}<div class="info" style="text-align:center">${esc(k.color)} · ${pct(k.p)} odds</div></div>`; }).join("")}</div>
    ${breedPick.saved ? '<div class="note">Saved as a planned litter. Find it under Litters.</div>' : '<button class="btn alt block" id="savePlan">Save as planned litter</button>'}`;
}

// ---------- litters ----------
function litterTitle(l) { const s = byId(l.sire), d = byId(l.dam); return `${s ? s.name : "?"} × ${d ? d.name : "?"}`; }
function renderLitters() {
  const list = state.litters.slice().sort((a, b) => String(b.born || b.bred).localeCompare(String(a.born || a.bred)));
  view().innerHTML = `<h2>Litters</h2><button class="btn block" id="newLitter">➕ Record a litter</button>
    ${list.map(l => `<div class="item" data-litter="${l.id}"><div class="th">🐇</div><div class="grow"><div class="t1">${esc(litterTitle(l))} ${l.sample ? '<span class="pill sample">sample</span>' : ""}${l.planned ? '<span class="pill">planned</span>' : ""}</div>
      <div class="t2">Bred ${fmtDate(l.bred)} · Born ${l.born ? fmtDate(l.born) : "not yet"}</div><div>${(l.kits || []).map(k => `<span class="pill">${esc(k.color)} × ${k.count}</span>`).join("")}${(l.kitIds || []).length ? `<span class="pill ok">${l.kitIds.length} carded</span>` : ""}</div></div></div>`).join("")}
    <div id="litterForm"></div>`;
  document.getElementById("newLitter").onclick = () => showLitterForm();
}
function showLitterForm() {
  const bucks = state.rabbits.filter(r => r.sex === "Buck"), does = state.rabbits.filter(r => r.sex === "Doe");
  document.getElementById("litterForm").innerHTML = `<div class="box"><h3 style="margin-top:0">New litter</h3>
    <div class="grid2"><div><label class="f">Buck</label><select class="t" id="lBuck">${bucks.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select></div>
    <div><label class="f">Doe</label><select class="t" id="lDoe">${does.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join("")}</select></div>
    <div><label class="f">Bred date</label><input class="t" type="date" id="lBred"></div><div><label class="f">Birth date</label><input class="t" type="date" id="lBorn"></div>
    <div><label class="f">Born alive</label><input class="t" type="number" id="lAlive"></div><div><label class="f">Weaned</label><input class="t" type="number" id="lWean"></div></div>
    <label class="f">Kit colors and counts</label><div id="kitCounts"><div class="row kitc"><select class="t kc" style="flex:1">${colorOptions("Fawn")}</select><input class="t kn" type="number" value="1" style="width:80px"></div></div>
    <button class="btn alt small" id="addColor" style="margin-top:6px">+ another color</button>
    <button class="btn block" id="saveLitter">Save litter</button></div>`;
  document.getElementById("addColor").onclick = () => { const d = document.createElement("div"); d.className = "row kitc"; d.style.marginTop = "6px"; d.innerHTML = `<select class="t kc" style="flex:1">${colorOptions("Sandy")}</select><input class="t kn" type="number" value="1" style="width:80px">`; document.getElementById("kitCounts").appendChild(d); };
  document.getElementById("saveLitter").onclick = () => {
    const kits = [...document.querySelectorAll(".kitc")].map(r => ({ color: r.querySelector(".kc").value, count: parseInt(r.querySelector(".kn").value) || 0 })).filter(k => k.count > 0);
    const born = document.getElementById("lBorn").value;
    const l = { id: uid("L"), sire: document.getElementById("lBuck").value, dam: document.getElementById("lDoe").value, bred: document.getElementById("lBred").value, born, kits, born_alive: parseInt(document.getElementById("lAlive").value) || kits.reduce((s, k) => s + k.count, 0), weaned: parseInt(document.getElementById("lWean").value) || 0, kitIds: [], planned: !born };
    state.litters.push(l); save(); toast("Litter saved"); go("litter", l.id);
  };
  document.getElementById("litterForm").scrollIntoView({ behavior: "smooth" });
}
function renderLitter() {
  const l = state.litters.find(x => x.id === route.id); if (!l) { go("litters"); return; }
  const s = byId(l.sire), d = byId(l.dam);
  const pred = s && d ? predictOffspring(s, d) : { ok: false };
  const total = (l.kits || []).reduce((a, k) => a + k.count, 0);
  const kitCards = (l.kitIds || []).map(byId).filter(Boolean);
  view().innerHTML = `<button class="back-link" data-go="litters">‹ All litters</button><h2>Litter: ${esc(litterTitle(l))} ${l.sample ? '<span class="pill sample">sample</span>' : ""}</h2>
    <div class="box"><div class="kv"><span>Buck</span><span>${s ? esc(s.name) + " (" + esc(s.color) + ")" : "?"}</span></div><div class="kv"><span>Doe</span><span>${d ? esc(d.name) + " (" + esc(d.color) + ")" : "?"}</span></div>
      <div class="kv"><span>Bred</span><span>${fmtDate(l.bred)}</span></div><div class="kv"><span>Born</span><span>${l.born ? fmtDate(l.born) : "not yet (planned)"}</span></div>
      <div class="kv"><span>Born alive / weaned</span><span>${l.born_alive ?? "—"} / ${l.weaned ?? "—"}</span></div>
      <div class="kv"><span>Kit colors</span><span>${(l.kits || []).map(k => esc(k.color) + " × " + k.count).join(", ") || "—"}</span></div>
      ${l.notes ? `<div class="info">${esc(l.notes)}</div>` : ""}</div>
    ${pred.ok ? `<h3>Predicted vs. actual</h3><div class="odds">${pred.outcomes.map(o => { const short = o.name.replace(/ \(.*\)/, ""); const act = (l.kits || []).filter(k => colorKey(k.color) === colorKey(short)).reduce((a, k) => a + k.count, 0); return `<div class="o"><div class="ol"><span>${esc(o.name)}</span><b>${pct(o.p)} predicted${l.born ? " · " + act + " of " + total + " born" : ""}</b></div><div class="bar"><i style="width:${o.p * 100}%"></i></div></div>`; }).join("")}</div>` : ""}
    ${l.born ? `<button class="btn block" data-go="kits" data-id="${l.id}">📷 Add baby cards (photo each kit)</button>` : `<div class="note">Planned litter. When the kits are born, add the birth date to add baby cards.</div>
      <div class="row"><input class="t" type="date" id="bornDate" style="flex:1"><button class="btn alt" id="markBorn">Kits born</button></div>`}
    <h3>Kit cards (${kitCards.length})</h3>
    <div class="deckgrid">${kitCards.map(r => `<div class="mini" data-open="${r.id}">${cardHTML(r, { mini: true })}</div>`).join("") || '<div class="info">No kit cards yet.</div>'}</div>`;
  const mb = document.getElementById("markBorn"); if (mb) mb.onclick = () => { const dt = document.getElementById("bornDate").value; if (!dt) { toast("Pick the birth date"); return; } l.born = dt; l.planned = false; save(); renderLitter(); };
}

// ---------- new kit card flow ----------
let kitDrafts = [];
function renderKits() {
  const l = state.litters.find(x => x.id === route.id); if (!l) { go("litters"); return; }
  const s = byId(l.sire), d = byId(l.dam);
  const pred = s && d ? predictOffspring(s, d) : { ok: false, missing: [] };
  const already = (l.kitIds || []).length;
  const total = (l.kits || []).reduce((a, k) => a + k.count, 0) || l.born_alive || 1;
  if (kitDrafts._litter !== l.id) { kitDrafts = []; kitDrafts._litter = l.id; for (let i = already; i < total; i++) kitDrafts.push({ photo: null, color: null, sex: "", name: "", saved: false }); }
  const top = pred.ok ? pred.outcomes[0] : null;
  const gp = [s && byId(s.sire), s && byId(s.dam), d && byId(d.sire), d && byId(d.dam)];
  const nm = (x) => x ? esc(x.name) : "Unknown";
  view().innerHTML = `<button class="back-link" data-go="litter" data-id="${l.id}">‹ Back to litter</button><h2>New baby cards</h2>
    <div class="sub">Litter ${esc(litterTitle(l))}, born ${fmtDate(l.born)}</div>
    <div class="box"><b style="color:var(--gold2)">Predicted from parents' genes</b>${pred.ok ? oddsHTML(pred.outcomes) : `<div class="note">Parent genes missing (${esc((pred.missing || []).join(", "))}). Pick each kit's color yourself.</div>`}
      <div class="info">Auto-linked: Sire ${nm(s)} · Dam ${nm(d)}<br>Grandparents: ${gp.map(nm).join(", ")}</div></div>
    <div class="note">The app does <b>not</b> read color from the photo. It fills in the most likely color from the parents' genes. Baby coat color can change as kits grow, so check each baby and confirm or correct the color now or later.</div>
    ${kitDrafts.map((k, i) => kitRow(k, i, pred, top, l, s, d)).join("") || '<div class="info">All kits in this litter already have cards.</div>'}
    <button class="btn alt block" id="addKitSlot">+ Add another kit</button>`;
  bindKitRows(l, s, d, pred);
}
function kitRow(k, i, pred, top, l, s, d) {
  if (k.saved) { const r = byId(k.saved); return `<div class="kitrow"><b style="color:var(--gold2)">Kit ${i + 1}: ${esc(r ? r.name : "")}</b> <span class="pill ok">card created</span> ${r && r.colorStatus === "predicted" ? '<span class="pill warn">color predicted — confirm later</span>' : '<span class="pill ok">color confirmed</span>'} <button class="btn alt small" data-open="${k.saved}">Open card</button></div>`; }
  const chosen = k.color || (top ? top.name : "");
  const opts = pred.ok ? pred.outcomes.map(o => `<option ${o.name === chosen ? "selected" : ""}>${esc(o.name)}</option>`).join("") + COLOR_LIST.filter(c => !pred.outcomes.some(o => o.name === c)).map(c => `<option ${c === chosen ? "selected" : ""}>${esc(c)}</option>`).join("") : colorOptions(chosen || "Fawn");
  const breed = s && d ? (s.breed === d.breed ? s.breed : s.breed + " × " + d.breed) : "";
  const fake = { id: "kd" + i, name: k.name || "Kit " + (i + 1), breed, color: (chosen || "?").replace(/ \(.*\)/, ""), sex: k.sex, birth: l.born, genes: pred.ok && chosen ? likelyGenotypeFor(pred, chosen) : null, sire: l.sire, dam: l.dam, colorStatus: k.confirmed ? "confirmed" : "predicted", genesSource: "predicted", photo: k.photo, weight: null, ear: "" };
  return `<div class="kitrow" data-kit="${i}"><b style="color:var(--gold2)">Kit ${i + 1}</b>
    <div class="grid2" style="margin-top:6px"><div>
      <div class="photoPick"><div class="prev" id="kp${i}">${k.photo ? `<img src="${k.photo}">` : "📷"}</div></div>
      <input type="file" accept="image/*" capture="environment" data-kphoto="${i}" style="width:100%;margin-top:6px;font-size:12px">
      <label class="f">Name</label><input class="t" data-kname="${i}" value="${esc(k.name)}" placeholder="Kit ${i + 1}">
      <label class="f">Sex (if known)</label><select class="t" data-ksex="${i}"><option value="">?</option><option ${k.sex === "Buck" ? "selected" : ""}>Buck</option><option ${k.sex === "Doe" ? "selected" : ""}>Doe</option></select>
      <label class="f">Color</label><select class="t" data-kcolor="${i}">${opts}</select>
      <div class="info">${k.confirmed ? '<span class="pill ok">confirmed by you</span>' : `<span class="pill warn">predicted${top ? ": " + esc(top.name) : ""}</span>`}</div>
      <label class="row" style="font-size:13px;margin-top:6px"><input type="checkbox" data-kconf="${i}" ${k.confirmed ? "checked" : ""}> I checked this baby — color is right</label>
    </div><div>${cardHTML(fake, { mini: true })}</div></div>
    <button class="btn block" data-ksave="${i}">Create card for kit ${i + 1}</button></div>`;
}
function bindKitRows(l, s, d, pred) {
  document.querySelectorAll("[data-kphoto]").forEach(inp => inp.onchange = (e) => { const i = +inp.dataset.kphoto; readPhoto(e.target.files[0], (dd) => { kitDrafts[i].photo = dd; renderKits(); }); });
  document.querySelectorAll("[data-kname]").forEach(inp => inp.oninput = () => { kitDrafts[+inp.dataset.kname].name = inp.value; });
  document.querySelectorAll("[data-ksex]").forEach(inp => inp.onchange = () => { kitDrafts[+inp.dataset.ksex].sex = inp.value; renderKits(); });
  document.querySelectorAll("[data-kcolor]").forEach(inp => inp.onchange = () => { const i = +inp.dataset.kcolor; kitDrafts[i].color = inp.value; kitDrafts[i].confirmed = true; renderKits(); });
  document.querySelectorAll("[data-kconf]").forEach(inp => inp.onchange = () => { kitDrafts[+inp.dataset.kconf].confirmed = inp.checked; renderKits(); });
  document.querySelectorAll("[data-ksave]").forEach(btn => btn.onclick = () => {
    const i = +btn.dataset.ksave; const k = kitDrafts[i];
    const top = pred.ok ? pred.outcomes[0].name : "";
    const colorFull = k.color || top || "Unknown";
    let genes = pred.ok ? likelyGenotypeFor(pred, colorFull) : null;
    let geneNote = genes ? "predicted from parents" : "unknown";
    if (pred.ok && !genes) { const o = pred.outcomes.find(x => colorKey(x.name) === colorKey(colorFull)); if (o) { genes = likelyGenotypeFor(pred, o.name); geneNote = "predicted from parents"; } else geneNote = "unknown (color differs from prediction)"; }
    const r = { id: uid("k"), name: (k.name || "").trim() || `${s ? s.name : "Litter"} kit ${i + 1}`, breed: s && d ? (s.breed === d.breed ? s.breed : s.breed + " × " + d.breed) : "", color: colorFull.replace(/ \(.*\)/, ""),
      sex: k.sex || "", birth: l.born, weight: null, ear: "", health: "", photo: k.photo, sire: l.sire, dam: l.dam, genes: genes || G(["?","?"],["?","?"],["?","?"],["?","?"],["?","?"]),
      genesSource: geneNote, colorStatus: k.confirmed ? "confirmed" : "predicted", predictedColor: top ? top.replace(/ \(.*\)/, "") : "", status: "active", sample: false, litter: l.id };
    state.rabbits.push(r); l.kitIds = l.kitIds || []; l.kitIds.push(r.id); k.saved = r.id; save(); toast("Card created for " + r.name); renderKits();
  });
  document.getElementById("addKitSlot").onclick = () => { kitDrafts.push({ photo: null, color: null, sex: "", name: "", saved: false }); renderKits(); };
}

// ---------- pedigree ----------
function renderPedigree() {
  const r = byId(route.id) || state.rabbits.find(x => x.id === "sunny") || state.rabbits[0];
  const ped = pedigree(r);
  const node = (x, role) => x ? `<div class="pnode ${x.sex === "Doe" ? "doe" : ""} link" data-ped="${x.id}"><div class="pn">${esc(x.name)}</div><div class="pd">${esc(role)}</div><div class="pd">${esc(x.color || "")}${x.ear ? " · " + esc(x.ear) : ""}</div><div class="pd">${weightStr(x.weight)}</div></div>` : `<div class="pnode unknown"><div class="pn">Unknown</div><div class="pd">${esc(role)}</div></div>`;
  const heads = ["Rabbit", "Parents", "Grandparents", "Great-grandparents"];
  let cells = "";
  heads.forEach((h, c) => { cells += `<div class="phead" style="grid-column:${c + 1};grid-row:1">${h}</div>`; });
  const gpRoles = ["Sire's sire", "Sire's dam", "Dam's sire", "Dam's dam"];
  cells += `<div style="grid-column:1;grid-row:2/10;align-self:center">${node(r, r.sex)}</div>`;
  ped[1].forEach((x, i) => { cells += `<div style="grid-column:2;grid-row:${2 + i * 4}/span 4;align-self:center">${node(x, i === 0 ? "Sire" : "Dam")}</div>`; });
  ped[2].forEach((x, i) => { cells += `<div style="grid-column:3;grid-row:${2 + i * 2}/span 2;align-self:center">${node(x, gpRoles[i])}</div>`; });
  ped[3].forEach((x, i) => { cells += `<div style="grid-column:4;grid-row:${2 + i};align-self:center">${node(x, "Great-grandparent")}</div>`; });
  const filled = ped.flat().filter(Boolean).length - 1;
  view().innerHTML = `<button class="back-link" data-go="card" data-id="${r.id}">‹ Back to card</button><h2>Pedigree: ${esc(r.name)}</h2>
    <div class="sub">3-generation pedigree (ARBA style: 2 parents, 4 grandparents, 8 great-grandparents). ${filled} of 14 ancestors on record. Tap a name to open it. Gold = buck, pink = doe.</div>
    <div class="row"><label style="font-size:13px;color:var(--muted)">Rabbit:</label><select class="t" id="pedSel" style="flex:1">${state.rabbits.map(x => `<option value="${x.id}" ${x.id === r.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></div>
    <div class="ped" style="margin-top:10px"><div class="pedgrid">${cells}</div></div>
    <div class="box"><div class="kv"><span>Breed</span><span>${esc(r.breed)}</span></div><div class="kv"><span>Variety (color)</span><span>${esc(r.color)}</span></div><div class="kv"><span>Ear no.</span><span>${esc(r.ear || "—")}</span></div><div class="kv"><span>Weight</span><span>${weightStr(r.weight)}</span></div><div class="kv"><span>Genes</span><span style="font-family:monospace">${geneCode(r)}</span></div></div>`;
  document.getElementById("pedSel").onchange = (e) => go("pedigree", e.target.value);
}

// ---------- family tree ----------
function renderTree() {
  const gens = {}; let maxG = 0;
  state.rabbits.forEach(r => { const g = generationOf(r); (gens[g] = gens[g] || []).push(r); maxG = Math.max(maxG, g); });
  const labels = ["Founders / oldest", "Children", "Grandchildren", "Great-grandchildren", "Generation 5", "Generation 6"];
  let html = "";
  for (let g = 0; g <= maxG; g++) {
    html += `<div class="tgen"><div class="gh">${labels[g] || "Gen " + (g + 1)}</div>${(gens[g] || []).map(r => `<div class="tnode ${r.sex === "Doe" ? "doe" : ""}" data-open="${r.id}"><div class="th"><img src="${photoSrc(r)}"></div><div><div class="tn">${esc(r.name)}</div><div class="tc">${esc(r.color)} · ${r.sex === "Buck" ? "♂" : r.sex === "Doe" ? "♀" : "?"}</div><div class="tp">${r.sire || r.dam ? "from " + esc((byId(r.sire) || {}).name || "?") + " × " + esc((byId(r.dam) || {}).name || "?") : "parents unknown"}</div></div></div>`).join("")}</div>`;
  }
  view().innerHTML = `<h2>Family Tree</h2><div class="sub">Whole herd by generation. Each rabbit shows its parents. Swipe sideways for later generations. Tap a rabbit to open its card.</div>
    <div class="tree"><div class="treecol">${html}</div></div>
    <h3>Family lines (litters)</h3>
    ${state.litters.filter(l => l.born).map(l => { const kids = state.rabbits.filter(r => r.sire === l.sire && r.dam === l.dam); return `<div class="box"><b style="color:var(--gold2)">${esc(litterTitle(l))}</b> <span class="info">born ${fmtDate(l.born)}</span><div>${kids.map(k => `<span class="pill" data-open="${k.id}">${esc(k.name)} (${esc(k.color)})</span>`).join("") || '<span class="info">no kit cards yet</span>'}</div></div>`; }).join("")}`;
}

// ---------- sales ----------
function renderSales() {
  const total = state.sales.reduce((s, x) => s + Number(x.price || 0), 0);
  const avail = state.rabbits.filter(r => r.status !== "sold");
  view().innerHTML = `<h2>Sales</h2><div class="sub">Prices are whatever you enter. Sample prices are marked.</div>
    <div class="box"><div class="grid2"><div><label class="f">Rabbit</label><select class="t" id="sRabbit">${avail.map(r => `<option value="${r.id}" ${r.id === route.id ? "selected" : ""}>${esc(r.name)} (${esc(r.color)})</option>`).join("")}</select></div>
      <div><label class="f">Price ($)</label><input class="t" type="number" id="sPrice" placeholder="0"></div>
      <div><label class="f">Date</label><input class="t" type="date" id="sDate"></div><div><label class="f">Buyer (optional)</label><input class="t" id="sBuyer"></div></div>
      <button class="btn block" id="saveSale">Record sale</button></div>
    <table class="sales"><tr><th>Rabbit</th><th>Date</th><th>Price</th><th>Buyer</th></tr>${state.sales.map(s => { const r = byId(s.rabbit); return `<tr><td>${r ? esc(r.name) : "?"}</td><td>${fmtDate(s.date)}</td><td>$${Number(s.price).toFixed(0)} ${s.sample ? '<span class="pill sample">sample</span>' : ""}</td><td>${esc(s.buyer || "")}</td></tr>`; }).join("")}</table>
    <div class="info">Total recorded: $${total.toFixed(0)}${state.sales.some(s => s.sample) ? " (includes sample prices)" : ""}</div>`;
  document.getElementById("saveSale").onclick = () => {
    const rid = document.getElementById("sRabbit").value; const price = parseFloat(document.getElementById("sPrice").value);
    if (!rid || isNaN(price)) { toast("Pick a rabbit and enter a price"); return; }
    state.sales.push({ id: uid("S"), rabbit: rid, price, date: document.getElementById("sDate").value, buyer: document.getElementById("sBuyer").value.trim(), sample: false });
    const r = byId(rid); if (r) r.status = "sold"; save(); toast("Sale recorded"); renderSales();
  };
}

// ---------- share preview ----------
function renderShare() {
  const list = state.rabbits;
  const colors = {}; list.forEach(r => { colors[r.color] = (colors[r.color] || 0) + 1; });
  view().innerHTML = `<button class="back-link" data-go="deck">‹ Back to deck</button>
   <div class="sharehead"><div class="big">♛ My Rabbit Deck</div><div class="info">${list.length} cards · ${Object.entries(colors).map(([c, n]) => esc(c) + " " + n).join(" · ")}</div>
   <div class="note" style="margin-bottom:0">Share preview only — no accounts yet and nothing is posted or sent. In the real app, other breeders could view this page.</div></div>
   <div class="deckgrid">${list.map(r => `<div class="mini" data-open="${r.id}">${cardHTML(r, { mini: true })}</div>`).join("")}</div>`;
}

function renderMore() {
  view().innerHTML = `<h2>More</h2>
    <button class="btn alt block" data-go="sales">💲 Sale records</button>
    <button class="btn alt block" data-go="share">👀 Share deck preview</button>
    <button class="btn alt block" data-go="pedigree" data-id="sunny">📜 Pedigree</button>
    <button class="btn alt block" data-go="tree">🌳 Family tree</button>
    <div class="box"><h3 style="margin-top:0">Color gene guide</h3><div class="info">A pattern · B black/chocolate · C full color to albino · D dilute · E extension. Fawn (Flemish) = agouti + ee. Two carriers (Ee × Ee) ≈ 25% fawn; Ee × ee ≈ 50%; ee × ee = 100%.</div></div>
    <button class="btn alt block" id="resetBtn">↺ Reset to sample data</button>`;
  document.getElementById("resetBtn").onclick = () => { state = sampleState(); save(); kitDrafts = []; toast("Sample data restored"); go("deck"); render(); };
}

// ---------- global events ----------
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-go],[data-open],[data-filter],[data-litter],[data-ped],[data-pair-b],[data-card],#sellBtn,#confirmBtn,#savePlan");
  if (!t) return;
  if (t.id === "sellBtn") { go("sales", route.id); return; }
  if (t.id === "confirmBtn") { const r = byId(route.id); r.color = document.getElementById("confirmColor").value.replace(/ \(.*\)/, ""); r.colorStatus = "confirmed"; save(); toast("Color confirmed"); renderCard(); return; }
  if (t.id === "savePlan") { const pv = breedPick.preview; state.litters.push({ id: uid("L"), sire: pv.sire, dam: pv.dam, bred: "", born: "", kits: [], planned: true, kitIds: [], notes: "Planned from breeding predictor" }); save(); breedPick.saved = true; renderBreed(); return; }
  if (t.dataset.filter) { deckFilter = t.dataset.filter; renderDeck(); return; }
  if (t.dataset.litter) { go("litter", t.dataset.litter); return; }
  if (t.dataset.ped) { go("pedigree", t.dataset.ped); return; }
  if (t.dataset.pairB) { breedPick.buck = t.dataset.pairB; breedPick.doe = t.dataset.pairD; breedPick.preview = null; renderBreed(); window.scrollTo(0, 0); return; }
  const openEl = e.target.closest("[data-open]");
  if (openEl && !(t.dataset.go || t.dataset.litter || t.dataset.ped)) { go("card", openEl.dataset.open); return; }
  if (t.dataset.open) { go("card", t.dataset.open); return; }
  if (t.dataset.go) {
    if (t.dataset.go === "breed" && t.dataset.id) { const r = byId(t.dataset.id); breedPick.preview = null; if (r) { if (r.sex === "Buck") breedPick.buck = r.id; else if (r.sex === "Doe") breedPick.doe = r.id; } go("breed"); return; }
    go(t.dataset.go, t.dataset.id); return;
  }
  if (t.dataset.card && route.view === "card" && t.closest("main")) { t.querySelector(".card").classList.toggle("flipped"); }
});
document.getElementById("search").addEventListener("input", () => { if (route.view !== "deck") go("deck"); else renderDeck(); });
document.querySelectorAll("#tabbar button").forEach(b => b.onclick = () => { if (b.dataset.go === "deck") document.getElementById("search").value = ""; go(b.dataset.go); });

parseHash(); render();
