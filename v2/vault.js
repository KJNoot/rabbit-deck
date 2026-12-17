/* Rabbit Deck v2 shell: welcome, home, animals, profiles, studio, settings.
   Loads after the original app files and wraps render() so every old page keeps working. */
(function () {
  const CFG = window.RD_CONFIG || {};
  const APP = CFG.appName || "Rabbit Deck";
  const LS = { entered: "rdv2.entered", look: "rdv2.look", fx: "rdv2.fxoff", migr: "rdv2.migrated" };
  window.VROUTES = window.VROUTES || {};
  const V = window.V = {};

  // ---------- small helpers ----------
  V.esc = esc;
  V.today = function () { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  V.when = function (t) { if (!t) return ""; const d = new Date(t), s = (Date.now() - d) / 1000; if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago"; if (s < 86400) return Math.floor(s / 3600) + " h ago"; if (s < 86400 * 7) return Math.floor(s / 86400) + " d ago"; return d.toLocaleDateString(); };
  V.date = function (s) { if (!s) return ""; const d = new Date(s.length === 10 ? s + "T12:00:00" : s); return isNaN(d) ? s : d.toLocaleDateString(); };
  V.initial = (n) => esc(String(n || "?").trim().charAt(0).toUpperCase() || "?");
  V.av = (n) => '<span class="av">' + V.initial(n) + '</span>';
  V.money = (p) => (p === "" || p == null || isNaN(+p)) ? "Ask" : "$" + (+p).toLocaleString(undefined, { maximumFractionDigits: 2 });
  V.isSold = r => String((r && r.status) || "").trim().toLowerCase() === "sold";
  V.emptyBox = (icon, title, text, btns) => '<div class="emptybox"><div class="eb-ic">' + icon + '</div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' + (btns ? '<div class="eb-btns">' + btns + '</div>' : '') + '</div>';
  V.back = (to, label, id) => '<button class="back-link" data-go="' + esc(to) + '"' + (id ? ' data-id="' + esc(id) + '"' : "") + '>‹ ' + esc(label) + '</button>';
  V.kris = (html) => '<div class="kris"><span class="kav">K</span><div><b style="color:var(--gold2)">Kris</b><div>' + html + '</div></div></div>';
  V.crest = function (cls) { return '<svg class="' + (cls || "") + '" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="cg' + (cls || "x") + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".5" stop-color="#e6b84a"/><stop offset="1" stop-color="#8a5a14"/></linearGradient></defs>' +
    '<path d="M30 22 L36 10 L43 19 L50 6 L57 19 L64 10 L70 22 Z" fill="url(#cg' + (cls || "x") + ')"/>' +
    '<circle cx="50" cy="56" r="30" fill="#2a0f47" stroke="url(#cg' + (cls || "x") + ')" stroke-width="3"/>' +
    '<path d="M18 70 Q10 50 20 32 M82 70 Q90 50 80 32" stroke="url(#cg' + (cls || "x") + ')" stroke-width="3" fill="none"/>' +
    '<path d="M22 64l-6-3M20 56l-7-1M20 48l-6 1M22 40l-5 3M78 64l6-3M80 56l7-1M80 48l6 1M78 40l5 3" stroke="url(#cg' + (cls || "x") + ')" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M44 56 C40 46 39 32 43 28 C47 30 47 44 47 52 M56 56 C60 46 61 32 57 28 C53 30 53 44 53 52 M38 74 C38 62 43 54 50 54 C57 54 62 62 62 74 Z" fill="#120621" stroke="url(#cg' + (cls || "x") + ')" stroke-width="1.6"/></svg>'; };
  V.member = null; V.isAdmin = false;
  V.needMember = function () {
    if (V.member) return true;
    view().innerHTML = '<h2>Members only</h2><div class="sub">The social room, contest, chat and marketplace are for members of ' + esc(APP) + '.</div>' + (window.renderJoinBox ? window.renderJoinBox() : "") ;
    if (window.bindJoinBox) window.bindJoinBox();
    return false;
  };
  V.modal = function (html, onBind) {
    const m = document.getElementById("modal"); m.innerHTML = '<div class="box" style="max-width:440px;margin:12vh auto;background:#1d0b33;border:1px solid #b8862b;border-radius:16px;padding:16px">' + html + '</div>'; m.classList.remove("hidden");
    m.onclick = (e) => { if (e.target === m || e.target.closest("[data-close]")) V.closeModal(); };
    if (onBind) onBind(m);
  };
  V.closeModal = () => { const m = document.getElementById("modal"); m.classList.add("hidden"); m.innerHTML = ""; };
  V.ask = function (title, placeholder, cb, opts) {
    opts = opts || {};
    V.modal('<h3 style="margin-top:0">' + esc(title) + '</h3>' + (opts.choices ? '<select class="t" id="askSel">' + opts.choices.map(c => '<option>' + esc(c) + '</option>').join("") + '</select>' : "") + '<textarea class="t" id="askTxt" placeholder="' + esc(placeholder || "") + '" style="margin-top:8px"></textarea><div class="row" style="margin-top:10px"><button class="btn" id="askOk" style="flex:1">' + esc(opts.ok || "Send") + '</button><button class="btn alt" data-close>Cancel</button></div>', (m) => {
      m.querySelector("#askOk").onclick = () => { const s = m.querySelector("#askSel"); const t = m.querySelector("#askTxt").value.trim(); V.closeModal(); cb(t, s ? s.value : ""); };
    });
  };
  V.report = function (what) {
    if (!V.member) { toast("Please sign in first"); return; }
    V.ask("Report this to the moderator", "What's wrong? (optional)", async (t, why) => { try { await RDB.report(Object.assign({ reason: why, note: t.slice(0, 500) }, what)); toast("Thanks — the moderator will look at it"); } catch (e) { toast(e.message); } }, { choices: ["Not a pet or pet supply", "Scam or fake", "Mean or unsafe", "Animal welfare worry", "Spam", "Something else"], ok: "Send report" });
  };

  // ---------- data key change + bring over old cards ----------
  const OLD_KEY = "rabbitDeck.user.v1";
  function oldDeck() { try { const s = JSON.parse(localStorage.getItem(OLD_KEY)); if (s && Array.isArray(s.rabbits)) return s; } catch (e) {} return null; }
  function oldCount() { const s = oldDeck(); return s ? s.rabbits.filter(r => !r.sample).length : 0; }
  V.migrate = function () {
    const s = oldDeck(); if (!s) return 0;
    const have = new Set(state.rabbits.map(r => r.id));
    const rs = s.rabbits.filter(r => !r.sample && !have.has(r.id));
    state.rabbits.push(...rs);
    ["litters", "sales", "listings"].forEach(k => { state[k] = state[k] || []; const ids = new Set(state[k].map(x => x.id)); (s[k] || []).filter(x => !x.sample && !ids.has(x.id)).forEach(x => state[k].push(x)); });
    ["colorPrices", "owner"].forEach(k => { if (s[k] && !state[k]) state[k] = s[k]; });
    save(); localStorage.setItem(LS.migr, "1"); return rs.length;
  };
  state.listings = state.listings || []; state.styles = state.styles || [];

  // ---------- looks ----------
  function applyLook() {
    const L = localStorage.getItem(LS.look) || "vault";
    document.body.classList.remove("look-retro", "look-night"); if (L !== "vault") document.body.classList.add("look-" + L);
    document.body.classList.toggle("fxoff", localStorage.getItem(LS.fx) === "1");
  }
  applyLook();

  // ---------- top bar + bottom nav ----------
  const tb = document.querySelector(".topbar");
  tb.innerHTML = '<button class="vbrand" data-go="home">' + V.crest("tbcrest") + '<span style="min-width:0"><b>' + esc(APP) + '</b><small>' + esc(CFG.tagline || "") + '</small></span></button>' +
    '<button class="tbtn" data-go="chats" aria-label="Messages">💬<i class="dot" id="msgDot" hidden></i></button><button class="tbtn" data-go="account" aria-label="My account">👤</button>' +
    '<div class="searchwrap"><input id="search" type="search"></div>';
  document.title = APP;
  const NAV = [["home", "🏠", "Home"], ["deck", "🃏", "Animals"], ["studio", "🎨", "Card Studio"], ["social", "🏆", "Social"], ["market", "🛒", "Market"]];
  const nav = document.createElement("nav"); nav.className = "vnav"; nav.id = "vnav";
  nav.innerHTML = NAV.map(n => '<button data-go="' + n[0] + '"><span>' + n[1] + '</span>' + n[2] + '</button>').join("");
  document.body.appendChild(nav);
  const NAVMAP = { home: "home", deck: "deck", animal: "deck", add: "deck", edit: "deck", card: "deck", classic: "deck", studio: "studio", build: "studio", social: "social", post: "social", member: "social", members: "social", chats: "social", chat: "social", account: "social", join: "social", pairing: "social", market: "market", listing: "market", newlisting: "market", editlisting: "market", mylistings: "market", receipts: "market", mod: "market" };
  V.setDot = (on) => { const d = document.getElementById("msgDot"); if (d) d.hidden = !on; };

  // ---------- routing ----------
  const baseParse = parseHash;
  parseHash = function () { baseParse(); if (!location.hash.replace(/^#\/?/, "")) route = { view: "welcome", id: null, extra: null }; }; /* opening the plain link always shows the front page */
  const prevRender = render;
  render = function () {
    const o = document.getElementById("b9sheet"); if (o) o.remove();
    if (V.closeCard) V.closeCard(); V.closeModal(); if (V.unsub) { try { V.unsub(); } catch (e) {} V.unsub = null; }
    const v = route.view;
    document.body.classList.remove("oncover");
    document.body.classList.toggle("onwelcome", v === "welcome");
    nav.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.go === (NAVMAP[v] || "")));
    const fn = OWN[v] || window.VROUTES[v];
    if (fn) { fn(); return; }
    prevRender();
    afterOld(v);
  };
  function afterOld(v) {
    document.body.classList.remove("oncover");
    view().querySelectorAll(".homelink").forEach(b => { b.textContent = "‹ Home"; });
    if (v === "more") {
      const rb = document.getElementById("resetBtn"); if (rb) rb.remove();
      view().querySelectorAll('[data-id="sunny"]').forEach(b => b.remove());
      view().insertAdjacentHTML("beforeend", '<button class="btn alt block" data-go="settings">⚙️ Settings, looks & backup</button>');
    }
    if (v === "add" || v === "edit") patchForm();
    if (v === "card") { const r = byId(route.id); if (r) { const hl = view().querySelector(".homelink"); if (hl) hl.remove(); const bl = view().querySelector(".back-link"); const html = V.back("animal", "Back to " + (r.name || "profile"), r.id) + '<div class="sub">Classic flip card and tools</div>'; if (bl) bl.outerHTML = html; else view().insertAdjacentHTML("afterbegin", html); } }
  }

  // ---------- welcome ----------
  function renderWelcome() {
    const m = CFG.motto || ["Your Animals.", "Your Legacy."];
    view().innerHTML = '<div class="welcome"><div class="wbg"></div><div class="wframe"></div><div class="wtop">' + V.crest("wcrest") +
      '<div class="wtitle">' + esc(APP) + '</div></div><div class="wspace"></div><div class="wbottom"><div class="wmotto">' + esc(m.join(" ")) + '</div>' +
      '<button class="wbtn main" id="wEnter">Enter the Vault <span style="margin-left:auto">›</span></button>' +
      '<button class="wbtn sec" id="wJoin">👤 Create Account</button></div></div>';
      '<div class="wtitle">' + esc(APP) + '</div><div class="wtag">' + esc(CFG.tagline || "") + '</div>' +
      '<div class="wmotto">' + m.map(esc).join("<br>") + '</div><div class="wswash"></div>' +
      '<button class="wbtn main" id="wEnter">Enter the Vault <span style="margin-left:auto">›</span></button>' +
      '<button class="wbtn sec" id="wJoin">👤 Create Account</button>' +
      '<div class="wfoot"><i>🐾</i>' + esc(CFG.footer || "") + '</div></div></div>';
    document.getElementById("wEnter").onclick = () => { localStorage.setItem(LS.entered, "1"); go("home"); };
    document.getElementById("wJoin").onclick = () => { localStorage.setItem(LS.entered, "1"); go("join"); };
  }

  // ---------- home ----------
  let homeSp = "all";
  function spCounts() { const c = {}; state.rabbits.forEach(r => { const s = speciesOf(r).id; c[s] = (c[s] || 0) + 1; }); return c; }
  function renderHome() {
    localStorage.setItem(LS.entered, "1");
    const c = spCounts(), n = state.rabbits.length, active = state.rabbits.filter(r => !V.isSold(r)).length;
    const oc = !localStorage.getItem(LS.migr) ? oldCount() : 0;
    const tiles = [
      ["deck", "🃏", "My Animals"], ["add", "➕", "Add an Animal"], ["studio", "🎨", "Card Studio", "star"],
      ["social/contest", "🏆", "Card Contest", "star"], ["social", "🖼️", "Show-off Wall"], ["chats", "💬", "Messages", "", "msg"],
      ["market", "🛒", "Marketplace"], ["chart", "🧬", "Chart & Breeding"], ["litters", "🐣", "Litters & Clutches"],
      ["tree", "🌳", "Family Tree"], ["sales", "💲", "Sale Records"], ["sell", "📝", "Draft for Other Sites"],
      ["members", "👥", "Members"], ["settings", "⚙️", "Settings"], ["more", "☰", "More Tools"]];
    if (V.isAdmin) tiles.splice(3, 0, ["mod", "🛡️", "Moderator", "star", "mod"]);
    const recent = state.rabbits.slice(-8).reverse();
    view().innerHTML =
      '<div class="hhero"><div class="in"><h2>' + esc(CFG.motto ? CFG.motto.join(" ") : "Welcome") + '</h2><p>' + (n ? "Your vault has " + n + " animal" + (n === 1 ? "" : "s") + "." : "Your vault is empty. Add your first animal to make its card.") + '</p>' +
      '<div class="hstats"><div class="hstat"><b>' + active + '</b><span>Active</span></div><div class="hstat"><b>' + (state.litters || []).length + '</b><span>Litters</span></div><div class="hstat"><b>' + (state.sales || []).length + '</b><span>Sold</span></div></div></div></div>' +
      (oc ? '<div class="notice">📦 Found <b>' + oc + '</b> card' + (oc === 1 ? "" : "s") + ' from the first ' + esc(APP) + ' on this device. <div class="row" style="margin-top:8px"><button class="btn small" id="hMig">Bring them over</button><button class="btn alt small" id="hMigNo">Not now</button></div></div>' : "") +
      (!n ? V.kris('Start with <b>Add an Animal</b>. Put in what you know — name, photo, breed, birth date. Anything blank just stays off the card. Then open <b>Card Studio</b> to make it fancy.') : "") +
      '<div class="cats"><button class="cat ' + (homeSp === "all" ? "on" : "") + '" data-hsp="all">All <em>' + n + '</em></button>' + SPECIES.map(s => '<button class="cat ' + (homeSp === s.id ? "on" : "") + '" data-hsp="' + s.id + '">' + s.icon + " " + esc(s.label) + ' <em>' + (c[s.id] || 0) + '</em></button>').join("") + '</div>' +
      '<div class="igrid">' + tiles.map(t => '<button class="itile ' + (t[3] || "") + '" data-hgo="' + t[0] + '"><i>' + t[1] + '</i>' + esc(t[2]) + (t[4] ? '<span class="badge" data-badge="' + t[4] + '" hidden></span>' : "") + '</button>').join("") + '</div>' +
      (recent.length ? '<div class="hsec"><h3>Recently added</h3><button data-go="deck">See all ›</button></div><div class="hscroll">' + recent.map(r => '<div data-aopen="' + esc(r.id) + '">' + vaultCard(r, { mini: true, noTilt: true }) + '</div>').join("") + '</div>' : "") +
      '<div class="info" style="text-align:center;margin-top:18px;opacity:.75">' + esc(CFG.footer || "") + '</div>';
    view().querySelectorAll("[data-hgo]").forEach(b => b.onclick = () => { const [a, id] = b.dataset.hgo.split("/"); go(a, id); });
    view().querySelectorAll("[data-hsp]").forEach(b => b.onclick = () => { homeSp = b.dataset.hsp; deckSp = homeSp; go("deck"); });
    const hm = document.getElementById("hMig"); if (hm) hm.onclick = () => { const k = V.migrate(); toast(k + " card" + (k === 1 ? "" : "s") + " brought over"); renderHome(); };
    const hn = document.getElementById("hMigNo"); if (hn) hn.onclick = () => { localStorage.setItem(LS.migr, "later"); renderHome(); };
    if (window.updateBadges) window.updateBadges();
  }

  // ---------- animals ----------
  let deckSp = "all", deckSex = "all", deckStatus = "active", deckSort = "new", deckQ = "";
  function renderAnimals() {
    const sexes = [["all", "Any sex"], ["Buck", "Males"], ["Doe", "Females"]];
    let list = state.rabbits.slice();
    if (deckSp !== "all") list = list.filter(r => speciesOf(r).id === deckSp);
    if (deckSex !== "all") list = list.filter(r => r.sex === deckSex);
    if (deckStatus === "active") list = list.filter(r => !V.isSold(r)); else if (deckStatus === "sold") list = list.filter(r => r.status === "sold"); else if (deckStatus === "confirm") list = list.filter(r => r.colorStatus === "predicted");
    if (deckQ) { const q = deckQ.toLowerCase(); list = list.filter(r => [r.name, r.breed, r.color, r.ear, r.registration].some(x => String(x || "").toLowerCase().includes(q))); }
    if (deckSort === "new") list.reverse(); else if (deckSort === "name") list.sort((a, b) => String(a.name).localeCompare(b.name)); else if (deckSort === "age") list.sort((a, b) => String(a.birth || "9").localeCompare(String(b.birth || "9")));
    const c = spCounts();
    view().innerHTML = '<h2>My Animals <span style="font-size:14px;color:var(--muted)">(' + state.rabbits.length + ')</span></h2>' +
      '<div class="sbar"><input class="t" id="aQ" type="search" placeholder="Search name, breed, color, ID…" value="' + esc(deckQ) + '"><button class="btn" data-go="add">＋ Add</button></div>' +
      '<div class="cats"><button class="cat ' + (deckSp === "all" ? "on" : "") + '" data-asp="all">All</button>' + SPECIES.map(s => '<button class="cat ' + (deckSp === s.id ? "on" : "") + '" data-asp="' + s.id + '">' + s.icon + " " + esc(s.label) + ' <em>' + (c[s.id] || 0) + '</em></button>').join("") + '</div>' +
      '<div class="row" style="margin-bottom:10px"><select class="t" id="aSex" style="flex:1">' + sexes.map(s => '<option value="' + s[0] + '"' + (deckSex === s[0] ? " selected" : "") + '>' + s[1] + '</option>').join("") + '</select>' +
      '<select class="t" id="aStatus" style="flex:1"><option value="active">Active</option><option value="sold">Sold</option><option value="all">All</option><option value="confirm">Color to confirm</option></select>' +
      '<select class="t" id="aSort" style="flex:1"><option value="new">Newest</option><option value="name">Name</option><option value="age">Oldest first</option></select></div>' +
      (list.length ? '<div class="agrid">' + list.map(r => '<div class="acell" data-aopen="' + esc(r.id) + '">' + vaultCard(r, { mini: true, noTilt: true }) + '<div class="acap"><span>' + speciesOf(r).icon + " " + esc(sexLabel(r)) + '</span><span>' + (r.status === "sold" ? '<span class="pill red">Sold</span>' : r.colorStatus === "predicted" ? '<span class="pill gold">Confirm color</span>' : "") + '</span></div></div>').join("") + '</div>'
        : (state.rabbits.length ? '<div class="empty"><b>🐾</b>No animals match these filters.</div>' : V.emptyBox("🐾", "Add your first animal", "Put in a name and a photo, and it gets its own card.", '<button class="btn" data-go="add">＋ Add your first animal</button>')));
    document.getElementById("aStatus").value = deckStatus; document.getElementById("aSort").value = deckSort;
    const q = document.getElementById("aQ"); q.oninput = () => { deckQ = q.value; const pos = q.selectionStart; renderAnimals(); const n = document.getElementById("aQ"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
    view().querySelectorAll("[data-asp]").forEach(b => b.onclick = () => { deckSp = b.dataset.asp; homeSp = deckSp; renderAnimals(); });
    document.getElementById("aSex").onchange = (e) => { deckSex = e.target.value; renderAnimals(); };
    document.getElementById("aStatus").onchange = (e) => { deckStatus = e.target.value; renderAnimals(); };
    document.getElementById("aSort").onchange = (e) => { deckSort = e.target.value; renderAnimals(); };
  }
  document.addEventListener("click", (e) => { const a = e.target.closest("[data-aopen]"); if (a && !e.target.closest("button")) go("animal", a.dataset.aopen); });

  // ---------- add / edit form: species + extra fields ----------
  const EXTRA_COMMON = [["registration", "Registration no."], ["showResult", "Show result / award"], ["rabbitry", "Breeder / rabbitry name (shows on card)"]];
  function patchForm() {
    const editing = route.view === "edit" ? byId(route.id) : null;
    const r = editing || {};
    let sp = editing ? speciesOf(editing).id : (deckSp !== "all" ? deckSp : "rabbit");
    const h2 = view().querySelector("h2"); if (h2 && !editing) h2.textContent = "Add an Animal";
    const photoLabel = view().querySelector("label.f");
    if (photoLabel) photoLabel.insertAdjacentHTML("beforebegin", '<label class="f">What kind of animal?</label><div class="cats" id="fSpPick">' + SPECIES.map(s => '<button type="button" class="cat" data-fsp="' + s.id + '">' + s.icon + " " + esc(s.one) + '</button>').join("") + '</div>');
    const health = document.getElementById("fHealth");
    if (health) health.insertAdjacentHTML("afterend", '<div id="fExtraBox"></div><label class="f">Card line (short note that can show on the card)</label><input class="t" id="fCardNote" maxlength="90" value="' + esc(r.cardNote || "") + '" placeholder="e.g. Best of Breed 2026">' +
      '<label class="f">Notes (temperament, goals — private)</label><textarea class="t" id="fNotes">' + esc(r.notes || "") + '</textarea>');
    const dam = document.getElementById("fDam");
    if (dam) { const gp = document.getElementById("gpPreview"); gp.insertAdjacentHTML("afterend", '<div class="grid2"><div><label class="f">Or type the sire\'s name</label><input class="t" id="fSireName" value="' + esc(r.sireName || "") + '" placeholder="If not in your vault"></div><div><label class="f">Or type the dam\'s name</label><input class="t" id="fDamName" value="' + esc(r.damName || "") + '" placeholder="If not in your vault"></div></div><div class="info">The full 3-generation pedigree can be typed in on the profile\'s Pedigree tab.</div>'); }
    const geneH = [...view().querySelectorAll("h3")].find(h => /Gene codes/.test(h.textContent));
    const geneBits = geneH ? [geneH, geneH.nextElementSibling, view().querySelector(".genes")] : [];
    const colorSel = document.getElementById("fColor"); const colorHTML = colorSel ? colorSel.outerHTML : "";
    const ear = document.getElementById("fEar"); if (ear && ear.previousElementSibling) ear.previousElementSibling.textContent = "ID / ear / tattoo";
    function apply() {
      const S = speciesById(sp);
      view().querySelectorAll("[data-fsp]").forEach(b => b.classList.toggle("on", b.dataset.fsp === sp));
      const sx = document.getElementById("fSex"); if (sx) [...sx.options].forEach(o => { if (o.value === "Buck") o.textContent = S.male; if (o.value === "Doe") o.textContent = S.female; });
      const sl = document.getElementById("fSire"), dl = document.getElementById("fDam");
      if (sl && sl.previousElementSibling) sl.previousElementSibling.textContent = "Sire (" + S.male.toLowerCase() + ")";
      if (dl && dl.previousElementSibling) dl.previousElementSibling.textContent = "Dam (" + S.female.toLowerCase() + ")";
      geneBits.forEach(el => { if (el) el.style.display = S.genetics ? "" : "none"; });
      const cur = document.getElementById("fColor"); const val = cur ? cur.value : (r.color || "");
      if (cur) { if (S.genetics && cur.tagName !== "SELECT") { cur.outerHTML = colorHTML; document.getElementById("fColor").value = val; } else if (!S.genetics && cur.tagName === "SELECT") { cur.outerHTML = '<input class="t" id="fColor" placeholder="Color / markings" value="' + esc(val || r.color || "") + '">'; } }
      const dlb = document.getElementById("breeds"); if (dlb) dlb.innerHTML = S.id === "rabbit" ? "<option>Flemish Giant</option><option>Continental Giant</option><option>New Zealand</option><option>Californian</option>" : "";
      const box = document.getElementById("fExtraBox");
      if (box) box.innerHTML = '<div class="grid2">' + S.extra.concat(EXTRA_COMMON.map(x => ({ k: x[0], label: x[1] }))).map(x => '<div><label class="f">' + esc(x.label) + '</label><input class="t" data-fx="' + x.k + '" value="' + esc((r.extra && r.extra[x.k]) || r[x.k] || "") + '"></div>').join("") + '</div>';
      const sb = document.getElementById("saveRabbit"); if (sb) sb.textContent = editing ? "Save changes" : "Save " + S.one.toLowerCase() + " & make card";
    }
    view().querySelectorAll("[data-fsp]").forEach(b => b.onclick = () => { sp = b.dataset.fsp; apply(); });
    apply();
    const sb = document.getElementById("saveRabbit"); const orig = sb.onclick;
    sb.onclick = (ev) => {
      const before = state.rabbits.length;
      const extras = {}; view().querySelectorAll("[data-fx]").forEach(i => extras[i.dataset.fx] = i.value.trim());
      const more = { species: sp, cardNote: (document.getElementById("fCardNote") || {}).value || "", notes: (document.getElementById("fNotes") || {}).value || "", sireName: (document.getElementById("fSireName") || {}).value || "", damName: (document.getElementById("fDamName") || {}).value || "" };
      orig.call(sb, ev);
      const target = editing && state.rabbits.includes(editing) && route.view === "edit" ? editing : (state.rabbits.length > before ? state.rabbits[state.rabbits.length - 1] : null);
      if (!target) return;
      const S = speciesById(sp);
      target.extra = Object.assign({}, target.extra || {});
      S.extra.forEach(x => { target.extra[x.k] = extras[x.k] || ""; });
      EXTRA_COMMON.forEach(x => { target[x[0]] = extras[x[0]] || ""; });
      Object.keys(more).forEach(k => target[k] = String(more[k]).trim());
      if (!S.genetics) { target.genesSource = "none"; }
      if (target.weight && !(target.growth || []).length) target.growth = [{ date: V.today(), weight: target.weight, note: "From the add form" }];
      save(); go("animal", target.id);
    };
  }

  // ---------- animal profile ----------
  const TABS = [["overview", "🏠", "Overview"], ["card", "🃏", "Card"], ["pedigree", "🌳", "Pedigree"], ["growth", "📈", "Growth"], ["breeding", "💞", "Breeding"], ["health", "❤️", "Health"], ["records", "🏆", "Records"], ["media", "🖼️", "Media"]];
  function initials(s) { return String(s || "").split(/\s+/).filter(Boolean).map(w => w[0]).join("").slice(0, 3).toUpperCase(); }
  function wStr(w) { return w ? (typeof weightStr === "function" ? weightStr(w) : w + " lb") : ""; }
  function ageAt(birth, date) { if (!birth || !date) return ""; const b = new Date(birth + "T12:00:00"), d = new Date(date + "T12:00:00"); let m = (d.getFullYear() - b.getFullYear()) * 12 + d.getMonth() - b.getMonth(); let dd = d.getDate() - b.getDate(); if (dd < 0) { m--; dd += 30; } return m < 0 ? "" : (m ? m + " mo " : "") + dd + " d"; }
  function missing(r) {
    const S = speciesOf(r), out = [];
    if (!r.photo) out.push(["media", "Add a photo — it's the star of the card."]);
    if (!r.birth) out.push(["edit", "Add a birth date so the card can show age."]);
    if (!r.breed) out.push(["edit", "Add the breed."]);
    if (!r.color) out.push(["edit", "Add the color."]);
    if (!(r.growth || []).length) out.push(["growth", "Log a weight to start the growth chart."]);
    if (!r.sire && !r.dam && !r.sireName && !r.damName && !(r.pedNames && Object.keys(r.pedNames).length)) out.push(["pedigree", "Type in the parents to start the pedigree."]);
    if (S.genetics && (!r.genes || !LOCUS_KEYS.some(L => normPair(L, r.genes[L])))) out.push(["edit", "Enter any known color genes so the breeding predictor can use them."]);
    return out;
  }
  function renderAnimal() {
    const r = byId(route.id); if (!r) { go("deck"); return; }
    const S = speciesOf(r), tab = route.extra || "overview";
    const facts = [["📅", "DOB", V.date(r.birth)], ["🎨", "Color", r.color], ["⚖️", "Weight", wStr(r.weight)]]
      .concat(S.extra.map(x => ["📏", x.label, r.extra && r.extra[x.k]])).concat([["🏷️", "ID", r.ear], ["📜", "Reg", r.registration]]).filter(f => f[2]);
    const ed = edition(r);
    view().innerHTML = V.back("deck", "My Animals") +
      '<div class="phero"><div class="pimg' + (r.photo ? "" : " none") + '" style="' + (r.photo ? "background-image:url('" + esc(r.photo) + "')" : "") + '">' + (r.photo ? "" : S.icon) + '</div>' +
      '<div class="pin"><div class="pname">' + esc(r.name) + '<span class="psym">' + sexSymbol(r) + '</span></div><div class="pbreed">' + esc([r.breed, S.one].filter(Boolean)[0] || "") + (r.status === "sold" ? ' · <span class="pill red">Sold</span>' : "") + '</div>' +
      '<div class="pfacts">' + facts.map(f => '<div><i>' + f[0] + '</i><span>' + esc(f[1]) + ':</span> ' + esc(f[2]) + '</div>').join("") + '</div></div>' +
      '<div class="pcrest">' + V.crest("pcr") + '<b>' + esc(initials(r.breed) || S.icon) + '</b></div></div>' +
      '<div class="ptabs2">' + TABS.map(t => '<button class="' + (t[0] === tab ? "on" : "") + '" data-ptab="' + t[0] + '"><i>' + t[1] + '</i>' + t[2] + '</button>').join("") + '</div>' +
      '<div id="ptab"></div>';
    view().querySelectorAll("[data-ptab]").forEach(b => b.onclick = () => { history.replaceState(null, "", "#/animal/" + r.id + "/" + b.dataset.ptab); route.extra = b.dataset.ptab; renderAnimal(); });
    const box = document.getElementById("ptab");
    ({ overview: tOverview, card: tCard, pedigree: tPedigree, growth: tGrowth, breeding: tBreeding, health: tHealth, records: tRecords, media: tMedia }[tab] || tOverview)(r, box, S, ed);
  }
  function pp(r, path) { const n = pedName(r, path); const linked = linkedAt(r, path); return '<div class="pp ' + (n ? "" : "unk") + '"' + (linked ? ' data-aopen="' + esc(linked.id) + '"' : "") + '>' + (linked && linked.photo ? '<img src="' + esc(linked.photo) + '">' : "") + esc(n || "Unknown") + '</div>'; }
  function linkedAt(r, path) { let cur = r; for (const ch of path) { const k = ch === "F" ? "sire" : "dam"; cur = cur && cur[k] ? byId(cur[k]) : null; if (!cur) return null; } return cur; }
  function tOverview(r, box, S, ed) {
    const kids = state.rabbits.filter(x => x.sire === r.id || x.dam === r.id).length;
    const lits = (state.litters || []).filter(l => l.sire === r.id || l.dam === r.id);
    const hl = r.healthLog || [];
    const miss = missing(r);
    const rows = [["Species", S.one], ["Sex", sexLabel(r)], ["Breed", r.breed], ["Color", r.color], ["Birth date", V.date(r.birth)], ["Age", r.birth && typeof ageStr === "function" ? ageStr(r.birth) : ""], ["Weight", wStr(r.weight)]]
      .concat(S.extra.map(x => [x.label, r.extra && r.extra[x.k]])).concat([["Registration", r.registration], ["ID / tattoo", r.ear], ["Breeder", r.rabbitry], ["Card edition", ed.name]]);
    box.innerHTML =
      (miss.length ? V.kris("Here's what would make this profile and card more complete:<ul>" + miss.slice(0, 4).map(m => '<li><button data-fix="' + m[0] + '">' + esc(m[1]) + '</button></li>').join("") + "</ul>") : "") +
      '<div class="pnl gold"><h3>ℹ️ Profile</h3><div class="kv">' + rows.map(x => '<span>' + esc(x[0]) + ':</span><b>' + (x[1] ? esc(x[1]) : "—") + '</b>').join("") + '</div><button class="btn alt block" data-go="edit" data-id="' + esc(r.id) + '">✏️ Edit profile</button></div>' +
      '<div class="pnl"><h3>🌳 Pedigree <button class="more" data-ptab2="pedigree">Open ›</button></h3><div class="pedmini"><div class="gen">' + pp(r, "F") + pp(r, "M") + '</div><div class="gen">' + pp(r, "FF") + pp(r, "FM") + pp(r, "MF") + pp(r, "MM") + '</div></div></div>' +
      '<div class="pnl"><h3>📈 Measurements & Growth <button class="more" data-ptab2="growth">Open ›</button></h3>' + growthTable(r, 3) + '</div>' +
      '<div class="pgrid"><div class="pnl"><h3>💞 Breeding</h3><div class="kv"><span>' + esc(S.group[0].toUpperCase() + S.group.slice(1)) + 's</span><b>' + lits.length + '</b><span>Offspring</span><b>' + kids + '</b></div></div>' +
      '<div class="pnl"><h3>❤️ Health</h3><div class="kv"><span>Entries</span><b>' + hl.length + '</b><span>Last</span><b>' + (hl.length ? esc(V.date(hl[hl.length - 1].date)) : "—") + '</b></div></div></div>' +
      '<div class="pnl"><h3>📝 Notes</h3><textarea class="t" id="ovNotes" placeholder="Temperament, condition, show notes, goals…">' + esc(r.notes || "") + '</textarea></div>' +
      '<div class="row"><button class="btn" style="flex:1" data-go="build" data-id="' + esc(r.id) + '">🎨 Design card</button><button class="btn alt" style="flex:1" id="ovPost">🏆 Post to wall</button><button class="btn alt" style="flex:1" id="ovSell">🛒 List for sale</button></div>';
    box.querySelectorAll("[data-ptab2]").forEach(b => b.onclick = () => view().querySelector('[data-ptab="' + b.dataset.ptab2 + '"]').click());
    box.querySelectorAll("[data-fix]").forEach(b => b.onclick = () => { const f = b.dataset.fix; if (f === "edit") go("edit", r.id); else view().querySelector('[data-ptab="' + f + '"]').click(); });
    const nt = document.getElementById("ovNotes"); nt.onchange = () => { r.notes = nt.value; save(); toast("Notes saved"); };
    document.getElementById("ovPost").onclick = () => window.postCardToWall ? window.postCardToWall(r) : go("social");
    document.getElementById("ovSell").onclick = () => go("newlisting", r.id);
  }
  function tCard(r, box) {
    box.innerHTML = '<div class="bigcard">' + V.flipCard(vaultCard(r), vaultCardBack(r)) + '</div><button class="btn alt block flipbtn" id="cFlip">🔄 Flip card — see the back</button><div class="bhint">The front shows the photo and name. All the details are on the back. Tap the card to open it full screen.</div>' +
      '<button class="btn block studio-btn" data-go="build" data-id="' + esc(r.id) + '">🎨 Open Card Studio</button>' +
      '<div class="row"><button class="btn alt" style="flex:1" id="cPost">🏆 Post to wall / contest</button><button class="btn alt" style="flex:1" data-go="card" data-id="' + esc(r.id) + '">🔄 Classic flip card & tools</button></div>' +
      '<div class="info">The card only shows what you recorded. Edition: ' + esc(edition(r).why || edition(r).name) + '</div>';
    document.getElementById("cPost").onclick = () => window.postCardToWall ? window.postCardToWall(r) : go("social");
    const fc = box.querySelector(".flipc"), fb = document.getElementById("cFlip");
    fb.onclick = () => { fc.classList.toggle("turned"); fb.textContent = fc.classList.contains("turned") ? "🔄 Flip card — see the front" : "🔄 Flip card — see the back"; };
    fc.onclick = () => V.openCard({ front: vaultCard(r, { noTilt: true }), back: vaultCardBack(r), title: r.name, mine: true, actions: [{ label: "🎨 Design card", fn: () => go("build", r.id) }] });
  }

  // flip card markup: front + back, turned by adding .turned
  V.flipCard = (front, back) => '<div class="flipc"><div class="flipin"><div class="ff">' + front + '</div><div class="fb">' + back + '</div></div></div>';
  // Full-screen card view with a Flip button. opts: front, back, title, by, text, mine, ownerUid, post, actions[]
  V.openCard = function (o) {
    V.closeCard();
    const el = document.createElement("div"); el.className = "fsv"; el.id = "fsv";
    const isMine = o.mine || (V.member && o.ownerUid && o.ownerUid === V.member.uid);
    const blockedOwner = !!(V.member && o.ownerUid && (V.member.blocks || []).includes(o.ownerUid));
    el.innerHTML = '<button class="fsx" aria-label="Close">✕</button><div class="fscard">' + V.flipCard(o.front, o.back || o.front) + '</div>' +
      '<div class="fsinfo">' + (o.by ? '<div class="fsby">Card by <b>' + esc(o.by) + '</b>' + (o.votes != null ? " · ⭐ " + o.votes + " vote" + (o.votes === 1 ? "" : "s") : "") + '</div>' : "") + (o.text ? '<div class="fstext">' + esc(o.text) + '</div>' : "") +
      '<div class="fsbar"><button class="btn flipbtn" id="fsFlip">🔄 Flip</button>' +
      (o.ownerUid && !isMine && V.member ? '<button class="btn" id="fsMsg"' + (blockedOwner ? " disabled" : "") + '>✉️ Message owner</button>' : "") +
      (o.post ? '<button class="btn alt" id="fsVote"' + (isMine ? " disabled" : "") + '>⭐ ' + (o.voted ? "Voted" : "Vote") + '</button><button class="btn alt" id="fsTalk">💬 Comments</button>' : "") +
      (o.actions || []).map((a, i) => '<button class="btn alt" data-fsa="' + i + '">' + esc(a.label) + '</button>').join("") + '</div>' +
      '<div class="fshint">' + (o.back ? "Tap Flip to turn the card over and see the details on the back." : "") + '</div></div>';
    document.body.appendChild(el); document.body.style.overflow = "hidden";
    const fc = el.querySelector(".flipc");
    el.querySelector("#fsFlip").onclick = () => fc.classList.toggle("turned");
    fc.onclick = () => fc.classList.toggle("turned");
    el.querySelector(".fsx").onclick = () => V.closeCard();
    el.onclick = (e) => { if (e.target === el) V.closeCard(); };
    const msg = el.querySelector("#fsMsg"); if (msg) msg.onclick = async () => { try { const id = await RDB.openChat(o.ownerUid, "Card: " + (o.title || "")); V.closeCard(); go("chat", id); } catch (e) { toast(e.message); } };
    const vote = el.querySelector("#fsVote"); if (vote) vote.onclick = async () => { try { await RDB.toggleLike(o.post.id); const p = await RDB.getPost(o.post.id); const me = V.member.uid; o.voted = (p.likes || []).includes(me); o.votes = (p.likes || []).length; vote.textContent = "⭐ " + (o.voted ? "Voted" : "Vote"); const by = el.querySelector(".fsby"); if (by) by.innerHTML = 'Card by <b>' + esc(o.by) + '</b> · ⭐ ' + o.votes + " vote" + (o.votes === 1 ? "" : "s"); if (o.onChange) o.onChange(); } catch (e) { toast(e.message); } };
    const talk = el.querySelector("#fsTalk"); if (talk) talk.onclick = () => { V.closeCard(); go("post", o.post.id); };
    el.querySelectorAll("[data-fsa]").forEach(b => b.onclick = () => { V.closeCard(); o.actions[+b.dataset.fsa].fn(); });
    V.fsKey = (e) => { if (e.key === "Escape") V.closeCard(); }; document.addEventListener("keydown", V.fsKey);
  };
  V.closeCard = function () { const el = document.getElementById("fsv"); if (el) el.remove(); document.body.style.overflow = ""; if (V.fsKey) { document.removeEventListener("keydown", V.fsKey); V.fsKey = null; } };
  // open a posted card (from the contest or wall) full screen
  V.openPostCard = async function (postId, onChange) {
    try { const p = await RDB.getPost(postId); if (!p || !p.card) { go("post", postId); return; } const me = V.member && V.member.uid;
      V.openCard({ front: cardFromModel(p.card, { noTilt: true }), back: cardFromModel(p.card, { back: true }), title: p.card.name, by: p.name, text: p.text, ownerUid: p.uid, post: p, votes: (p.likes || []).length, voted: me && (p.likes || []).includes(me), onChange });
    } catch (e) { toast(e.message); }
  };
  function tPedigree(r, box) {
    r.pedNames = r.pedNames || {};
    const gens = [["Parents", ["F", "M"]], ["Grandparents", ["FF", "FM", "MF", "MM"]], ["Great-grandparents", ["FFF", "FFM", "FMF", "FMM", "MFF", "MFM", "MMF", "MMM"]]];
    box.innerHTML = '<div class="pnl gold"><h3>🌳 Pedigree (3 generations)</h3><div class="pedmini"><div class="gen">' + pp(r, "F") + pp(r, "M") + '</div><div class="gen">' + ["FF", "FM", "MF", "MM"].map(p => pp(r, p)).join("") + '</div></div>' +
      '<div class="info" style="margin-top:8px">' + pedCount(r) + ' of 14 ancestors recorded.' + (pedCount(r) === 14 ? " The card can show the Pedigree Edition badge. (This is not a registration.)" : "") + '</div></div>' +
      '<div class="pnl pedform"><h3>✏️ Type in names</h3><div class="info">Names from animals in your vault fill in by themselves and are shown in gold. Type the rest.</div>' +
      gens.map(g => '<h4>' + g[0] + '</h4>' + g[1].map(p => { const L = linkedAt(r, p); return '<div class="pf"><span>' + esc(PED_LABELS[p]) + '</span>' + (L ? '<b style="color:var(--gold2)">' + esc(L.name) + '</b>' : '<input class="t" data-pedn="' + p + '" value="' + esc(r.pedNames[p] || (p === "F" ? r.sireName : p === "M" ? r.damName : "") || "") + '">') + '</div>'; }).join("")).join("") +
      '<button class="btn block" id="pedSave">Save pedigree</button></div>' +
      '<div class="row"><button class="btn alt" style="flex:1" data-go="pedigree" data-id="' + esc(r.id) + '">📜 Printable pedigree</button><button class="btn alt" style="flex:1" data-go="tree">🌳 Family tree</button></div>';
    document.getElementById("pedSave").onclick = () => { box.querySelectorAll("input[data-pedn]").forEach(i => { const p = i.getAttribute("data-pedn"), v = i.value.trim(); if (p === "F") r.sireName = v; else if (p === "M") r.damName = v; if (v) r.pedNames[p] = v; else delete r.pedNames[p]; }); save(); toast("Pedigree saved"); renderAnimal(); };
    box.querySelectorAll("input[data-pedn]").forEach(i => i.addEventListener("click", (e) => e.stopPropagation()));
  }
  function growthTable(r, limit) {
    const g = (r.growth || []).slice().sort((a, b) => String(b.date).localeCompare(a.date));
    if (!g.length) return '<div class="empty" style="padding:8px">No measurements yet.</div>';
    return '<table class="vt"><tr><th>Date</th><th>Age</th><th>Weight</th><th>Notes</th></tr>' + g.slice(0, limit || 999).map(x => '<tr><td>' + esc(V.date(x.date)) + '</td><td>' + esc(ageAt(r.birth, x.date) || "—") + '</td><td>' + esc(wStr(x.weight) || "—") + '</td><td>' + esc(x.note || "—") + '</td></tr>').join("") + '</table>';
  }
  function growthChart(r) {
    const g = (r.growth || []).filter(x => x.weight && x.date).slice().sort((a, b) => String(a.date).localeCompare(b.date));
    if (g.length < 2) return '<div class="info">Log two or more weights to see the chart.</div>';
    const t = g.map(x => new Date(x.date + "T12:00:00").getTime()), w = g.map(x => +x.weight);
    const t0 = Math.min(...t), t1 = Math.max(...t), w0 = Math.min(...w) * 0.9, w1 = Math.max(...w) * 1.05;
    const X = (v) => 30 + (t1 === t0 ? 0 : (v - t0) / (t1 - t0)) * 260, Y = (v) => 130 - (w1 === w0 ? 0.5 : (v - w0) / (w1 - w0)) * 110;
    const pts = g.map((x, i) => X(t[i]).toFixed(1) + "," + Y(w[i]).toFixed(1)).join(" ");
    return '<svg class="gchart" viewBox="0 0 300 150"><line x1="30" y1="130" x2="295" y2="130" stroke="#6b4a9a"/><line x1="30" y1="15" x2="30" y2="130" stroke="#6b4a9a"/>' +
      '<text x="2" y="20" fill="#c9b8e6" font-size="9">' + w1.toFixed(1) + '</text><text x="2" y="130" fill="#c9b8e6" font-size="9">' + w0.toFixed(1) + '</text>' +
      '<polyline points="' + pts + '" fill="none" stroke="#e6b84a" stroke-width="2.5"/>' + g.map((x, i) => '<circle cx="' + X(t[i]).toFixed(1) + '" cy="' + Y(w[i]).toFixed(1) + '" r="3.5" fill="#f7dc8a"/>').join("") + '</svg><div class="info" style="text-align:center">Weight in lb over time</div>';
  }
  function tGrowth(r, box) {
    box.innerHTML = '<div class="pnl gold"><h3>📈 Growth chart</h3>' + growthChart(r) + '</div>' +
      '<div class="pnl"><h3>➕ Log a measurement</h3><div class="grid2"><div><label class="f">Date</label><input class="t" type="date" id="gDate" value="' + V.today() + '"></div><div><label class="f">Weight (lb)</label><input class="t" type="number" step="0.01" id="gW"></div></div><label class="f">Note</label><input class="t" id="gN" placeholder="optional"><button class="btn block" id="gAdd">Add</button></div>' +
      '<div class="pnl"><h3>📋 All measurements</h3>' + growthTable(r) + ((r.growth || []).length ? '<button class="btn alt small" id="gUndo" style="margin-top:8px">Remove last added</button>' : "") + '</div>';
    document.getElementById("gAdd").onclick = () => { const d = document.getElementById("gDate").value, w = parseFloat(document.getElementById("gW").value); if (!d || !(w > 0)) { toast("Enter a date and weight"); return; } r.growth = r.growth || []; r.growth.push({ date: d, weight: w, note: document.getElementById("gN").value.trim() }); const latest = r.growth.slice().sort((a, b) => String(b.date).localeCompare(a.date))[0]; r.weight = latest.weight; save(); toast("Added"); renderAnimal(); };
    const u = document.getElementById("gUndo"); if (u) u.onclick = () => { if (!confirm("Remove the last added measurement?")) return; r.growth.pop(); save(); renderAnimal(); };
  }
  function tBreeding(r, box, S) {
    const lits = (state.litters || []).filter(l => l.sire === r.id || l.dam === r.id);
    const kids = state.rabbits.filter(x => x.sire === r.id || x.dam === r.id);
    box.innerHTML = '<div class="pnl gold"><h3>💞 ' + esc(S.group[0].toUpperCase() + S.group.slice(1)) + 's</h3>' + (lits.length ? lits.map(l => { const mate = byId(l.sire === r.id ? l.dam : l.sire); return '<div class="mrow" data-litter="' + esc(l.id) + '"><div><b>' + (l.planned ? "Planned with " : "With ") + esc(mate ? mate.name : "unknown") + '</b><small>' + (l.born ? "Born " + esc(V.date(l.born)) : l.bred ? "Bred " + esc(V.date(l.bred)) : "No dates yet") + (l.born_alive ? " · " + l.born_alive + " born alive" : "") + '</small></div>›</div>'; }).join("") : '<div class="empty" style="padding:8px">None recorded yet.</div>') + '</div>' +
      '<div class="pnl"><h3>🐣 Offspring in your vault (' + kids.length + ')</h3>' + (kids.length ? '<div class="hscroll">' + kids.map(k => '<div data-aopen="' + esc(k.id) + '">' + vaultCard(k, { mini: true, noTilt: true }) + '</div>').join("") + '</div>' : '<div class="empty" style="padding:8px">None yet.</div>') + '</div>' +
      (S.genetics ? '<button class="btn block" data-go="breed" data-id="' + esc(r.id) + '">🧬 Plan a pairing (color predictor)</button>' : '<div class="info">The color predictor is for rabbits only right now. Genetics for ' + esc(S.label.toLowerCase()) + ' is a later research item.</div>') +
      '<div class="row"><button class="btn alt" style="flex:1" data-go="litters">🐣 All litters</button><button class="btn alt" style="flex:1" data-go="pairing">🤝 Members open to pairing</button></div>';
  }
  const HTYPES = ["Vet visit", "Vaccination", "Illness / injury", "Treatment / medicine", "Checkup", "Other"];
  function tHealth(r, box) {
    const hl = (r.healthLog || []).slice().sort((a, b) => String(b.date).localeCompare(a.date));
    box.innerHTML = '<div class="pnl"><h3>➕ Add a health entry</h3><div class="grid2"><div><label class="f">Date</label><input class="t" type="date" id="hDate" value="' + V.today() + '"></div><div><label class="f">Type</label><select class="t" id="hType">' + HTYPES.map(t => '<option>' + t + '</option>').join("") + '</select></div></div><label class="f">What happened</label><textarea class="t" id="hNote"></textarea><button class="btn block" id="hAdd">Add</button></div>' +
      '<div class="pnl gold"><h3>❤️ Health records</h3>' + (hl.length ? hl.map((h, i) => '<div class="comment"><div><b>' + esc(h.type) + '</b> <small>' + esc(V.date(h.date)) + '</small><br>' + esc(h.note) + '</div><button class="kebab" data-hdel="' + esc(h.id) + '">🗑</button></div>').join("") : '<div class="empty" style="padding:8px">No entries yet.</div>') + '</div>' +
      (r.health ? '<div class="pnl"><h3>📝 Health notes</h3>' + esc(r.health) + '</div>' : "");
    document.getElementById("hAdd").onclick = () => { const n = document.getElementById("hNote").value.trim(); if (!n) { toast("Write what happened"); return; } r.healthLog = r.healthLog || []; r.healthLog.push({ id: uid("h"), date: document.getElementById("hDate").value, type: document.getElementById("hType").value, note: n }); save(); toast("Added"); renderAnimal(); };
    box.querySelectorAll("[data-hdel]").forEach(b => b.onclick = () => { if (!confirm("Delete this entry?")) return; r.healthLog = r.healthLog.filter(h => h.id !== b.dataset.hdel); save(); renderAnimal(); });
  }
  function tRecords(r, box) {
    const sh = r.share = r.share || {};
    const sale = (state.sales || []).find(s => s.rabbit === r.id);
    box.innerHTML = '<div class="pnl gold"><h3>🏆 Records</h3><div class="kv"><span>Registration</span><b>' + esc(r.registration || "—") + '</b><span>Show result</span><b>' + esc(r.showResult || "—") + '</b><span>Breeder</span><b>' + esc(r.rabbitry || "—") + '</b><span>ID / tattoo</span><b>' + esc(r.ear || "—") + '</b><span>Status</span><b>' + (r.status === "sold" ? "Sold" : "Active") + '</b>' + (sale ? '<span>Sale</span><b>' + esc(V.date(sale.date)) + (sale.price ? " · $" + esc(sale.price) : "") + '</b>' : "") + '</div><button class="btn alt block" data-go="edit" data-id="' + esc(r.id) + '">✏️ Edit records</button>' + (r.status !== "sold" ? '<button class="btn alt block" data-go="sales" data-id="' + esc(r.id) + '">💲 Record a sale</button>' : "") + '</div>' +
      '<div class="pnl"><h3>🔒 What members can see when you share this card</h3>' +
      sw("ancestors", "Show parents & ancestors", "Lets members see the lineage on your shared card") + sw("hideReg", "Hide registration no.", "") + sw("hideId", "Hide ID / tattoo", "") + sw("pairing", "Open to pairing", "Members can find this animal in the pairing list and message you") + '</div>';
    function sw(k, l, s) { return '<label class="switch"><span>' + esc(l) + (s ? '<small>' + esc(s) + '</small>' : "") + '</span><input type="checkbox" data-sh="' + k + '"' + (sh[k] ? " checked" : "") + '></label>'; }
    box.querySelectorAll("[data-sh]").forEach(i => i.onchange = () => { sh[i.dataset.sh] = i.checked; save(); toast("Saved"); });
  }
  function tMedia(r, box) {
    r.media = r.media || []; if (r.photo && !r.media.includes(r.photo)) r.media.unshift(r.photo);
    box.innerHTML = '<div class="pnl gold"><h3>🖼️ Photos</h3>' + (r.media.length ? '<div class="media">' + r.media.map((m, i) => '<div><img src="' + esc(m) + '">' + (m === r.photo ? '<span class="pill gold main">Main</span>' : "") + '<div class="row" style="position:absolute;bottom:4px;left:4px;right:4px;justify-content:space-between">' + (m !== r.photo ? '<button class="btn small" data-mmain="' + i + '">★</button>' : '<span></span>') + '<button class="btn alt small" data-mdel="' + i + '">🗑</button></div></div>').join("") + '</div>' : '<div class="empty">No photos yet.</div>') +
      '<input type="file" id="mAdd" accept="image/*" multiple style="display:none"><button class="btn block" id="mAddBtn">📷 Add photos</button><div class="info">Tap ★ to make a photo the main one (used on the card).</div></div>';
    document.getElementById("mAddBtn").onclick = () => document.getElementById("mAdd").click();
    document.getElementById("mAdd").onchange = async (e) => { for (const f of e.target.files) { try { const d = await RDB.shrinkImage(f, 900, 0.8); r.media.push(d); if (!r.photo) r.photo = d; } catch (x) { toast(x.message); } } save(); renderAnimal(); };
    box.querySelectorAll("[data-mmain]").forEach(b => b.onclick = () => { r.photo = r.media[+b.dataset.mmain]; save(); renderAnimal(); });
    box.querySelectorAll("[data-mdel]").forEach(b => b.onclick = () => { if (!confirm("Remove this photo?")) return; const m = r.media.splice(+b.dataset.mdel, 1)[0]; if (m === r.photo) r.photo = r.media[0] || null; save(); renderAnimal(); });
  }

  // ---------- studio landing ----------
  function renderStudio() {
    const list = state.rabbits.slice().reverse();
    view().innerHTML = '<h2>🎨 Card Studio</h2><div class="sub">Pick an animal and make its card as fancy as you like — templates, foil, holo, fonts, stickers and more.</div>' +
      '<div class="row"><button class="btn alt" style="flex:1" data-go="social" data-id="contest">🏆 Card Contest</button><button class="btn alt" style="flex:1" data-go="add">＋ Add an animal</button></div>' +
      (list.length ? '<div class="agrid" style="margin-top:12px">' + list.map(r => '<div class="acell" data-sgo="' + esc(r.id) + '">' + vaultCard(r, { mini: true, noTilt: true }) + '<div class="acap"><span>' + esc(r.name) + '</span><span>Design ›</span></div></div>').join("") + '</div>' : V.emptyBox("🎨", "Build your first card", "Add an animal first, then design its card here in Card Studio.", '<button class="btn" data-go="add">＋ Add your first animal</button>'));
    view().querySelectorAll("[data-sgo]").forEach(b => b.onclick = () => go("build", b.dataset.sgo));
  }

  // ---------- settings ----------
  function renderSettings() {
    const L = localStorage.getItem(LS.look) || "vault";
    const oc = oldCount();
    view().innerHTML = V.back("home", "Home") + '<h2>⚙️ Settings</h2>' +
      '<div class="pnl"><h3>🎨 Look</h3><div class="seg wrap">' + [["vault", "Vault (purple & gold)"], ["retro", "Retro"], ["night", "Night Fair"]].map(x => '<button class="segb ' + (L === x[0] ? "on" : "") + '" data-look2="' + x[0] + '">' + x[1] + '</button>').join("") + '</div>' +
      '<label class="switch"><span>Card effects off<small>Stops holo and shine moving. Saves battery on older phones.</small></span><input type="checkbox" id="sFx"' + (localStorage.getItem(LS.fx) === "1" ? " checked" : "") + '></label></div>' +
      '<div class="pnl"><h3>🏷️ Your breeder / rabbitry name</h3><input class="t" id="sOwner" value="' + esc(state.owner || "") + '" placeholder="Shows at the bottom of your cards"><button class="btn alt block" id="sOwnerSave">Save name</button></div>' +
      '<div class="pnl"><h3>💾 Backup</h3><div class="info">Your animals are saved on this device. Export a backup file now and then.</div><button class="btn alt block" data-go="data">💾 Back up or restore</button>' + (oc ? '<button class="btn alt block" id="sMig">📦 Bring over ' + oc + ' card(s) from the first ' + esc(APP) + '</button>' : "") + '</div>' +
      '<div class="pnl"><h3>🌐 Members server</h3><div class="info">' + esc(RDB.failed ? "Could not reach the members server: " + RDB.failed : RDB.label) + '</div>' + (RDB.mode === "local" ? '<div class="notice">The social room, contest, chat and marketplace are working in <b>test mode</b> on this device only. Once the free members server is switched on, members will see each other.</div>' : "") + '</div>' +
      '<div class="pnl"><h3>🛡️ Safety</h3><div class="info">' + esc(APP) + ' never handles money. Buyers and sellers message each other in the app and arrange payment themselves. Every listing is checked by the moderator before it shows.</div></div>';
    view().querySelectorAll("[data-look2]").forEach(b => b.onclick = () => { localStorage.setItem(LS.look, b.dataset.look2); applyLook(); renderSettings(); });
    document.getElementById("sFx").onchange = (e) => { localStorage.setItem(LS.fx, e.target.checked ? "1" : "0"); applyLook(); };
    document.getElementById("sOwnerSave").onclick = () => { state.owner = document.getElementById("sOwner").value.trim().slice(0, 60); save(); toast("Saved"); };
    const m = document.getElementById("sMig"); if (m) m.onclick = () => { const k = V.migrate(); toast(k + " brought over"); renderSettings(); };
  }

  const MEMBER_ROUTES = ["social", "post", "member", "members", "chats", "chat", "account", "join", "pairing", "newpost", "market", "listing", "newlisting", "editlisting", "mylistings", "receipts", "mod"];
  const OWN = { welcome: renderWelcome, home: renderHome, deck: renderAnimals, animal: renderAnimal, studio: renderStudio, build: () => renderBuilder(), settings: renderSettings };
  V.rerender = () => render();

  // members state
  RDB.ready.then(() => {
    let lastUid = "start";
    RDB.onAuth(async (u) => { V.member = u; V.isAdmin = !!(u && RDB.isAdmin()); if (window.updateBadges) window.updateBadges(); const id = u ? u.uid : null; if (id !== lastUid) { const was = lastUid; lastUid = id; if (was !== "start" || RDB.mode !== "local") { if (MEMBER_ROUTES.includes(route.view) || route.view === "home") render(); } } });
  });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  setTimeout(() => { parseHash(); render(); }, 0);
})();

(function () { const tb = document.querySelector(".topbar"); if (!tb) return; const set = () => document.documentElement.style.setProperty("--tbh", Math.round(tb.getBoundingClientRect().height) + "px"); set(); if (window.ResizeObserver) new ResizeObserver(set).observe(tb); window.addEventListener("resize", set); })();
