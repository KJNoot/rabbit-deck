/* Members-only marketplace for pets and pet supplies. Every listing waits for the moderator.
   The app never handles money: buyer and seller chat and arrange payment themselves. */
(function () {
  const R = window.VROUTES, V = window.V, APP = (window.RD_CONFIG || {}).appName || "Rabbit Deck";
  const me = () => V.member;
  const err = (e) => toast((e && e.message) || String(e));
  const blocked = (uid) => !!(me() && (me().blocks || []).includes(uid));
  const MONEY_NOTE = APP + " never handles money. Message the seller in the app, agree on payment yourselves, and see the animal or item before you pay.";

  // ---------- Kris's pre-check ----------
  const W = (s) => s.split("|");
  const PET = W("rabbit|bunny|bunnies|kit|kits|buck|doe|bird|parrot|parakeet|budgie|cockatiel|cockatoo|finch|canary|macaw|conure|lovebird|dove|pigeon|dog|puppy|puppies|pup|cat|kitten|lizard|gecko|dragon|iguana|chameleon|skink|monitor|snake|python|boa|turtle|tortoise|reptile|chicken|chick|hen|rooster|duck|goose|quail|hamster|guinea pig|gerbil|ferret|chinchilla|rat|mouse|mice|fish|frog|pet|animal|breeder|litter|clutch|hatchling|pair|trio");
  const SUP = W("cage|hutch|crate|carrier|feeder|waterer|water bottle|bottle|bowl|food|feed|pellet|pellets|hay|bedding|litter box|toy|toys|perch|leash|collar|harness|tank|terrarium|vivarium|enclosure|heat lamp|lamp|uvb|bulb|nest box|nesting|grooming|brush|clipper|treat|treats|vitamin|supplement|kennel|pen|playpen|stand|tattoo kit|scale|incubator|brooder|thermostat|substrate|aquarium|filter|ramp|hide|cover|show coop|coop");
  const BAD = W("car|truck|motorcycle|phone|iphone|android|laptop|computer|tv|television|gun|rifle|pistol|ammo|ammunition|firearm|knife|drug|drugs|weed|marijuana|thc|cbd|vape|alcohol|beer|liquor|ticket|tickets|apartment|rent|for rent|job|loan|crypto|bitcoin|nft|ivory|fur coat|pelt|pelts|meat");
  const SCAM = W("wire transfer|western union|moneygram|gift card|giftcard|itunes card|cashier's check|cashiers check|overpay|shipping fee|pet insurance fee|deposit first|pay first|send money first|bitcoin|crypto|cash app only|ship anywhere");
  function has(t, w) { return new RegExp("(^|[^a-z])" + w.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&") + "s?([^a-z]|$)", "i").test(t); }
  function precheck(l) {
    const t = [l.title, l.details].join(" ").toLowerCase(), flags = [];
    const pet = PET.some(w => has(t, w)) || !!l.card, sup = SUP.some(w => has(t, w));
    if (!pet && !sup) flags.push(["warn", "Kris couldn't tell this is a pet or pet supply. Say what the animal or item is."]);
    const bad = BAD.filter(w => has(t, w)); if (bad.length) flags.push(["stop", "Words that usually mean it isn't a pet or pet supply: " + bad.slice(0, 4).join(", ") + "."]);
    const scam = SCAM.filter(w => t.includes(w)); if (scam.length) flags.push(["stop", "Wording that often shows up in scams: " + scam.slice(0, 3).join(", ") + "."]);
    if (!l.photo) flags.push(["warn", "No photo. Listings with a real photo are easier to approve."]);
    if (l.price === "" || l.price == null) flags.push(["info", "No price — it will show as \"Ask\"."]);
    if (!l.location) flags.push(["info", "No location. Buyers like to know how far away it is."]);
    if ((l.title || "").trim().length < 4) flags.push(["warn", "The title is very short."]);
    if (l.kind === "animal" && !l.species) flags.push(["warn", "Pick what kind of animal it is."]);
    return flags;
  }
  function flagsHTML(fl) { if (!fl.length) return '<div class="flag">✅ Kris found nothing to worry about.</div>'; return fl.map(f => '<div class="flag">' + (f[0] === "stop" ? "⛔" : f[0] === "warn" ? "⚠️" : "ℹ️") + ' <span>' + V.esc(f[1]) + '</span></div>').join(""); }
  window.precheckListing = precheck;

  const STATUS = { pending: ["gold", "Waiting for moderator"], approved: ["green", "Live"], rejected: ["red", "Not approved"], withdrawn: ["", "Taken down"], sold: ["red", "Sold"] };
  const pill = (s) => '<span class="pill ' + (STATUS[s] || ["", s])[0] + '">' + V.esc((STATUS[s] || ["", s])[1]) + '</span>';
  window.listingCardHTML = function (l, showStatus) {
    const sp = l.kind === "animal" ? speciesById(l.species || "rabbit") : null;
    return '<div class="lcard" data-lopen="' + V.esc(l.id) + '"><div class="limg" style="' + (l.photo ? "background-image:url('" + V.esc(l.photo) + "')" : "") + '">' + (l.photo ? "" : (sp ? sp.icon : "📦")) + '</div>' + (showStatus || l.status === "sold" ? pill(l.status) : "") +
      '<div class="lin"><div class="lprice">' + V.money(l.price) + '</div><div class="ltitle">' + V.esc(l.title) + '</div><small>' + V.esc([sp ? sp.icon + " " + sp.one : "📦 Supply", l.location].filter(Boolean).join(" · ")) + '</small></div></div>';
  };
  function bindL(root) { root.querySelectorAll("[data-lopen]").forEach(b => b.onclick = () => go("listing", b.dataset.lopen)); }

  // ---------- browse ----------
  let fKind = "all", fSp = "all", fQ = "", fSort = "new", fSold = false;
  R.market = function () {
    if (!V.needMember()) return;
    view().innerHTML = '<h2>🛒 Marketplace</h2><div class="sub">Pets and pet supplies from members. Every listing is checked by the moderator.</div>' +
      '<div class="row" style="margin-bottom:8px"><button class="btn" style="flex:1" data-go="newlisting">＋ Sell something</button><button class="btn alt" style="flex:1" data-go="mylistings">My listings</button>' + (V.isAdmin ? '<button class="btn alt" data-go="mod">🛡️</button>' : "") + '</div>' +
      '<div class="notice">💬 ' + V.esc(MONEY_NOTE) + '</div>' +
      '<div class="sbar"><input class="t" id="mkQ" type="search" placeholder="Search listings" value="' + V.esc(fQ) + '"></div>' +
      '<div class="seg">' + [["all", "Everything"], ["animal", "Animals"], ["supply", "Supplies"]].map(x => '<button class="segb ' + (fKind === x[0] ? "on" : "") + '" data-fk="' + x[0] + '">' + x[1] + '</button>').join("") + '</div>' +
      '<div class="cats"><button class="cat ' + (fSp === "all" ? "on" : "") + '" data-fs="all">All animals</button>' + SPECIES.map(s => '<button class="cat ' + (fSp === s.id ? "on" : "") + '" data-fs="' + s.id + '">' + s.icon + " " + V.esc(s.label) + '</button>').join("") + '</div>' +
      '<div class="row" style="margin-bottom:10px"><select class="t" id="mkSort" style="flex:1"><option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select><label class="chip" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="mkSold"' + (fSold ? " checked" : "") + '> Show sold</label></div>' +
      '<div id="mkL"><div class="empty">Loading…</div></div>';
    document.getElementById("mkSort").value = fSort;
    const draw = async () => {
      const box = document.getElementById("mkL"); if (!box) return;
      try {
        let ls = (await RDB.listListings()).filter(l => !blocked(l.uid));
        if (!fSold) ls = ls.filter(l => l.status !== "sold");
        if (fKind !== "all") ls = ls.filter(l => l.kind === fKind);
        if (fSp !== "all") ls = ls.filter(l => (l.species || "") === fSp);
        if (fQ) { const q = fQ.toLowerCase(); ls = ls.filter(l => [l.title, l.details, l.location, l.name].join(" ").toLowerCase().includes(q)); }
        const pr = (l) => (l.price === "" || l.price == null) ? null : +l.price;
        if (fSort === "low") ls.sort((a, b) => (pr(a) ?? 1e12) - (pr(b) ?? 1e12)); else if (fSort === "high") ls.sort((a, b) => (pr(b) ?? -1) - (pr(a) ?? -1));
        box.innerHTML = ls.length ? '<div class="lgrid">' + ls.map(l => window.listingCardHTML(l)).join("") + '</div>' : '<div class="empty"><b>🛒</b>' + (fQ || fKind !== "all" || fSp !== "all" ? "Nothing matches." : "No listings yet. Be the first to sell something!") + '</div>';
        bindL(box);
      } catch (e) { box.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
    };
    document.getElementById("mkQ").oninput = (e) => { fQ = e.target.value; draw(); };
    view().querySelectorAll("[data-fk]").forEach(b => b.onclick = () => { fKind = b.dataset.fk; R.market(); });
    view().querySelectorAll("[data-fs]").forEach(b => b.onclick = () => { fSp = b.dataset.fs; if (fSp !== "all") fKind = "animal"; R.market(); });
    document.getElementById("mkSort").onchange = (e) => { fSort = e.target.value; draw(); };
    document.getElementById("mkSold").onchange = (e) => { fSold = e.target.checked; draw(); };
    draw();
  };

  // ---------- listing detail ----------
  R.listing = function () {
    if (!V.needMember()) return;
    view().innerHTML = V.back("market", "Marketplace") + '<div id="ld"><div class="empty">Loading…</div></div>';
    const box = document.getElementById("ld");
    (async () => {
      try {
        const l = await RDB.getListing(route.id); if (!l) { box.innerHTML = '<div class="empty">This listing isn\'t available.</div>'; return; }
        const mine = l.uid === me().uid, sp = l.kind === "animal" ? speciesById(l.species || "rabbit") : null;
        const photos = [l.photo].concat(l.photos || []).filter(Boolean);
        box.innerHTML = (photos.length ? '<img class="lhero" id="ldImg" src="' + V.esc(photos[0]) + '">' + (photos.length > 1 ? '<div class="row" style="margin-top:6px">' + photos.map((p, i) => '<img src="' + V.esc(p) + '" data-th="' + i + '" style="width:60px;height:60px;object-fit:cover;border-radius:8px;border:1px solid #6b4a9a">').join("") + '</div>' : "") : "") +
          '<div class="pnl gold"><div class="row" style="justify-content:space-between"><div class="lprice" style="font:700 26px Georgia,serif;color:var(--gold2)">' + V.money(l.price) + '</div>' + pill(l.status) + '</div><h2 style="margin:4px 0">' + V.esc(l.title) + '</h2>' +
          '<div class="kv"><span>Type</span><b>' + (sp ? sp.icon + " " + V.esc(sp.one) : "📦 Pet supply") + '</b><span>Location</span><b>' + V.esc(l.location || "—") + '</b><span>Hand-off</span><b>' + V.esc(l.handoff || "Ask the seller") + '</b><span>Listed</span><b>' + V.when(l.created) + '</b><span>Seller</span><b><a href="#/member/' + V.esc(l.uid) + '" style="color:var(--gold2)">' + V.esc(l.name) + '</a></b></div>' +
          (l.status === "rejected" && mine ? '<div class="notice red">Not approved' + (l.reason ? ": " + V.esc(l.reason) : "") + '. Edit it and send it again.</div>' : "") + (l.status === "pending" ? '<div class="notice">Waiting for the moderator to check it. Only you and the moderator can see it right now.</div>' : "") + '</div>' +
          (l.details ? '<div class="pnl"><h3>Details</h3><div style="white-space:pre-wrap">' + V.esc(l.details) + '</div></div>' : "") +
          (l.card ? '<div class="pnl"><h3>🃏 Card</h3><div style="max-width:260px;margin:0 auto">' + cardFromModel(l.card, {}) + '</div></div>' : "") +
          '<div class="notice">💬 ' + V.esc(MONEY_NOTE) + (l.kind === "animal" ? " Check your local and state rules for selling or moving live animals." : "") + '</div>' +
          (mine ? '<div class="row"><button class="btn" style="flex:1" data-go="editlisting" data-id="' + V.esc(l.id) + '">✏️ Edit</button>' + (l.status === "approved" ? '<button class="btn alt" style="flex:1" id="ldSold">✅ Mark sold</button>' : "") + (["pending", "approved", "rejected"].includes(l.status) ? '<button class="btn alt" id="ldDown">Take down</button>' : "") + '</div>'
            : (l.status === "approved" ? '<button class="btn block" id="ldDM">✉️ Message ' + V.esc(l.name) + '</button>' : "") + '<button class="btn alt block" id="ldRep">🚩 Report listing</button>');
        box.querySelectorAll("[data-th]").forEach(t => t.onclick = () => document.getElementById("ldImg").src = photos[+t.dataset.th]);
        const dm = document.getElementById("ldDM"); if (dm) dm.onclick = () => window.openDM(l.uid, l.title);
        const rp = document.getElementById("ldRep"); if (rp) rp.onclick = () => V.report({ type: "listing", targetId: l.id, targetUid: l.uid, summary: "Listing: " + l.title });
        const dn = document.getElementById("ldDown"); if (dn) dn.onclick = async () => { if (!confirm("Take this listing down?")) return; try { await RDB.withdrawListing(l.id); toast("Taken down"); R.listing(); } catch (e) { err(e); } };
        const sd = document.getElementById("ldSold"); if (sd) sd.onclick = () => markSoldFlow(l);
      } catch (e) { box.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
    })();
  };
  async function markSoldFlow(l) {
    let people = [];
    try { const cs = await RDB.listChats(); people = cs.map(c => { const o = c.members.find(x => x !== me().uid); return { uid: o, name: (c.names || {})[o] || "Member", topic: c.topic }; }); } catch (e) {}
    if (!people.length) { toast("Chat with the buyer in the app first, then mark it sold to them."); return; }
    people.sort((a, b) => (b.topic === l.title) - (a.topic === l.title));
    const local = l.animalId ? byId(l.animalId) : null;
    V.modal('<h3 style="margin-top:0">Who bought it?</h3><div class="info">Pick the member you sold it to. You both get a sold receipt. The app doesn\'t handle any money.</div><select class="t" id="msB">' + people.map(p => '<option value="' + V.esc(p.uid) + '">' + V.esc(p.name) + (p.topic ? " (re: " + V.esc(p.topic) + ")" : "") + '</option>').join("") + '</select>' +
      (local ? '<label class="switch"><span>Also mark ' + V.esc(local.name) + ' as sold in my vault</span><input type="checkbox" id="msLocal" checked></label>' : "") +
      '<div class="row" style="margin-top:10px"><button class="btn" style="flex:1" id="msGo">Mark sold</button><button class="btn alt" data-close>Cancel</button></div>', (m) => {
      m.querySelector("#msGo").onclick = async () => {
        const b = m.querySelector("#msB"); const buyer = people.find(p => p.uid === b.value);
        try {
          await RDB.markSold(l.id, b.value);
          const lc = m.querySelector("#msLocal");
          if (local && lc && lc.checked) { local.status = "sold"; state.sales = state.sales || []; state.sales.push({ id: uid("S"), rabbit: local.id, date: V.today(), price: l.price === "" ? null : +l.price, buyer: buyer ? buyer.name : "", note: "Sold through the " + APP + " Marketplace" }); save(); }
          V.closeModal(); toast("Marked sold — receipt saved"); go("receipts");
        } catch (e) { err(e); }
      };
    });
  }

  // ---------- new / edit listing ----------
  function krisText(r) {
    if (!r) return "";
    const S = speciesOf(r), bits = [];
    bits.push(r.name + " is a " + [String(sexLabel(r)).toLowerCase(), r.breed, S.one.toLowerCase()].filter(Boolean).join(" ") + (r.color ? " (" + r.color + ")" : "") + ".");
    if (r.birth) bits.push("Born " + V.date(r.birth) + (typeof ageStr === "function" ? " (" + ageStr(r.birth) + ")" : "") + ".");
    if (r.weight) bits.push("Weight: " + r.weight + " lb.");
    S.extra.forEach(x => { if (r.extra && r.extra[x.k]) bits.push(x.label + ": " + r.extra[x.k] + "."); });
    const s = pedName(r, "F"), d = pedName(r, "M"); if (s || d) bits.push("Parents: " + (s || "?") + " × " + (d || "?") + ".");
    if (pedCount(r)) bits.push(pedCount(r) + " of 14 ancestors on the pedigree.");
    if (r.registration) bits.push("Registration: " + r.registration + ".");
    if (r.showResult) bits.push("Show result: " + r.showResult + ".");
    return bits.join(" ");
  }
  function listingForm(l, animal) {
    const kind = l.kind || "animal";
    const myAnimals = state.rabbits.filter(r => r.status !== "sold");
    view().innerHTML = V.back(l.id ? "listing" : "market", l.id ? "Listing" : "Marketplace", l.id) + '<h2>' + (l.id ? "Edit listing" : "Sell something") + '</h2>' +
      '<div class="notice">Only pets and pet supplies. The moderator checks every listing before members can see it. ' + V.esc(APP) + ' never handles money.</div>' +
      '<div class="seg big"><button class="segb ' + (kind === "animal" ? "on" : "") + '" data-lk="animal">🐾 An animal</button><button class="segb ' + (kind === "supply" ? "on" : "") + '" data-lk="supply">📦 A pet supply</button></div>' +
      '<div id="lfA"' + (kind === "animal" ? "" : ' style="display:none"') + '><label class="f">From my vault (optional — fills things in)</label><select class="t" id="lfAn"><option value="">— Pick an animal —</option>' + myAnimals.map(r => '<option value="' + V.esc(r.id) + '"' + ((animal && animal.id === r.id) || l.animalId === r.id ? " selected" : "") + '>' + V.esc(speciesOf(r).icon + " " + r.name) + '</option>').join("") + '</select>' +
      '<label class="f">Kind of animal</label><div class="cats" id="lfSp">' + SPECIES.map(s => '<button class="cat ' + ((l.species || (animal ? speciesOf(animal).id : "rabbit")) === s.id ? "on" : "") + '" data-lsp="' + s.id + '">' + s.icon + " " + V.esc(s.one) + '</button>').join("") + '</div>' +
      '<label class="switch"><span>Show the animal\'s card on the listing</span><input type="checkbox" id="lfCard"' + (l.card || (animal && !l.id) ? " checked" : "") + '></label></div>' +
      '<label class="f">Title</label><input class="t" id="lfT" maxlength="80" value="' + V.esc(l.title || "") + '" placeholder="e.g. Blue Holland Lop doe, 4 months">' +
      '<div class="grid2"><div><label class="f">Price in $ (blank = Ask)</label><input class="t" id="lfP" type="number" min="0" step="1" value="' + V.esc(l.price == null ? "" : l.price) + '"></div><div><label class="f">Location</label><input class="t" id="lfL" maxlength="60" value="' + V.esc(l.location || (me() && me().location) || "") + '" placeholder="City, State"></div></div>' +
      '<label class="f">Hand-off</label><select class="t" id="lfH">' + ["Pickup only", "Can meet nearby", "Pickup or meet", "Ask the seller"].map(x => '<option' + (l.handoff === x ? " selected" : "") + '>' + x + '</option>').join("") + '</select>' +
      '<label class="f">Details</label><textarea class="t" id="lfD" maxlength="3000" placeholder="Health, temperament, what\'s included…">' + V.esc(l.details || "") + '</textarea>' +
      '<button class="btn alt small" id="lfKris" type="button">✨ Kris, fill in the details from my records</button>' +
      '<label class="f">Photos (up to 3)</label><input type="file" id="lfPh" accept="image/*" multiple><div class="media" id="lfPhs" style="margin-top:6px"></div>' +
      '<div class="pnl" id="lfChk"></div>' +
      '<button class="btn block" id="lfGo">' + (l.id ? "Save & send to moderator" : "Send to moderator") + '</button>';
    let k = kind, sp = l.species || (animal ? speciesOf(animal).id : "rabbit"), photos = [l.photo].concat(l.photos || []).filter(Boolean);
    const cur = () => ({ kind: k, species: k === "animal" ? sp : "", title: document.getElementById("lfT").value.trim(), price: document.getElementById("lfP").value === "" ? "" : Math.max(0, +document.getElementById("lfP").value), location: document.getElementById("lfL").value.trim(), handoff: document.getElementById("lfH").value, details: document.getElementById("lfD").value.trim(), photo: photos[0] || null, photos: photos.slice(1), animalId: k === "animal" ? (document.getElementById("lfAn").value || null) : null });
    const drawPh = () => { document.getElementById("lfPhs").innerHTML = photos.map((p, i) => '<div><img src="' + V.esc(p) + '"><button class="btn alt small" data-rmph="' + i + '" style="position:absolute;top:4px;right:4px">✕</button></div>').join(""); document.querySelectorAll("[data-rmph]").forEach(b => b.onclick = () => { photos.splice(+b.dataset.rmph, 1); drawPh(); chk(); }); };
    const chk = () => { const c = cur(); if (k === "animal" && document.getElementById("lfCard").checked && c.animalId) c.card = true; document.getElementById("lfChk").innerHTML = '<h3>🔎 Kris\'s pre-check</h3>' + flagsHTML(precheck(c)) + '<div class="info">The moderator sees this too. It\'s only a helper — the moderator decides.</div>'; };
    drawPh(); chk();
    view().querySelectorAll("[data-lk]").forEach(b => b.onclick = () => { k = b.dataset.lk; view().querySelectorAll("[data-lk]").forEach(x => x.classList.toggle("on", x === b)); document.getElementById("lfA").style.display = k === "animal" ? "" : "none"; chk(); });
    view().querySelectorAll("[data-lsp]").forEach(b => b.onclick = () => { sp = b.dataset.lsp; view().querySelectorAll("[data-lsp]").forEach(x => x.classList.toggle("on", x === b)); chk(); });
    ["lfT", "lfP", "lfL", "lfD"].forEach(id => document.getElementById(id).addEventListener("input", chk));
    document.getElementById("lfCard").onchange = chk;
    const fillFrom = (r, force) => { if (!r) return; sp = speciesOf(r).id; view().querySelectorAll("[data-lsp]").forEach(x => x.classList.toggle("on", x.dataset.lsp === sp)); const t = document.getElementById("lfT"); if (force || !t.value) t.value = [r.name, r.breed || speciesOf(r).one, String(sexLabel(r)).toLowerCase()].filter(Boolean).join(" · ").slice(0, 80); if (r.photo && !photos.length) { photos.push(r.photo); drawPh(); } chk(); };
    document.getElementById("lfAn").onchange = (e) => fillFrom(byId(e.target.value), true);
    if (animal && !l.id) fillFrom(animal);
    document.getElementById("lfKris").onclick = () => { const r = byId(document.getElementById("lfAn").value); if (k !== "animal" || !r) { toast("Pick an animal from your vault first"); return; } const d = document.getElementById("lfD"); const txt = krisText(r); d.value = d.value ? d.value + "\n\n" + txt : txt; chk(); toast("Kris filled in what you've recorded"); };
    document.getElementById("lfPh").onchange = async (e) => { for (const f of [...e.target.files]) { if (photos.length >= 3) break; try { photos.push(await RDB.shrinkImage(f, 900, 0.72)); } catch (x) { err(x); } } e.target.value = ""; drawPh(); chk(); };
    document.getElementById("lfGo").onclick = async (ev) => {
      const c = cur(); if (!c.title) { toast("Add a title"); return; }
      if (precheck(c).some(f => f[0] === "stop") && !confirm("Kris spotted something the moderator will likely reject. Send it anyway?")) return;
      ev.target.disabled = true;
      try {
        if (c.photo && String(c.photo).length > 175000) c.photo = await RDB.shrinkImage(c.photo, 900, 0.72);
        const r = c.animalId ? byId(c.animalId) : null;
        c.card = r && document.getElementById("lfCard").checked ? await cardSnapshot(r) : null;
        let id = l.id;
        if (id) await RDB.updateListing(id, c); else id = await RDB.createListing(c);
        toast("Sent to the moderator"); go("mylistings");
        if (window.updateBadges) window.updateBadges();
      } catch (e) { ev.target.disabled = false; err(e); }
    };
  }
  R.newlisting = function () { if (!V.needMember()) return; listingForm({}, route.id ? byId(route.id) : null); };
  R.editlisting = function () { if (!V.needMember()) return; RDB.getListing(route.id).then(l => { if (!l || l.uid !== me().uid) { toast("Not your listing"); go("market"); return; } listingForm(l); }).catch(err); };

  // ---------- my listings ----------
  R.mylistings = function () {
    if (!V.needMember()) return;
    view().innerHTML = V.back("market", "Marketplace") + '<h2>My listings</h2><button class="btn block" data-go="newlisting">＋ Sell something</button><button class="btn alt block" data-go="receipts">🧾 Sold receipts</button><div id="ml"><div class="empty">Loading…</div></div>';
    RDB.listListings({ mine: true }).then(ls => {
      const box = document.getElementById("ml"); if (!box) return;
      box.innerHTML = ls.length ? ls.map(l => '<div class="pnl"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="width:96px;flex:0 0 96px">' + window.listingCardHTML(l).replace('class="lcard"', 'class="lcard" style="pointer-events:none"') + '</div><div style="flex:1;min-width:0"><b>' + V.esc(l.title) + '</b><div style="margin:4px 0">' + pill(l.status) + '</div>' + (l.status === "rejected" && l.reason ? '<div class="info">Moderator: ' + V.esc(l.reason) + '</div>' : "") + (l.status === "sold" ? '<div class="info">Sold to ' + V.esc(l.soldToName || "a member") + '</div>' : "") + '<button class="btn alt small" data-lopen="' + V.esc(l.id) + '">Open</button></div></div></div>').join("") : '<div class="empty"><b>🛒</b>You haven\'t listed anything yet.</div>';
      bindL(box);
    }).catch(e => { const b = document.getElementById("ml"); if (b) b.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; });
  };

  // ---------- receipts ----------
  R.receipts = function () {
    if (!V.needMember()) return;
    view().innerHTML = V.back("mylistings", "My listings") + '<h2>🧾 Sold receipts</h2><div class="info">A receipt records that the seller marked a listing sold to a buyer in the app. ' + V.esc(APP) + ' did not handle any money.</div><div id="rc"><div class="empty">Loading…</div></div>';
    RDB.listReceipts().then(rs => {
      const box = document.getElementById("rc"); if (!box) return;
      box.innerHTML = rs.length ? rs.map(r => '<div class="pnl gold"><h3>🧾 ' + V.esc(r.title) + '</h3><div class="kv"><span>Receipt no.</span><b>' + V.esc(String(r.id).slice(-8).toUpperCase()) + '</b><span>Date</span><b>' + V.esc(new Date(r.created).toLocaleString()) + '</b><span>Price agreed</span><b>' + V.money(r.price) + '</b><span>Seller</span><b>' + V.esc(r.sellerName) + '</b><span>Buyer</span><b>' + V.esc(r.buyerName) + '</b><span>Type</span><b>' + (r.kind === "animal" ? V.esc(speciesById(r.species || "rabbit").one) : "Pet supply") + '</b></div><div class="info" style="margin-top:6px">Payment was arranged between the buyer and seller, not through ' + V.esc(APP) + '.</div></div>').join("") + '<button class="btn alt block" onclick="window.print()">🖨 Print</button>' : '<div class="empty"><b>🧾</b>No receipts yet.</div>';
    }).catch(e => { const b = document.getElementById("rc"); if (b) b.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; });
  };

  // ---------- moderator ----------
  let modTab = "pending";
  const REASONS = ["Not a pet or pet supply", "Needs a real photo or more details", "Wording looks like a scam", "Not allowed in the marketplace", "Duplicate listing", "Other"];
  R.mod = function () {
    if (!V.needMember()) return;
    view().innerHTML = V.back("home", "Home") + '<h2>🛡️ Moderator</h2><div id="md"><div class="empty">Loading…</div></div>';
    const box = document.getElementById("md");
    (async () => {
      try {
        const ai = await RDB.adminInfo(); V.isAdmin = RDB.isAdmin();
        if (!ai) { box.innerHTML = '<div class="pnl gold"><h3>No moderator yet</h3><div class="info">The first member to claim this becomes the moderator who approves listings and handles reports. The app owner should claim it first.</div><button class="btn block" id="mdClaim">I\'m the owner — make me the moderator</button></div>'; document.getElementById("mdClaim").onclick = async () => { if (!confirm("Become the moderator for " + APP + "?")) return; try { await RDB.claimAdmin(); V.isAdmin = RDB.isAdmin(); toast("You're the moderator"); R.mod(); } catch (e) { err(e); } }; return; }
        if (!V.isAdmin) { box.innerHTML = '<div class="pnl"><div class="info">Only the moderator (' + V.esc(ai.name || "set") + ') can use this page. To report something, use the 🚩 buttons.</div></div>'; return; }
        const [pend, reps, live] = await Promise.all([RDB.listListings({ status: "pending" }), RDB.listReports(), RDB.listListings()]);
        const open = reps.filter(r => r.status === "open");
        box.innerHTML = '<div class="stabs"><button data-mt="pending" class="' + (modTab === "pending" ? "on" : "") + '">Waiting (' + pend.length + ')</button><button data-mt="reports" class="' + (modTab === "reports" ? "on" : "") + '">Reports (' + open.length + ')</button><button data-mt="live" class="' + (modTab === "live" ? "on" : "") + '">Live</button></div><div id="mdb" class="modq"></div>';
        box.querySelectorAll("[data-mt]").forEach(b => b.onclick = () => { modTab = b.dataset.mt; R.mod(); });
        const mb = document.getElementById("mdb");
        if (modTab === "pending") {
          mb.innerHTML = pend.length ? pend.map(l => '<div class="pnl"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="width:110px;flex:0 0 110px">' + window.listingCardHTML(l) + '</div><div style="flex:1;min-width:0"><b>' + V.esc(l.title) + '</b><div class="info">By ' + V.esc(l.name) + ' · ' + V.when(l.created) + '</div>' + (l.details ? '<div style="font-size:13px;white-space:pre-wrap;max-height:110px;overflow:auto">' + V.esc(l.details) + '</div>' : "") + '</div></div><div style="margin-top:8px"><b style="color:var(--gold2)">Kris\'s pre-check</b>' + flagsHTML(precheck(l)) + '</div><div class="row"><button class="btn" style="flex:1" data-ok="' + V.esc(l.id) + '">✅ Approve</button><button class="btn alt" style="flex:1" data-no="' + V.esc(l.id) + '">✖ Reject</button></div></div>').join("") : '<div class="empty"><b>✅</b>Nothing waiting. All caught up.</div>';
          bindL(mb);
          mb.querySelectorAll("[data-ok]").forEach(b => b.onclick = async () => { try { await RDB.review(b.dataset.ok, true, ""); toast("Approved — it's live"); R.mod(); window.updateBadges(); } catch (e) { err(e); } });
          mb.querySelectorAll("[data-no]").forEach(b => b.onclick = () => V.ask("Why isn't it approved?", "Note for the seller (optional)", async (t, why) => { try { await RDB.review(b.dataset.no, false, why + (t ? " — " + t : "")); toast("Rejected — the seller will see why"); R.mod(); window.updateBadges(); } catch (e) { err(e); } }, { choices: REASONS, ok: "Reject listing" }));
        } else if (modTab === "reports") {
          mb.innerHTML = reps.length ? reps.map(r => '<div class="pnl"' + (r.status !== "open" ? ' style="opacity:.6"' : "") + '><b>' + V.esc(r.reason || "Report") + '</b> <span class="pill">' + V.esc(r.type) + '</span> ' + (r.status === "open" ? '<span class="pill red">Open</span>' : '<span class="pill green">Closed</span>') + '<div class="info">' + V.esc(r.summary || "") + '</div>' + (r.note ? '<div style="font-size:14px">"' + V.esc(r.note) + '"</div>' : "") + '<div class="info">From ' + V.esc(r.name) + ' · ' + V.when(r.created) + '</div>' +
            (r.status === "open" ? '<div class="row"><button class="btn alt small" data-rview="' + V.esc(r.id) + '">Look</button><button class="btn alt small" data-rrm="' + V.esc(r.id) + '">Remove it</button>' + (r.targetUid ? '<button class="btn alt small" data-rsus="' + V.esc(r.targetUid) + '">Pause member</button>' : "") + '<button class="btn small" data-rdone="' + V.esc(r.id) + '">Resolved</button></div>' : "") + '</div>').join("") : '<div class="empty"><b>🛡️</b>No reports.</div>';
          const byR = (id) => reps.find(x => x.id === id);
          mb.querySelectorAll("[data-rview]").forEach(b => b.onclick = () => { const r = byR(b.dataset.rview); if (r.type === "post") go("post", r.targetId); else if (r.type === "comment") go("post", String(r.targetId).split("/")[0]); else if (r.type === "listing") go("listing", r.targetId); else if (r.targetUid) go("member", r.targetUid); });
          mb.querySelectorAll("[data-rrm]").forEach(b => b.onclick = async () => { const r = byR(b.dataset.rrm); if (r.type !== "post" && r.type !== "comment" && r.type !== "listing") { toast("Members and chats can't be removed — pause the member instead"); return; } if (!confirm("Remove the reported " + r.type + "?")) return; try { if (r.type === "post") await RDB.deletePost(r.targetId); else if (r.type === "comment") { const [p, c] = String(r.targetId).split("/"); await RDB.deleteComment(p, c); } else await RDB.review(r.targetId, false, "Removed by the moderator after a report"); await RDB.resolveReport(r.id, "Removed"); toast("Removed"); R.mod(); } catch (e) { err(e); } });
          mb.querySelectorAll("[data-rsus]").forEach(b => b.onclick = async () => { if (!confirm("Pause this member? They won't be able to post, list or message.")) return; try { await RDB.setSuspended(b.dataset.rsus, true); toast("Member paused"); } catch (e) { err(e); } });
          mb.querySelectorAll("[data-rdone]").forEach(b => b.onclick = async () => { try { await RDB.resolveReport(b.dataset.rdone, "Resolved"); R.mod(); window.updateBadges(); } catch (e) { err(e); } });
        } else {
          const ls = live.filter(l => l.status === "approved");
          mb.innerHTML = ls.length ? '<div class="lgrid">' + ls.map(l => '<div>' + window.listingCardHTML(l) + '<button class="btn alt small block" data-take="' + V.esc(l.id) + '">Take down</button></div>').join("") + '</div>' : '<div class="empty">No live listings.</div>';
          bindL(mb);
          mb.querySelectorAll("[data-take]").forEach(b => b.onclick = () => V.ask("Take this listing down?", "Note for the seller (optional)", async (t, why) => { try { await RDB.review(b.dataset.take, false, why + (t ? " — " + t : "")); toast("Taken down"); R.mod(); } catch (e) { err(e); } }, { choices: REASONS, ok: "Take down" }));
        }
      } catch (e) { box.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
    })();
  };
})();
