/* Cover screen, empty-deck start, Sell section, share, home-screen install. */
(function () {
  const V = "cover1";
  if (!state.listings) state.listings = [];

  // ---------- cover ----------
  function renderHome() {
    const n = state.rabbits.length;
    view().innerHTML = '<div class="cover">' +
      '<div class="covercard"><img src="assets/white-law-sample-card.png?v=' + V + '" alt="White Law card — the example card design">' +
      '<div class="covertag">Example card design</div></div>' +
      '<div class="covericons">' +
        '<button class="cicon" data-go="deck"><span class="ci">🃏</span><b>My Deck</b><small>' + (n ? n + (n === 1 ? " card" : " cards") : "no cards yet") + '</small></button>' +
        '<button class="cicon" data-go="chart"><span class="ci">📊</span><b>Chart &amp; Breeding</b><small>colors from pairings</small></button>' +
        '<button class="cicon" data-go="add"><span class="ci">📷</span><b>Add a Rabbit</b><small>photo + info → new card</small></button>' +
        '<button class="cicon" data-go="sell"><span class="ci">💲</span><b>Sell</b><small>draft a listing</small></button>' +
      '</div>' +
      '<div class="coverfoot">Each rabbit you add gets its own card. Cards are saved on this phone.</div>' +
      '</div>';
  }
  window.renderHome = renderHome;

  // default route = cover
  const baseParse = parseHash;
  parseHash = function () { baseParse(); if (!location.hash.replace(/^#\/?/, "")) route = { view: "home", id: null, extra: null }; };

  const baseRender = render;
  render = function () {
    closeSheetsSafe();
    document.body.classList.toggle("oncover", route.view === "home");
    if (route.view === "home") { view().innerHTML = ""; renderHome(); window.scrollTo(0, 0); return; }
    baseRender();
    if (!view().querySelector(".homelink")) view().insertAdjacentHTML("afterbegin", '<button class="back-link homelink" data-go="home">‹ Cover</button>');
    if (route.view === "card") addCardShare();
  };
  function closeSheetsSafe() { const o = document.getElementById("b9sheet"); if (o) o.remove(); }
  document.querySelector(".brand").style.cursor = "pointer";
  document.querySelector(".brand").onclick = () => go("home");

  // deck empty state
  const baseDeck = renderDeck;
  renderDeck = function () {
    baseDeck();
    if (!state.rabbits.length) {
      const g = view().querySelector(".deckgrid");
      if (g) g.innerHTML = '<div class="info">Your deck is empty. Add a rabbit with its photo and info, and its card will show up here.</div><button class="btn block" data-go="add">📷 Add a rabbit</button>';
    }
    const share = view().querySelector('[data-go="share"]'); if (share && !state.rabbits.length) share.remove();
  };

  // chart page: add breeding links on top
  const baseChart = window.renderChart;
  // renderChart is called by card9's render wrapper; wrap by replacing window function used there is local. Instead add links after render.
  function chartLinks() {
    if (route.view !== "chart" && route.view !== "breed" && route.view !== "colorpath") return;
    if (route.view === "chart") {
      const h = view().querySelector("h2");
      const bucks = state.rabbits.filter(r => r.sex === "Buck").length, does = state.rabbits.filter(r => r.sex === "Doe").length;
      const note = (bucks && does) ? "Use the breeding predictor to pick a buck and a doe from your deck and see which baby colors are possible from their known genes. Color path starts from one rabbit and shows how to reach a color you want." : "Add at least one buck and one doe to your deck to see which colors your own rabbits can make. The chart below shows the color pairings.";
      if (h) h.insertAdjacentHTML("afterend", '<div class="info">' + note + '</div>');
    }
  }

  // ---------- share one card ----------
  function cardText(r) {
    const sire = r.sire ? byId(r.sire) : null, dam = r.dam ? byId(r.dam) : null;
    const genes = LOCUS_KEYS.map(L => { const p = r.genes ? normPair(L, r.genes[L]) : null; return L + " " + (p ? pairStr(p) : "?"); }).join(", ");
    return [r.name, [r.breed, r.sex, r.color].filter(Boolean).join(" · "),
      r.birth ? "Age: " + ageStr(r.birth) + " (born " + fmtDate(r.birth) + ")" : "",
      r.weight ? "Weight: " + weightStr(r.weight) : "", r.ear ? "Ear no.: " + r.ear : "",
      "Sire: " + (r.sireName || (sire ? sire.name : "unknown")) + " · Dam: " + (r.damName || (dam ? dam.name : "unknown")),
      "Genes: " + genes, r.health ? "Health: " + r.health : ""].filter(Boolean).join("\n");
  }
  function addCardShare() {
    const r = byId(route.id); if (!r) return;
    const rows = view().querySelectorAll(".row"); const row = rows[rows.length - 1];
    if (!row || row.querySelector("#shareCard")) return;
    row.insertAdjacentHTML("beforeend", '<button class="btn alt small" id="shareCard">📤 Share this card</button>');
    row.querySelector("#shareCard").onclick = async () => {
      const text = cardText(r);
      try {
        if (navigator.share) {
          const data = { title: r.name + " — rabbit card", text };
          if (r.photo && r.photo.startsWith("data:") && navigator.canShare) {
            const blob = await (await fetch(r.photo)).blob();
            const f = new File([blob], (r.name || "rabbit").replace(/\W+/g, "-") + ".jpg", { type: blob.type || "image/jpeg" });
            if (navigator.canShare({ files: [f] })) data.files = [f];
          }
          await navigator.share(data);
        } else { await navigator.clipboard.writeText(text); toast("Card info copied. Paste it wherever you want to share."); }
      } catch (e) { if (e && e.name !== "AbortError") { try { await navigator.clipboard.writeText(text); toast("Card info copied."); } catch (e2) { toast("Sharing is not available here."); } } }
    };
  }

  // ---------- sell ----------
  const MARKETS = ["Facebook Marketplace", "Craigslist", "Rabbit breeder groups", "Other"];
  let sellPick = null;
  function listingText(r, price, market) {
    const sire = r.sire ? byId(r.sire) : null, dam = r.dam ? byId(r.dam) : null;
    const genesKnownAny = r.genes && LOCUS_KEYS.some(L => normPair(L, r.genes[L]));
    const genes = LOCUS_KEYS.map(L => { const p = r.genes ? normPair(L, r.genes[L]) : null; return L + " " + (p ? pairStr(p) : "?"); }).join(", ");
    const lines = [
      [r.breed, r.color, r.sex].filter(Boolean).join(" ") + (r.name ? " — " + r.name : ""),
      "",
      r.birth ? "Age: " + ageStr(r.birth) : "",
      r.weight ? "Weight: " + weightStr(r.weight) : "",
      (sire || r.sireName || dam || r.damName) ? "Parents: " + (r.sireName || (sire ? sire.name : "unknown")) + " × " + (r.damName || (dam ? dam.name : "unknown")) : "",
      genesKnownAny ? "Genes: " + genes : "",
      r.ear ? "Ear no.: " + r.ear : "",
      r.health ? "Health notes: " + r.health : "",
      "",
      price ? "Price: $" + price : "",
    ];
    return lines.filter((l, i, a) => l !== "" || (i > 0 && a[i - 1] !== "")).join("\n").trim();
  }
  function renderSell() {
    const list = state.rabbits;
    const L = state.listings;
    let html = '<h2>Sell</h2><div class="sub">Pick a card from your deck, choose where to list it and your price, and get a listing draft. You post it yourself — the app does not post anywhere.</div>';
    if (!list.length) html += '<div class="info">No cards yet. Add a rabbit first, then come back to sell it.</div><button class="btn block" data-go="add">📷 Add a rabbit</button>';
    else {
      html += '<h3>1. Pick a card</h3><div class="sellpick">' + list.map(r => '<button class="sellcard' + (sellPick === r.id ? " on" : "") + '" data-sellpick="' + r.id + '"><img src="' + photoSrc(r) + '" alt=""><span>' + esc(r.name) + '</span><small>' + esc([r.breed, r.color].filter(Boolean).join(" · ")) + (r.status === "sold" ? " · sold" : "") + '</small></button>').join("") + '</div>';
      const r = sellPick ? byId(sellPick) : null;
      if (r) {
        html += '<h3>2. Where and how much</h3><div class="box"><div class="sellmini">' + cardHTML(r, { mini: true }) + '</div>' +
          '<div class="grid2"><div><label class="f">Market</label><select class="t" id="sellMarket">' + MARKETS.map(m => '<option>' + m + '</option>').join("") + '</select></div>' +
          '<div><label class="f">Your price ($)</label><input class="t" type="number" min="0" step="1" id="sellPrice" placeholder="0"></div></div>' +
          '<h3>3. Listing draft</h3><div class="info">Kris fills the draft from the info already on this card. Change anything you want before you post.</div>' +
          '<button class="btn alt small" id="krisFill">✨ Kris: fill from this card</button>' +
          '<textarea class="t" id="sellText" rows="9" style="margin-top:8px">' + esc(listingText(r, "", "")) + '</textarea>' +
          '<div class="row" style="margin-top:8px"><button class="btn alt small" id="copyListing">📋 Copy listing</button><button class="btn small" id="saveListing">💾 Save as listing</button></div></div>';
      }
    }
    html += '<h3>My listings</h3>' + (L.length ? L.map(x => { const r = byId(x.rabbit); return '<div class="box listing" data-lid="' + x.id + '"><div class="lhead"><b>' + esc(r ? r.name : "(card removed)") + '</b><span class="pill' + (x.status === "sold" ? " sold" : "") + '">' + esc(x.status) + '</span></div>' +
      '<div class="info">' + esc(x.market) + (x.price ? " · $" + esc(x.price) : "") + " · saved " + esc(fmtDate(x.date)) + (x.soldDate ? " · sold " + esc(fmtDate(x.soldDate)) : "") + '</div>' +
      '<details><summary>Listing text</summary><pre class="ltext">' + esc(x.text) + '</pre></details>' +
      '<div class="row">' + (x.status !== "sold" ? '<button class="btn small" data-lact="sold">✔ Mark sold</button>' : '<button class="btn alt small" data-lact="relist">Back to listed</button>') +
      '<button class="btn alt small" data-lcopy="1">📋 Copy</button><button class="btn alt small" data-lact="del">Delete</button></div></div>'; }).join("") : '<div class="info">No listings saved yet.</div>');
    view().innerHTML = html;
    view().querySelectorAll("[data-sellpick]").forEach(b => b.onclick = () => { sellPick = b.dataset.sellpick; render(); });
    const r = sellPick ? byId(sellPick) : null;
    const kf = document.getElementById("krisFill");
    if (kf) kf.onclick = () => { document.getElementById("sellText").value = listingText(r, document.getElementById("sellPrice").value.trim(), ""); toast("Kris filled the listing from " + r.name + "'s card"); };
    const cp = document.getElementById("copyListing");
    if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(document.getElementById("sellText").value); toast("Listing copied"); } catch (e) { toast("Copy failed — select the text and copy it"); } };
    const sv = document.getElementById("saveListing");
    if (sv) sv.onclick = () => {
      state.listings.unshift({ id: uid("LS"), rabbit: r.id, market: document.getElementById("sellMarket").value, price: document.getElementById("sellPrice").value.trim(), text: document.getElementById("sellText").value, status: "listed", date: new Date().toISOString().slice(0, 10) });
      save(); toast("Listing saved. Post it yourself on " + state.listings[0].market + "."); render();
    };
    view().querySelectorAll(".listing").forEach(box => {
      const x = state.listings.find(y => y.id === box.dataset.lid);
      box.querySelectorAll("[data-lact]").forEach(b => b.onclick = () => {
        const a = b.dataset.lact;
        if (a === "sold") { x.status = "sold"; x.soldDate = new Date().toISOString().slice(0, 10); const rr = byId(x.rabbit); if (rr) rr.status = "sold"; toast("Marked sold"); }
        if (a === "relist") { x.status = "listed"; x.soldDate = ""; const rr = byId(x.rabbit); if (rr) rr.status = "active"; }
        if (a === "del") { state.listings = state.listings.filter(y => y !== x); }
        save(); render();
      });
      const cpb = box.querySelector("[data-lcopy]"); if (cpb) cpb.onclick = async () => { try { await navigator.clipboard.writeText(x.text); toast("Listing copied"); } catch (e) { toast("Copy failed"); } };
    });
  }
  window.renderSell = renderSell;

  // hook sell into render: wrap again
  const r2 = render;
  render = function () {
    if (route.view === "sell") {
      closeSheetsSafe();
      document.body.classList.remove("oncover");
      view().innerHTML = ""; renderSell();
      view().insertAdjacentHTML("afterbegin", '<button class="back-link homelink" data-go="home">‹ Cover</button>');
      window.scrollTo(0, 0); return;
    }
    r2();
    chartLinks();
  };

  // deck card click: data-open works. cover buttons use data-go, handled globally.
  parseHash(); render();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
