// Rabbit color genetics engine (A, B, C, D, E loci)
// Dominance orders (first = most dominant), per research notes in summary.md
const LOCI = {
  A: { name: "Pattern",   alleles: ["A", "at", "a"], labels: { A: "Agouti", at: "Tan pattern", a: "Self (solid)" } },
  B: { name: "Base color", alleles: ["B", "b"], labels: { B: "Black", b: "Chocolate" } },
  C: { name: "Color",     alleles: ["C", "cchd", "cchl", "ch", "c"], labels: { C: "Full color", cchd: "Dark chinchilla", cchl: "Light chinchilla / sable", ch: "Himalayan", c: "Albino (REW)" } },
  D: { name: "Dilute",    alleles: ["D", "d"], labels: { D: "Dense", d: "Dilute" } },
  E: { name: "Extension", alleles: ["Es", "E", "ej", "e"], labels: { Es: "Steel", E: "Normal extension", ej: "Japanese brindling", e: "Non-extension (orange/fawn)" } },
};
const LOCUS_KEYS = ["A", "B", "C", "D", "E"];

function alleleRank(locus, al) { const i = LOCI[locus].alleles.indexOf(al); return i < 0 ? 99 : i; }
// returns sorted [dominant, recessive] or null if unknown
function normPair(locus, pair) {
  if (!pair || pair.length !== 2 || !pair[0] || !pair[1]) return null;
  if (pair[0] === "?" || pair[1] === "?") return null;
  const p = pair.slice().sort((x, y) => alleleRank(locus, x) - alleleRank(locus, y));
  return p;
}
function pairStr(pair) { return pair ? pair[0] + pair[1] : "??"; }

// Phenotype name from a full genotype {A:[..],B:[..],...}. Returns {name, note}
function phenotypeOf(g) {
  const A = normPair("A", g.A), B = normPair("B", g.B), C = normPair("C", g.C), D = normPair("D", g.D), E = normPair("E", g.E);
  if (!A || !B || !C || !D || !E) return { name: "Unknown (genes missing)", unknown: true };
  const a = A[0], b = B[0], c = C[0], dilute = D[0] === "d", e = E[0];
  const agouti = a === "A", tan = a === "at";
  const base = b === "B" ? (dilute ? "Blue" : "Black") : (dilute ? "Lilac" : "Chocolate");
  if (c === "c") return { name: "REW (Albino white)", note: "cc hides all other colors" };
  const himi = c === "ch";
  const chin = c === "cchd" || c === "cchl";
  let name;
  if (e === "e") {
    // non-extension: orange family
    if (dilute) name = agouti ? "Fawn (dilute / cream-fawn)" : tan ? "Cream tan" : "Cream";
    else name = agouti ? "Fawn (orange agouti)" : tan ? "Orange tan" : "Orange (self)";
    if (b === "b") name += ", chocolate base";
  } else if (e === "ej") {
    name = "Japanese (brindle) " + base.toLowerCase();
  } else if (e === "Es") {
    name = agouti ? "Steel " + (dilute ? base.toLowerCase() : "") : base + " Steel";
    name = name.replace(/\s+/g, " ").trim();
  } else {
    if (agouti) name = b === "B" ? (dilute ? "Opal (blue agouti)" : "Chestnut agouti (Sandy)") : (dilute ? "Lilac agouti" : "Chocolate agouti");
    else if (tan) name = base + " Otter (tan)";
    else name = base + " (self)";
  }
  if (himi) name = "Himalayan points on " + name;
  if (chin) name = (c === "cchd" ? "Chinchilla" : "Sable / light chinchilla") + " (" + name + ")";
  return { name };
}

// Offspring genotype distribution at one locus. Parents may be unknown -> treat as fully unknown? We do not guess.
function locusCross(locus, p1, p2) {
  const a = normPair(locus, p1), b = normPair(locus, p2);
  if (!a || !b) return null;
  const out = {};
  for (const x of a) for (const y of b) {
    const k = normPair(locus, [x, y]).join("|");
    out[k] = (out[k] || 0) + 0.25;
  }
  return out;
}

// Predict offspring. Returns {ok, missing:[], outcomes:[{name, p, genotypes:[...]}], genotypes:{key:p}}
function predictOffspring(r1, r2) {
  const missing = [];
  for (const L of LOCUS_KEYS) {
    if (!normPair(L, r1.genes && r1.genes[L])) missing.push(r1.name + " " + L);
    if (!normPair(L, r2.genes && r2.genes[L])) missing.push(r2.name + " " + L);
  }
  if (missing.length) return { ok: false, missing };
  let combos = [{ g: {}, p: 1 }];
  for (const L of LOCUS_KEYS) {
    const dist = locusCross(L, r1.genes[L], r2.genes[L]);
    const next = [];
    for (const c of combos) for (const k in dist) {
      const g = Object.assign({}, c.g); g[L] = k.split("|");
      next.push({ g, p: c.p * dist[k] });
    }
    combos = next;
  }
  const byName = {};
  for (const c of combos) {
    const n = phenotypeOf(c.g).name;
    if (!byName[n]) byName[n] = { name: n, p: 0, genotypes: [] };
    byName[n].p += c.p;
    byName[n].genotypes.push(c);
  }
  const outcomes = Object.values(byName).sort((x, y) => y.p - x.p);
  return { ok: true, outcomes, combos };
}

// Most likely genotype for a predicted phenotype (used to prefill a kit's genes as "predicted")
function likelyGenotypeFor(pred, name) {
  const o = pred.outcomes.find(x => x.name === name);
  if (!o) return null;
  const best = o.genotypes.slice().sort((x, y) => y.p - x.p)[0];
  return best.g;
}

// Hidden carriers a rabbit has
function carriersOf(genes) {
  const out = [];
  if (!genes) return out;
  const E = normPair("E", genes.E), D = normPair("D", genes.D), B = normPair("B", genes.B), C = normPair("C", genes.C), A = normPair("A", genes.A);
  if (E && E[0] !== "e" && E.includes("e")) out.push("carries ee (fawn/orange)");
  if (D && D[0] === "D" && D[1] === "d") out.push("carries dilute");
  if (B && B[0] === "B" && B[1] === "b") out.push("carries chocolate");
  if (C && C[0] !== "c" && C.includes("c")) out.push("carries albino");
  if (C && C[0] === "C" && (C.includes("ch") || C.includes("cchl") || C.includes("cchd"))) out.push("carries chinchilla/himalayan");
  if (A && A[0] !== "a" && A.includes("a")) out.push("carries self (a)");
  return out;
}

if (typeof module !== "undefined") module.exports = { LOCI, LOCUS_KEYS, normPair, pairStr, phenotypeOf, predictOffspring, likelyGenotypeFor, carriersOf };
