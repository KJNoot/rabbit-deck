// ---------- pedigree-aware gene estimates (pedigree-odds) ----------
// For each locus, estimate a rabbit's genotype distribution from:
//  - its own entered genes (if known, nothing else changes what it passes on)
//  - its own color (phenotype rules out some genotypes)
//  - its parents' estimated genotypes (parents, grandparents, great-grandparents... up the tree)
//  - its past litters / offspring (a recessive-colored kit proves both parents carry that gene)

function genoKey(p) { return p[0] + "|" + p[1]; }
function genoFromKey(k) { return k.split("|"); }
function allGenotypes(L) {
  const a = LOCI[L].alleles, out = [];
  for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j++) out.push(normPair(L, [a[i], a[j]]));
  return out;
}
function distFromAllowed(list) { const d = {}; list.forEach(g => d[genoKey(g)] = 1 / list.length); return d; }
function distNorm(d) { let s = 0; for (const k in d) s += d[k]; if (s <= 0) return null; const o = {}; for (const k in d) if (d[k] > 0) o[k] = d[k] / s; return o; }
function distEq(a, b) { if (!a || !b) return a === b; const ks = new Set([...Object.keys(a), ...Object.keys(b)]); for (const k of ks) if (Math.abs((a[k] || 0) - (b[k] || 0)) > 1e-9) return false; return true; }

function phenoAllowed(r, L) {
  const all = allGenotypes(L);
  const col = String(r.color || "").toLowerCase();
  if (!col || col === "?") return all;
  const isWhite = (/\bwhite\b|rew|albino/.test(col)) && !/broken/.test(col);
  const himi = col.includes("himalayan");
  const isFawn = col.includes("fawn");
  const isOrange = col.includes("orange") || col.includes("red");
  const diluteCol = /\bblue\b|lilac|cream|opal/.test(col);
  const chocCol = col.includes("chocolate") || col.includes("lilac");
  const agoutiCol = isFawn || col.includes("sandy") || col.includes("chestnut") || col.includes("agouti") || col.includes("opal") || col.includes("chinchilla");
  const selfCol = /\bblack\b|\bblue\b|chocolate|lilac/.test(col) && !agoutiCol;
  if (L === "C") {
    if (/\brew\b|albino/.test(col)) return all.filter(g => g[0] === "c");
    if (himi) return all.filter(g => g[0] === "ch");
    return all.filter(g => g[0] !== "c" && g[0] !== "ch");
  }
  if (isWhite || himi) return all;
  if (L === "E") {
    if (isFawn || isOrange || col.includes("cream")) return all.filter(g => g[0] === "e" && g[1] === "e");
    if (col.includes("steel")) return all.filter(g => g[0] === "Es");
    return all.filter(g => !(g[0] === "e" && g[1] === "e") && g[0] !== "Es");
  }
  if (L === "D") {
    if (diluteCol) return all.filter(g => g[0] === "d");
    return all.filter(g => g[0] === "D");
  }
  if (L === "B") {
    if (chocCol) return all.filter(g => g[0] === "b");
    if (/\bblack\b|\bblue\b/.test(col)) return all.filter(g => g[0] === "B");
    return all;
  }
  if (L === "A") {
    if (agoutiCol && !col.includes("tan")) return all.filter(g => g[0] === "A");
    if (selfCol) return all.filter(g => g[0] === "a");
    return all;
  }
  return all;
}

function kitProvesRecessive(color, L) {
  const col = String(color || "").toLowerCase();
  if (!col) return null;
  const isWhite = /\brew\b|albino/.test(col);
  if (L === "C") return isWhite ? "c" : null;
  if (isWhite) return null;
  if (L === "E") return (col.includes("fawn") || col.includes("orange") || col.includes("cream")) ? "e" : null;
  if (L === "D") return (/\bblue\b|lilac|cream|opal/.test(col)) ? "d" : null;
  if (L === "B") return (col.includes("chocolate") || col.includes("lilac")) ? "b" : null;
  if (L === "A") return (/\bblack\b|\bblue\b|chocolate|lilac/.test(col) && !col.includes("agouti") && !col.includes("sandy")) ? "a" : null;
  return null;
}

function ownGenes(r, L) { return r && r.genes ? normPair(L, r.genes[L]) : null; }

function offspringEvidence(r) {
  const out = [];
  state.rabbits.forEach(k => { if (k.id !== r.id && (k.sire === r.id || k.dam === r.id)) out.push({ color: k.color, kit: k, litter: k.litter || null }); });
  state.litters.forEach(l => {
    if (l.sire !== r.id && l.dam !== r.id) return;
    if ((l.kitIds || []).length) return;
    (l.kits || []).forEach(k => { for (let i = 0; i < (k.count || 0); i++) out.push({ color: k.color, kit: null, litter: l.id }); });
  });
  return out;
}

const _genoMemo = {};
function clearGenoMemo() { for (const k in _genoMemo) delete _genoMemo[k]; }

