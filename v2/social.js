/* Social room: members, show-off wall, card contest, comments, chat, pairing, report & block. */
(function () {
  const R = window.VROUTES, V = window.V, APP = (window.RD_CONFIG || {}).appName || "Rabbit Deck";
  const seenKey = "rdv2.chatSeen";
  const seen = () => { try { return JSON.parse(localStorage.getItem(seenKey)) || {}; } catch (e) { return {}; } };
  const markSeen = (id) => { const s = seen(); s[id] = Date.now(); localStorage.setItem(seenKey, JSON.stringify(s)); };
  const me = () => V.member;
  const blocked = (uid) => !!(me() && (me().blocks || []).includes(uid));
  const err = (e) => toast((e && e.message) || String(e));

  // ---------- join / sign in ----------
  let joinMode = "new";
  window.renderJoinBox = function () {
    return '<div class="pnl gold" id="joinBox"><div class="stabs"><button data-jm="new" class="' + (joinMode === "new" ? "on" : "") + '">Create account</button><button data-jm="in" class="' + (joinMode === "in" ? "on" : "") + '">Sign in</button></div>' +
      (joinMode === "new" ? '<label class="f">Your name or rabbitry name (members see this)</label><input class="t" id="jName" maxlength="60" autocomplete="nickname">' : "") +
      '<label class="f">Email</label><input class="t" id="jEmail" type="email" autocomplete="email"><label class="f">Password' + (joinMode === "new" ? " (6 or more characters)" : "") + '</label><input class="t" id="jPass" type="password" autocomplete="' + (joinMode === "new" ? "new-password" : "current-password") + '">' +
      (joinMode === "new" ? '<label class="switch"><span>I will only list pets and pet supplies, and I understand the app never handles money.</span><input type="checkbox" id="jAgree"></label>' : "") +
      '<button class="btn block" id="jGo">' + (joinMode === "new" ? "Create my account" : "Sign in") + '</button>' + (joinMode === "in" ? '<button class="btn alt small" id="jReset">Forgot password?</button>' : "") +
      (RDB.mode === "local" ? '<div class="notice">Test mode: accounts are saved on this device only until the free members server is switched on.</div>' : "") + '</div>';
  };
  window.bindJoinBox = function (after) {
    const b = document.getElementById("joinBox"); if (!b) return;
    b.querySelectorAll("[data-jm]").forEach(x => x.onclick = () => { joinMode = x.dataset.jm; b.outerHTML = window.renderJoinBox(); window.bindJoinBox(after); });
    document.getElementById("jGo").onclick = async () => {
      const email = document.getElementById("jEmail").value.trim(), pass = document.getElementById("jPass").value;
      try {
        await RDB.ready;
        if (joinMode === "new") { const name = document.getElementById("jName").value.trim(); if (!name) throw new Error("Please enter a name."); if (!document.getElementById("jAgree").checked) throw new Error("Please tick the box to agree."); await RDB.signUp(email, pass, name); toast("Welcome to " + APP + "!"); }
        else { await RDB.signIn(email, pass); toast("Signed in"); }
        V.member = RDB.me(); V.isAdmin = RDB.isAdmin(); window.updateBadges();
        if (after) after(); else if (route.view === "join") go("social"); else V.rerender();
      } catch (e) { err(e); }
    };
    const rs = document.getElementById("jReset"); if (rs) rs.onclick = async () => { try { await RDB.resetPassword(document.getElementById("jEmail").value.trim()); toast("Check your email for a reset link"); } catch (e) { err(e); } };
  };
  R.join = function () {
    if (me()) { go("social"); return; }
    view().innerHTML = '<h2>Join ' + V.esc(APP) + '</h2><div class="sub">Members can show off cards, vote in the Card Contest, chat, and buy and sell pets and pet supplies.</div>' + window.renderJoinBox();
    window.bindJoinBox();
  };

  // ---------- badges ----------
  let badgeUnsub = null;
  window.updateBadges = async function () {
    if (!me()) { V.setDot(false); return; }
    if (!badgeUnsub) badgeUnsub = RDB.subscribe(() => window.updateBadges(), { chats: true });
    try {
      const cs = await RDB.listChats(); const s = seen();
      const unread = cs.filter(c => c.lastBy && c.lastBy !== me().uid && (c.updated || 0) > (s[c.id] || 0)).length;
      V.setDot(unread > 0);
      document.querySelectorAll('[data-badge="msg"]').forEach(b => { b.hidden = !unread; b.textContent = unread; });
      if (V.isAdmin) { const p = await RDB.listListings({ status: "pending" }); const rp = (await RDB.listReports()).filter(x => x.status === "open"); const n = p.length + rp.length; document.querySelectorAll('[data-badge="mod"]').forEach(b => { b.hidden = !n; b.textContent = n; }); }
    } catch (e) { /* quiet */ }
  };

  // ---------- post HTML ----------
  function postHTML(p, opts) {
    opts = opts || {};
    const mine = me() && p.uid === me().uid, liked = me() && (p.likes || []).includes(me().uid), n = (p.likes || []).length;
    const isCard = !!p.card;
    return '<div class="post" data-post="' + V.esc(p.id) + '"><div class="ph2"><span data-member="' + V.esc(p.uid) + '">' + V.av(p.name) + '</span><div class="who" data-member="' + V.esc(p.uid) + '"><b>' + V.esc(p.name) + '</b><small>' + V.when(p.created) + (isCard ? " · 🃏 Card" : "") + '</small></div><button class="kebab" data-pmenu="' + V.esc(p.id) + '">⋯</button></div>' +
      (p.text ? '<div class="ptext">' + V.esc(p.text) + '</div>' : "") +
      (isCard ? '<div class="pcard" data-popen="' + V.esc(p.id) + '">' + cardFromModel(p.card, {}) + '</div>' : "") +
      (p.photo ? '<img class="pphoto" src="' + V.esc(p.photo) + '" alt="" data-popen="' + V.esc(p.id) + '">' : "") +
      '<div class="pact"><button data-like="' + V.esc(p.id) + '" class="' + (liked ? "on" : "") + '"' + (mine ? ' disabled title="You can\'t vote for your own post"' : "") + '>' + (isCard ? "⭐ " + (liked ? "Voted" : "Vote") : "❤️ " + (liked ? "Liked" : "Like")) + ' · ' + n + '</button><button data-popen="' + V.esc(p.id) + '">💬 ' + (p.commentCount || 0) + '</button>' + (!mine ? '<button data-dm="' + V.esc(p.uid) + '">✉️ Message</button>' : "") + '</div></div>';
  }
  function bindPosts(root, reload) {
    root.querySelectorAll("[data-like]").forEach(b => b.onclick = async () => { try { await RDB.toggleLike(b.dataset.like); reload(); } catch (e) { err(e); } });
    root.querySelectorAll("[data-popen]").forEach(b => b.onclick = () => { const pe = b.closest("[data-post]"); const isCard = b.classList.contains("pcard") || b.classList.contains("pc"); if (isCard && pe) V.openPostCard(pe.dataset.post, reload); else go("post", b.dataset.popen); });
    root.querySelectorAll("[data-member]").forEach(b => b.onclick = () => go("member", b.dataset.member));
    root.querySelectorAll("[data-dm]").forEach(b => b.onclick = () => openDM(b.dataset.dm));
    root.querySelectorAll("[data-pmenu]").forEach(b => b.onclick = async () => {
      const p = await RDB.getPost(b.dataset.pmenu); if (!p) return;
      const mine = p.uid === me().uid;
      V.modal('<h3 style="margin-top:0">Post options</h3>' + (mine || V.isAdmin ? '<button class="btn alt block" id="pmDel">🗑 Remove post</button>' : "") + (!mine ? '<button class="btn alt block" id="pmRep">🚩 Report post</button><button class="btn alt block" id="pmBlk">⛔ Block ' + V.esc(p.name) + '</button>' : "") + '<button class="btn alt block" data-close>Close</button>', (m) => {
        const d = m.querySelector("#pmDel"); if (d) d.onclick = async () => { if (!confirm("Remove this post?")) return; try { await RDB.deletePost(p.id); V.closeModal(); toast("Removed"); if (route.view === "post") go("social"); else reload(); } catch (e) { err(e); } };
        const r = m.querySelector("#pmRep"); if (r) r.onclick = () => { V.closeModal(); V.report({ type: "post", targetId: p.id, targetUid: p.uid, summary: (p.text || (p.card ? "Card: " + p.card.name : "Photo post")).slice(0, 120) }); };
        const k = m.querySelector("#pmBlk"); if (k) k.onclick = () => blockMember(p.uid, p.name, reload);
      });
    });
  }
  async function blockMember(uid, name, after) {
    if (!confirm("Block " + name + "? You won't see their posts and they can't message you.")) return;
    try { await RDB.block(uid); V.member = RDB.me(); V.closeModal(); toast("Blocked"); if (after) after(); } catch (e) { err(e); }
  }
  async function openDM(uid, topic) { try { const id = await RDB.openChat(uid, topic || ""); go("chat", id); } catch (e) { err(e); } }
  window.openDM = openDM;

  // ---------- wall / contest / members ----------
  let period = "all";
  R.social = function () {
    if (!V.needMember()) return;
    const tab = route.id || "wall";
    view().innerHTML = '<h2>' + (tab === "contest" ? "🏆 Card Contest" : tab === "members" ? "👥 Members" : "🖼️ Show-off Wall") + '</h2>' +
      '<div class="stabs"><button data-st="wall" class="' + (tab === "wall" ? "on" : "") + '">Wall</button><button data-st="contest" class="' + (tab === "contest" ? "on" : "") + '">Contest</button><button data-st="members" class="' + (tab === "members" ? "on" : "") + '">Members</button><button data-st="chats">Chats</button></div>' +
      (RDB.mode === "local" ? '<div class="notice">Test mode: only accounts on this device show here until the free members server is switched on.</div>' : "") +
      '<div id="feed"><div class="empty">Loading…</div></div>';
    view().querySelectorAll("[data-st]").forEach(b => b.onclick = () => b.dataset.st === "chats" ? go("chats") : go("social", b.dataset.st));
    const feed = document.getElementById("feed");
    const load = tab === "contest" ? () => loadContest(feed) : tab === "members" ? () => loadMembers(feed) : () => loadWall(feed);
    load();
    if (tab !== "members") V.unsub = RDB.subscribe(() => { if (document.body.contains(feed)) load(); }, { posts: true });
  };
  async function loadWall(feed) {
    try {
      const ps = (await RDB.listPosts()).filter(p => !blocked(p.uid));
      feed.innerHTML = '<button class="btn block" data-go="newpost">＋ New post — show off a card or photo</button>' + (ps.length ? ps.map(p => postHTML(p)).join("") : V.emptyBox("🖼️", "Show off your first card", state.rabbits.length ? "Design a card in Card Studio, then post it here for other members to see." : "Add your first animal, build its card, then post it here for other members to see.", state.rabbits.length ? '<button class="btn" data-go="studio">🎨 Build your first card</button>' : '<button class="btn" data-go="add">＋ Add your first animal</button>'));
      bindPosts(feed, () => loadWall(feed));
    } catch (e) { feed.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
  }
  // Contest & show-off gallery: small thumbnails of the cards members designed. Tap one to open it full screen.
  function galHTML(p, rank) {
    return '<div class="gal" data-fsopen="' + V.esc(p.id) + '">' + (rank ? '<span class="grank">' + ["🥇 1st", "🥈 2nd", "🥉 3rd"][rank - 1] + '</span>' : "") + '<span class="gvotes">⭐ ' + (p.likes || []).length + '</span>' + cardFromModel(p.card, { mini: true, noTilt: true }) +
      '<div class="gcap">' + V.esc(p.card.name || "") + '<small>' + V.esc(p.name) + (me() && p.uid === me().uid ? " (you)" : "") + '</small></div></div>';
  }
  function bindGallery(root, reload) {
    root.querySelectorAll("[data-fsopen]").forEach(b => b.onclick = () => V.openPostCard(b.dataset.fsopen, reload));
  }
  async function loadContest(feed) {
    try {
      const lim = { week: 7, month: 30, all: 1e6 }[period] * 86400000;
      const ps = (await RDB.listPosts()).filter(p => p.card && !blocked(p.uid) && Date.now() - p.created < lim).sort((a, b) => (b.likes || []).length - (a.likes || []).length || a.created - b.created);
      feed.innerHTML = '<div class="seg">' + [["week", "This week"], ["month", "This month"], ["all", "All time"]].map(x => '<button class="segb ' + (period === x[0] ? "on" : "") + '" data-per="' + x[0] + '">' + x[1] + '</button>').join("") + '</div>' +
        '<div class="info">Tap any card to see it full screen, flip it over to read the details, vote, or message its owner. One vote per member per card, and you can\'t vote for your own. Most votes wins.</div>' +
        (ps.length ? '<div class="galgrid">' + ps.map((p, i) => galHTML(p, i < 3 && (p.likes || []).length ? i + 1 : 0)).join("") + '</div>' : V.emptyBox("🏆", "No cards entered yet", state.rabbits.length ? "Be the first to enter! Design a card in Card Studio and post it to the contest." : "Add your first animal, build its card, and enter it here.", state.rabbits.length ? '<button class="btn" data-go="studio">🎨 Build your first card</button>' : '<button class="btn" data-go="add">＋ Add your first animal</button>')) +
        '<button class="btn block studio-btn" data-go="studio">🎨 Design a card to enter</button>' +
        '<button class="btn alt block" data-go="newpost">＋ Post a card</button>';
      feed.querySelectorAll("[data-per]").forEach(b => b.onclick = () => { period = b.dataset.per; loadContest(feed); });
      bindGallery(feed, () => loadContest(feed));
    } catch (e) { feed.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
  }
  async function loadMembers(feed) {
    try {
      const ms = (await RDB.listMembers()).filter(m => !blocked(m.uid));
      feed.innerHTML = '<input class="t" id="mQ" type="search" placeholder="Search members"><div class="mlist" id="mList"></div>';
      const draw = () => { const q = document.getElementById("mQ").value.toLowerCase(); document.getElementById("mList").innerHTML = ms.filter(m => !q || (m.name + " " + m.location).toLowerCase().includes(q)).map(m => '<div class="mrow" data-member="' + V.esc(m.uid) + '">' + V.av(m.name) + '<div><b>' + V.esc(m.name) + (m.uid === me().uid ? " (you)" : "") + '</b><small>' + V.esc([m.location, (m.species || []).map(s => speciesById(s).icon).join(" ")].filter(Boolean).join(" · ") || "Member") + '</small></div>›</div>').join("") || '<div class="empty">No members found.</div>'; feed.querySelectorAll("[data-member]").forEach(b => b.onclick = () => go("member", b.dataset.member)); };
      document.getElementById("mQ").oninput = draw; draw();
    } catch (e) { feed.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
  }
  R.members = function () { go("social", "members"); };

  // ---------- new post ----------
  let npAnimal = null, npPhoto = null;
  window.postCardToWall = function (r) { npAnimal = r ? r.id : null; npPhoto = null; go("newpost"); };
  R.newpost = function () {
    if (!V.needMember()) return;
    const list = state.rabbits.slice().reverse();
    const r = npAnimal ? byId(npAnimal) : null;
    view().innerHTML = V.back("social", "Wall") + '<h2>New post</h2><div class="composer">' +
      '<label class="f">Show off a card (it enters the Card Contest)</label><select class="t" id="npA"><option value="">— No card —</option>' + list.map(x => '<option value="' + V.esc(x.id) + '"' + (r && r.id === x.id ? " selected" : "") + '>' + V.esc(speciesOf(x).icon + " " + x.name) + '</option>').join("") + '</select>' +
      '<div class="cprev" id="npPrev">' + (r ? vaultCard(r, { noTilt: true }) : "") + '</div>' +
      '<label class="f">Or add a photo</label><input type="file" id="npPh" accept="image/*"><div id="npPhPrev"></div>' +
      '<label class="f">Say something</label><textarea class="t" id="npT" maxlength="2000" placeholder="Tell everyone about this card…"></textarea>' +
      (r ? '<div class="info">Shared card follows the sharing switches on the animal\'s Records tab (' + (r.share && r.share.ancestors ? "lineage shown" : "lineage hidden") + ').</div>' : "") +
      '<button class="btn block" id="npGo">Post</button></div>';
    document.getElementById("npA").onchange = (e) => { npAnimal = e.target.value || null; const x = npAnimal ? byId(npAnimal) : null; document.getElementById("npPrev").innerHTML = x ? vaultCard(x, { noTilt: true }) : ""; };
    document.getElementById("npPh").onchange = async (e) => { try { npPhoto = await RDB.shrinkImage(e.target.files[0], 900, 0.75); document.getElementById("npPhPrev").innerHTML = '<img src="' + npPhoto + '" style="width:100%;border-radius:12px;margin-top:6px">'; } catch (x) { err(x); } };
    document.getElementById("npGo").onclick = async (ev) => {
      const text = document.getElementById("npT").value.trim(); const x = npAnimal ? byId(npAnimal) : null;
      if (!text && !x && !npPhoto) { toast("Add a card, a photo or some words"); return; }
      ev.target.disabled = true;
      try { const card = x ? await cardSnapshot(x) : null; if (card) card.design = Object.assign({}, card.design); await RDB.createPost({ text, photo: npPhoto, card }); npAnimal = null; npPhoto = null; toast("Posted!"); go("social", card ? "contest" : "wall"); }
      catch (e) { ev.target.disabled = false; err(e); }
    };
  };

  // ---------- post detail ----------
  R.post = function () {
    if (!V.needMember()) return;
    const id = route.id;
    view().innerHTML = V.back("social", "Wall") + '<div id="pd"><div class="empty">Loading…</div></div>';
    const pd = document.getElementById("pd");
    const load = async () => {
      try {
        const p = await RDB.getPost(id); if (!p) { pd.innerHTML = '<div class="empty">This post was removed.</div>'; return; }
        const cs = (await RDB.listComments(id)).filter(c => !blocked(c.uid));
        pd.innerHTML = postHTML(p) + '<div class="pnl"><h3>💬 Comments</h3>' + (cs.length ? cs.map(c => '<div class="comment">' + V.av(c.name) + '<div><b>' + V.esc(c.name) + '</b> <small>' + V.when(c.created) + '</small><br>' + V.esc(c.text) + '</div>' + (c.uid === me().uid || V.isAdmin ? '<button class="kebab" data-cdel="' + V.esc(c.id) + '">🗑</button>' : '<button class="kebab" data-crep="' + V.esc(c.id) + '" data-cuid="' + V.esc(c.uid) + '">🚩</button>') + '</div>').join("") : '<div class="empty" style="padding:8px">No comments yet.</div>') +
          '<textarea class="t" id="cT" maxlength="1000" placeholder="Write a comment…" style="margin-top:8px;min-height:60px"></textarea><button class="btn block" id="cGo">Comment</button></div>';
        bindPosts(pd, load);
        document.getElementById("cGo").onclick = async () => { const t = document.getElementById("cT").value.trim(); if (!t) return; try { await RDB.addComment(id, t); load(); } catch (e) { err(e); } };
        pd.querySelectorAll("[data-cdel]").forEach(b => b.onclick = async () => { if (!confirm("Remove this comment?")) return; try { await RDB.deleteComment(id, b.dataset.cdel); load(); } catch (e) { err(e); } });
        pd.querySelectorAll("[data-crep]").forEach(b => b.onclick = () => V.report({ type: "comment", targetId: id + "/" + b.dataset.crep, targetUid: b.dataset.cuid, summary: "Comment on a post" }));
      } catch (e) { pd.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
    };
    load();
    V.unsub = RDB.subscribe(() => { if (document.body.contains(pd) && !(document.activeElement && document.activeElement.id === "cT")) load(); }, { postId: id });
  };

  // ---------- member profile ----------
  R.member = function () {
    if (!V.needMember()) return;
    const uid = route.id;
    view().innerHTML = V.back("social", "Members", "members") + '<div id="mp"><div class="empty">Loading…</div></div>';
    const box = document.getElementById("mp");
    (async () => {
      try {
        const m = await RDB.getMember(uid); if (!m) { box.innerHTML = '<div class="empty">Member not found.</div>'; return; }
        const mine = uid === me().uid, isB = blocked(uid);
        const ps = (await RDB.listPosts()).filter(p => p.uid === uid);
        let ls = []; try { ls = (await RDB.listListings()).filter(l => l.uid === uid && l.status === "approved"); } catch (e) {}
        box.innerHTML = '<div class="pnl gold" style="text-align:center"><div style="display:flex;justify-content:center">' + V.av(m.name).replace('class="av"', 'class="av" style="width:64px;height:64px;font-size:28px;flex-basis:64px"') + '</div><h2 style="margin:8px 0 2px">' + V.esc(m.name) + '</h2><div class="sub">' + V.esc([m.location, (m.species || []).map(s => speciesById(s).icon + " " + speciesById(s).label).join(", ")].filter(Boolean).join(" · ")) + '</div>' + (m.bio ? '<div style="white-space:pre-wrap">' + V.esc(m.bio) + '</div>' : "") + (m.suspended ? '<div class="pill red">Paused by moderator</div>' : "") +
          (mine ? '<button class="btn alt block" data-go="account">Edit my profile</button>' : '<div class="row" style="margin-top:10px"><button class="btn" style="flex:1" id="mDM"' + (isB ? " disabled" : "") + '>✉️ Message</button><button class="btn alt" id="mBlk">' + (isB ? "Unblock" : "⛔ Block") + '</button><button class="btn alt" id="mRep">🚩</button></div>') +
          (V.isAdmin && !mine ? '<button class="btn alt block" id="mSus">' + (m.suspended ? "Un-pause this member" : "🛡️ Pause this member") + '</button>' : "") + '</div>' +
          (ls.length ? '<h3>🛒 For sale</h3><div class="lgrid">' + ls.map(l => window.listingCardHTML ? window.listingCardHTML(l) : "").join("") + '</div>' : "") +
          '<h3>🃏 Posts (' + ps.length + ')</h3>' + (ps.length ? ps.map(p => postHTML(p)).join("") : '<div class="empty" style="padding:8px">No posts yet.</div>');
        bindPosts(box, () => R.member());
        box.querySelectorAll("[data-lopen]").forEach(b => b.onclick = () => go("listing", b.dataset.lopen));
        const dm = document.getElementById("mDM"); if (dm) dm.onclick = () => openDM(uid);
        const bk = document.getElementById("mBlk"); if (bk) bk.onclick = async () => { if (isB) { await RDB.unblock(uid); V.member = RDB.me(); toast("Unblocked"); R.member(); } else blockMember(uid, m.name, () => R.member()); };
        const rp = document.getElementById("mRep"); if (rp) rp.onclick = () => V.report({ type: "member", targetId: uid, targetUid: uid, summary: "Member: " + m.name });
        const su = document.getElementById("mSus"); if (su) su.onclick = async () => { if (!confirm(m.suspended ? "Let this member post again?" : "Pause this member? They won't be able to post, list or message.")) return; try { await RDB.setSuspended(uid, !m.suspended); toast("Done"); R.member(); } catch (e) { err(e); } };
      } catch (e) { box.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
    })();
  };

  // ---------- chats ----------
  R.chats = function () {
    if (!V.needMember()) return;
    view().innerHTML = '<h2>💬 Messages</h2><div class="stabs"><button data-go="social">Wall</button><button data-go="social" data-id="contest">Contest</button><button data-go="social" data-id="members">Members</button><button class="on">Chats</button></div><div class="clist" id="cl"><div class="empty">Loading…</div></div>';
    const cl = document.getElementById("cl");
    const load = async () => {
      try {
        const cs = (await RDB.listChats()).filter(c => !blocked(c.members.find(x => x !== me().uid))); const s = seen();
        cl.innerHTML = cs.length ? cs.map(c => { const o = c.members.find(x => x !== me().uid); const nm = (c.names || {})[o] || "Member"; const un = c.lastBy && c.lastBy !== me().uid && (c.updated || 0) > (s[c.id] || 0); return '<div class="crow" data-chat="' + V.esc(c.id) + '">' + V.av(nm) + '<div><b>' + V.esc(nm) + (un ? ' <span class="pill red">new</span>' : "") + '</b><small>' + V.esc(c.topic ? "Re: " + c.topic + " — " : "") + V.esc(c.last || "No messages yet") + '</small></div><small style="flex:0 0 auto">' + V.when(c.updated) + '</small></div>'; }).join("") : '<div class="empty"><b>💬</b>No chats yet. Tap ✉️ Message on a post, member or listing to start one.</div>';
        cl.querySelectorAll("[data-chat]").forEach(b => b.onclick = () => go("chat", b.dataset.chat));
      } catch (e) { cl.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
    };
    load(); V.unsub = RDB.subscribe(() => { if (document.body.contains(cl)) load(); }, { chats: true });
  };
  R.chat = function () {
    if (!V.needMember()) return;
    const id = route.id;
    view().innerHTML = V.back("chats", "Messages") + '<div id="chd"><div class="empty">Loading…</div></div>';
    const box = document.getElementById("chd");
    let drawn = false;
    const load = async () => {
      try {
        const c = await RDB.getChat(id); if (!c) { box.innerHTML = '<div class="empty">Chat not found.</div>'; return; }
        const o = c.members.find(x => x !== me().uid), nm = (c.names || {})[o] || "Member";
        const ms = await RDB.listMessages(id);
        const list = '<div class="chatbox" id="chb">' + (ms.length ? ms.map(m => '<div class="msg ' + (m.uid === me().uid ? "me" : "") + '">' + V.esc(m.text) + '<small>' + V.when(m.created) + '</small></div>').join("") : '<div class="empty">Say hi to ' + V.esc(nm) + '!</div>') + '</div>';
        if (!drawn) {
          box.innerHTML = '<div class="pnl" style="display:flex;align-items:center;gap:10px"><span data-member="' + V.esc(o) + '">' + V.av(nm) + '</span><div style="flex:1"><b>' + V.esc(nm) + '</b>' + (c.topic ? '<div class="sub" style="margin:0">Re: ' + V.esc(c.topic) + '</div>' : "") + '</div><button class="kebab" id="chMenu">⋯</button></div>' +
            '<div class="notice">' + V.esc(APP) + ' never handles money. Agree on payment yourselves, meet somewhere safe and public, and see the animal before paying.</div><div id="chl">' + list + '</div>' +
            '<div class="chatin"><textarea class="t" id="chT" maxlength="2000" placeholder="Message…"></textarea><button class="btn" id="chGo">Send</button></div>';
          drawn = true;
          box.querySelector("[data-member]").onclick = () => go("member", o);
          const send = async () => { const t = document.getElementById("chT"); const v = t.value.trim(); if (!v) return; t.value = ""; try { await RDB.sendMessage(id, v); load(); } catch (e) { t.value = v; err(e); } };
          document.getElementById("chGo").onclick = send;
          document.getElementById("chT").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };
          document.getElementById("chMenu").onclick = () => V.modal('<h3 style="margin-top:0">' + V.esc(nm) + '</h3><button class="btn alt block" id="cmRep">🚩 Report this chat</button><button class="btn alt block" id="cmBlk">⛔ Block ' + V.esc(nm) + '</button><button class="btn alt block" data-close>Close</button>', (m) => {
            m.querySelector("#cmRep").onclick = () => { V.closeModal(); V.report({ type: "chat", targetId: id, targetUid: o, summary: "Chat with " + nm + (c.last ? ': "' + c.last + '"' : "") }); };
            m.querySelector("#cmBlk").onclick = () => blockMember(o, nm, () => go("chats"));
          });
        } else document.getElementById("chl").innerHTML = list;
        markSeen(id); window.updateBadges();
        window.scrollTo(0, document.body.scrollHeight);
      } catch (e) { box.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
    };
    load(); V.unsub = RDB.subscribe(() => { if (document.body.contains(box)) load(); }, { chatId: id });
  };

  // ---------- account ----------
  R.account = function () {
    if (!V.needMember()) return;
    const u = me();
    view().innerHTML = '<h2>👤 My account</h2><div class="sub">' + V.esc(u.email || "") + ' · ' + V.esc(RDB.label) + '</div>' +
      '<div class="pnl gold"><h3>My profile</h3><label class="f">Name</label><input class="t" id="acN" maxlength="60" value="' + V.esc(u.name) + '"><label class="f">Location (city / state)</label><input class="t" id="acL" maxlength="60" value="' + V.esc(u.location || "") + '"><label class="f">About me</label><textarea class="t" id="acB" maxlength="400">' + V.esc(u.bio || "") + '</textarea>' +
      '<label class="f">Animals I keep</label><div class="cats">' + SPECIES.map(s => '<button class="cat ' + ((u.species || []).includes(s.id) ? "on" : "") + '" data-acs="' + s.id + '">' + s.icon + " " + V.esc(s.label) + '</button>').join("") + '</div><button class="btn block" id="acSave">Save profile</button></div>' +
      '<div class="pnl"><h3>Shortcuts</h3><button class="btn alt block" data-go="member" data-id="' + V.esc(u.uid) + '">👁 See my public profile</button><button class="btn alt block" data-go="mylistings">🛒 My listings</button><button class="btn alt block" data-go="receipts">🧾 Sold receipts</button>' + (V.isAdmin ? '<button class="btn alt block" data-go="mod">🛡️ Moderator</button>' : '<button class="btn alt block" data-go="mod">🛡️ Moderator page</button>') + '</div>' +
      '<div class="pnl"><h3>⛔ Blocked members</h3><div id="acBl">' + ((u.blocks || []).length ? "" : '<div class="info">Nobody blocked.</div>') + '</div></div>' +
      '<button class="btn alt block" id="acOut">Sign out</button>';
    const sp = new Set(u.species || []);
    view().querySelectorAll("[data-acs]").forEach(b => b.onclick = () => { const s = b.dataset.acs; if (sp.has(s)) sp.delete(s); else sp.add(s); b.classList.toggle("on"); });
    document.getElementById("acSave").onclick = async () => { try { await RDB.updateProfile({ name: document.getElementById("acN").value.trim() || u.name, location: document.getElementById("acL").value.trim(), bio: document.getElementById("acB").value.trim(), species: [...sp] }); V.member = RDB.me(); toast("Saved"); } catch (e) { err(e); } };
    document.getElementById("acOut").onclick = async () => { await RDB.signOut(); V.member = null; V.isAdmin = false; if (badgeUnsub) { badgeUnsub(); badgeUnsub = null; } V.setDot(false); toast("Signed out"); go("home"); };
    (async () => { const bl = document.getElementById("acBl"); for (const b of (u.blocks || [])) { const m = await RDB.getMember(b).catch(() => null); bl.insertAdjacentHTML("beforeend", '<div class="mrow">' + V.av(m ? m.name : "?") + '<div><b>' + V.esc(m ? m.name : "Member") + '</b></div><button class="btn alt small" data-unb="' + V.esc(b) + '">Unblock</button></div>'); } bl.querySelectorAll("[data-unb]").forEach(x => x.onclick = async () => { await RDB.unblock(x.dataset.unb); V.member = RDB.me(); toast("Unblocked"); R.account(); }); })();
  };

  // ---------- pairing ----------
  R.pairing = function () {
    if (!V.needMember()) return;
    view().innerHTML = V.back("social", "Social") + '<h2>🤝 Open to pairing</h2><div class="sub">Animals members have marked "Open to pairing" on a shared card. Turn it on for yours on the animal\'s Records tab, then post its card.</div><div id="pl"><div class="empty">Loading…</div></div>';
    (async () => {
      const pl = document.getElementById("pl");
      try {
        const seenL = new Set();
        const ps = (await RDB.listPosts()).filter(p => p.card && p.card.openToPairing && !blocked(p.uid)).filter(p => { const k = p.uid + ":" + (p.card.localId || p.id); if (seenL.has(k)) return false; seenL.add(k); return true; });
        const myNames = new Map(); state.rabbits.forEach(r => PED_PATHS.map(x => pedName(r, x)).concat([r.name]).filter(Boolean).forEach(n => { const k = n.trim().toLowerCase(); if (!myNames.has(k)) myNames.set(k, []); myNames.get(k).push(r.name); }));
        pl.innerHTML = ps.length ? ps.map(p => { const shared = (p.card.ancestors || []).filter(a => myNames.has(a.trim().toLowerCase())); return '<div class="pnl"><div class="row" style="align-items:flex-start;flex-wrap:nowrap"><div style="width:120px;flex:0 0 120px" data-popen="' + V.esc(p.id) + '">' + cardFromModel(p.card, { mini: true, noTilt: true }) + '</div><div style="flex:1;min-width:0"><b>' + V.esc(p.card.name) + '</b> ' + V.esc(p.card.sym || "") + '<div class="sub" style="margin:2px 0">' + V.esc([p.card.breed, p.card.color].filter(Boolean).join(" · ")) + '</div><div class="info">Owner: ' + V.esc(p.name) + '</div>' + (shared.length ? '<div class="notice red">Shares ancestor names with your animals: ' + V.esc(shared.slice(0, 4).join(", ")) + '. Check the pedigrees before pairing.</div>' : "") + (p.uid !== me().uid ? '<button class="btn small" data-dm="' + V.esc(p.uid) + '" data-topic="' + V.esc("Pairing: " + p.card.name) + '">✉️ Message owner</button>' : '<span class="pill">Yours</span>') + '</div></div></div>'; }).join("") : '<div class="empty"><b>🤝</b>No animals are open to pairing yet.</div>';
        pl.querySelectorAll("[data-popen]").forEach(b => b.onclick = () => go("post", b.dataset.popen));
        pl.querySelectorAll("[data-dm]").forEach(b => b.onclick = () => openDM(b.dataset.dm, b.dataset.topic));
      } catch (e) { pl.innerHTML = '<div class="notice red">' + V.esc(e.message) + '</div>'; }
    })();
  };
})();