function genoDist(r, L, stack = []) {
  if (!r) return { dist: null, source: "unknown", reasons: [] };
  const mk = r.id + ":" + L;
  if (_genoMemo[mk]) return _genoMemo[mk];
  if (stack.includes(mk)) return { dist: null, source: "unknown", reasons: [] };
  stack = stack.concat([mk]);
  const own = ownGenes(r, L);
  if (own) { const res = { dist: { [genoKey(own)]: 1 }, source: "known", reasons: ["own genes entered: " + pairStr(own)] }; _genoMemo[mk] = res; return res; }

  const reasons = [];
  const allowed = phenoAllowed(r, L);
  const phenRestricted = allowed.length < allGenotypes(L).length;
  let dist = null, usedPedigree = false;

  const s = r.sire ? byId(r.sire) : null, d = r.dam ? byId(r.dam) : null;
  if (s || d) {
    const ps = s ? genoDist(s, L, stack) : null, pd = d ? genoDist(d, L, stack) : null;
    const passS = ps && ps.dist ? passDist(ps.dist) : null;
    const passD = pd && pd.dist ? passDist(pd.dist) : null;
    if (passS || passD) {
      const combo = {};
      const aS = passS || unknownPass(L), aD = passD || unknownPass(L);
      for (const x in aS) for (const y in aD) { const k = genoKey(normPair(L, [x, y])); combo[k] = (combo[k] || 0) + aS[x] * aD[y]; }
      dist = combo;
      const informative = (ps && ps.source !== "unknown" && ps.source !== "phenotype") || (pd && pd.source !== "unknown" && pd.source !== "phenotype");
      if (informative) {
        usedPedigree = true;
        [s, d].forEach(p => { if (!p) return; const q = p === s ? ps : pd; if (q && q.dist) reasons.push((p === s ? "sire " : "dam ") + p.name + ": " + describeDist(q, L)); });
      }
    }
  }
  if (!dist) dist = distFromAllowed(allowed);
  const filt = {}; for (const k in dist) if (allowed.some(g => genoKey(g) === k)) filt[k] = dist[k];
  let nd = distNorm(filt);
  if (!nd) nd = distFromAllowed(allowed);
  dist = nd;
  if (phenRestricted) reasons.push("its own color (" + r.color + ") rules out some " + L + " genes");

  const ev = offspringEvidence(r);
  const proven = ev.find(e => kitProvesRecessive(e.color, L) && !(e.kit && e.kit.colorStatus === "predicted"));
  if (proven) {
    const rec = kitProvesRecessive(proven.color, L);
    const f2 = {}; for (const k in dist) if (genoFromKey(k).includes(rec)) f2[k] = dist[k];
    const n2 = distNorm(f2);
    if (n2 && !distEq(n2, dist)) { dist = n2; usedPedigree = true; reasons.push("had a " + proven.color + " kit, so it must carry " + rec); }
    else if (n2) { reasons.push("had a " + proven.color + " kit (carries " + rec + ")"); }
  }
  const source = usedPedigree ? "estimated" : (phenRestricted ? "phenotype" : "unknown");
  const res = { dist, source, reasons, usedPedigree };
  _genoMemo[mk] = res;
  return res;
}
function passDist(dist) { const out = {}; for (const k in dist) { const g = genoFromKey(k); out[g[0]] = (out[g[0]] || 0) + dist[k] / 2; out[g[1]] = (out[g[1]] || 0) + dist[k] / 2; } return out; }
function unknownPass(L) { const a = LOCI[L].alleles; const o = {}; a.forEach(x => o[x] = 1 / a.length); return o; }
function describeDist(q, L) {
  if (!q || !q.dist) return "unknown";
  const parts = Object.keys(q.dist).sort((a, b) => q.dist[b] - q.dist[a]).map(k => pairStr(genoFromKey(k)) + (q.dist[k] < 0.999 ? " " + Math.round(q.dist[k] * 100) + "%" : ""));
  return parts.join(", ") + (q.source === "known" ? " (known)" : "");
}
function distText(r, L) { const q = genoDist(r, L); return describeDist(q, L); }

function predictFromDists(db, dd) {
  const missing = LOCUS_KEYS.filter(L => !db[L] || !dd[L]);
  if (missing.length) return { ok: false, missing };
  let combos = [{ g: {}, p: 1 }];
  for (const L of LOCUS_KEYS) {
    const out = {};
    for (const kb in db[L]) for (const kd in dd[L]) {
      const pb = db[L][kb], pd = dd[L][kd];
      const gb = genoFromKey(kb), gd = genoFromKey(kd);
      for (const x of gb) for (const y of gd) { const k = genoKey(normPair(L, [x, y])); out[k] = (out[k] || 0) + pb * pd * 0.25; }
    }
    const next = [];
    for (const c of combos) for (const k in out) { if (out[k] <= 0) continue; const g = Object.assign({}, c.g); g[L] = genoFromKey(k); next.push({ g, p: c.p * out[k] }); }
    combos = next;
  }
  const byName = {};
  for (const c of combos) { const n = phenotypeOf(c.g).name; if (!byName[n]) byName[n] = { name: n, p: 0, genotypes: [] }; byName[n].p += c.p; byName[n].genotypes.push(c); }
  return { ok: true, outcomes: Object.values(byName).sort((x, y) => y.p - x.p) };
}
function rabbitDists(r) { clearGenoMemo(); const o = {}; LOCUS_KEYS.forEach(L => o[L] = genoDist(r, L).dist); return o; }
function predictPedigree(b, d) { return predictFromDists(rabbitDists(b), rabbitDists(d)); }
function pedigreeAddsInfo(b, d) {
  clearGenoMemo();
  const notes = [];
  [b, d].forEach(r => LOCUS_KEYS.forEach(L => { if (!ownGenes(r, L)) { const q = genoDist(r, L); if (q.usedPedigree) notes.push({ r, L, q }); } }));
  return notes;
}
