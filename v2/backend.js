/* Members server for the social room and marketplace.
   Two versions with the same functions:
   - Local mode: everything is saved on this device (for building and testing; nothing is shared).
   - Firebase mode: free Spark plan (Auth + Firestore). Photos are shrunk and saved in the database
     (Firebase file storage needs the paid plan, so it is not used). */
(function () {
  const FB_VER = "13.5.1";
  const listeners = new Set();
  const now = () => Date.now();
  const rid = (p) => (p || "") + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ---------- shrink a photo so it fits in the database ----------
  async function shrinkImage(src, maxSide, quality) {
    maxSide = maxSide || 720; quality = quality || 0.72;
    if (!src) return null;
    const url = typeof src === "string" ? src : await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(src); });
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("That picture could not be opened.")); i.src = url; });
    let side = maxSide, q = quality, out = url;
    for (let tries = 0; tries < 6; tries++) {
      const f = Math.min(1, side / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
      const c = document.createElement("canvas"); c.width = Math.max(1, Math.round((img.naturalWidth || img.width) * f)); c.height = Math.max(1, Math.round((img.naturalHeight || img.height) * f));
      const ctx = c.getContext("2d"); ctx.fillStyle = "#1a0b2e"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
      out = c.toDataURL("image/jpeg", q);
      if (out.length < 170000) break;
      side = Math.round(side * 0.8); q = Math.max(0.5, q - 0.06);
    }
    return out;
  }

  // ======================= LOCAL MODE =======================
  function LocalBackend() {
    const DBK = "rdv2.localServer", SK = "rdv2.localSession";
    const empty = () => ({ users: {}, posts: {}, comments: {}, chats: {}, messages: {}, listings: {}, receipts: {}, reports: {}, admin: null });
    let db; try { db = JSON.parse(localStorage.getItem(DBK)) || empty(); } catch (e) { db = empty(); }
    const persist = () => { try { localStorage.setItem(DBK, JSON.stringify(db)); } catch (e) { throw new Error("This device is out of space. Remove some photos and try again."); } fire(); };
    const fire = () => listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } });
    window.addEventListener("storage", (e) => { if (e.key === DBK) { try { db = JSON.parse(e.newValue) || empty(); } catch (x) {} fire(); } });
    let session = localStorage.getItem(SK) || null;
    const authCbs = new Set();
    const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); };
    const meUser = () => session && db.users[session] ? db.users[session] : null;
    const need = () => { const u = meUser(); if (!u) throw new Error("Please sign in first."); if (u.suspended) throw new Error("Your account is paused by the moderator."); return u; };
    const isAdminUid = (uid) => !!db.admin && db.admin.uid === uid;
    const blockedBy = (a, b) => ((db.users[b] && db.users[b].blocks) || []).includes(a); // is a blocked by b
    const pub = (u) => u ? { uid: u.uid, name: u.name, bio: u.bio || "", location: u.location || "", species: u.species || [], created: u.created, suspended: !!u.suspended } : null;
    const api = {
      mode: "local",
      label: "Local mode — saved on this device only",
      async init() { return true; },
      me() { const u = meUser(); return u ? Object.assign(pub(u), { email: u.email, blocks: u.blocks || [] }) : null; },
      onAuth(cb) { authCbs.add(cb); setTimeout(() => cb(api.me()), 0); return () => authCbs.delete(cb); },
      async signUp(email, pass, name) {
        email = String(email || "").trim().toLowerCase(); name = String(name || "").trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Please enter a real email address.");
        if (String(pass || "").length < 6) throw new Error("The password needs at least 6 characters.");
        if (!name) throw new Error("Please enter your name or rabbitry name.");
        if (Object.values(db.users).some(u => u.email === email)) throw new Error("That email already has an account. Sign in instead.");
        const uid = rid("u"); db.users[uid] = { uid, email, name, pw: hash(email + pass), bio: "", location: "", species: [], blocks: [], created: now() };
        session = uid; localStorage.setItem(SK, uid); persist(); authCbs.forEach(f => f(api.me())); return api.me();
      },
      async signIn(email, pass) {
        email = String(email || "").trim().toLowerCase();
        const u = Object.values(db.users).find(x => x.email === email);
        if (!u || u.pw !== hash(email + pass)) throw new Error("That email and password don't match.");
        session = u.uid; localStorage.setItem(SK, u.uid); fire(); authCbs.forEach(f => f(api.me())); return api.me();
      },
      async signOut() { session = null; localStorage.removeItem(SK); fire(); authCbs.forEach(f => f(null)); },
      async resetPassword() { throw new Error("Password reset by email works once the members server is switched on."); },
      async updateProfile(data) { const u = need(); ["name", "bio", "location"].forEach(k => { if (data[k] != null) u[k] = String(data[k]).slice(0, k === "bio" ? 400 : 60); }); if (Array.isArray(data.species)) u.species = data.species; persist(); return api.me(); },
      async getMember(uid) { return pub(db.users[uid]); },
      async listMembers() { need(); return Object.values(db.users).map(pub).sort((a, b) => a.name.localeCompare(b.name)); },
      // admin
      async adminInfo() { return db.admin ? { uid: db.admin.uid, name: (db.users[db.admin.uid] || {}).name } : null; },
      isAdmin() { const u = meUser(); return !!u && isAdminUid(u.uid); },
      async claimAdmin() { const u = need(); if (db.admin) throw new Error("A moderator is already set."); db.admin = { uid: u.uid, claimed: now() }; persist(); return true; },
      async setSuspended(uid, val) { if (!api.isAdmin()) throw new Error("Only the moderator can do that."); if (db.users[uid]) { db.users[uid].suspended = !!val; persist(); } },
      // blocks
      async block(uid) { const u = need(); u.blocks = Array.from(new Set((u.blocks || []).concat(uid))); persist(); },
      async unblock(uid) { const u = need(); u.blocks = (u.blocks || []).filter(x => x !== uid); persist(); },
      // wall
      async createPost(p) { const u = need(); const id = rid("p"); db.posts[id] = { id, uid: u.uid, name: u.name, text: String(p.text || "").slice(0, 2000), photo: p.photo || null, card: p.card || null, likes: [], commentCount: 0, created: now() }; persist(); return id; },
      async listPosts() { need(); return Object.values(db.posts).sort((a, b) => b.created - a.created).map(clone); },
      async getPost(id) { need(); return db.posts[id] ? clone(db.posts[id]) : null; },
      async deletePost(id) { const u = need(); const p = db.posts[id]; if (!p) return; if (p.uid !== u.uid && !api.isAdmin()) throw new Error("You can only remove your own posts."); delete db.posts[id]; Object.keys(db.comments).forEach(k => { if (db.comments[k].postId === id) delete db.comments[k]; }); persist(); },
      async toggleLike(id) { const u = need(); const p = db.posts[id]; if (!p) return; if (p.uid === u.uid) throw new Error("You can't vote for your own post."); const i = p.likes.indexOf(u.uid); if (i >= 0) p.likes.splice(i, 1); else p.likes.push(u.uid); persist(); },
      async addComment(postId, text) { const u = need(); const p = db.posts[postId]; if (!p) throw new Error("That post was removed."); text = String(text || "").trim(); if (!text) throw new Error("Write something first."); const id = rid("c"); db.comments[id] = { id, postId, uid: u.uid, name: u.name, text: text.slice(0, 1000), created: now() }; p.commentCount = (p.commentCount || 0) + 1; persist(); return id; },
      async listComments(postId) { need(); return Object.values(db.comments).filter(c => c.postId === postId).sort((a, b) => a.created - b.created).map(clone); },
      async deleteComment(postId, id) { const u = need(); const c = db.comments[id]; if (!c) return; if (c.uid !== u.uid && !api.isAdmin()) throw new Error("You can only remove your own comments."); delete db.comments[id]; if (db.posts[postId]) db.posts[postId].commentCount = Math.max(0, (db.posts[postId].commentCount || 1) - 1); persist(); },
      // chat
      async openChat(otherUid, topic) {
        const u = need(); if (otherUid === u.uid) throw new Error("That's you.");
        if (!db.users[otherUid]) throw new Error("That member wasn't found.");
        if (blockedBy(u.uid, otherUid) || (u.blocks || []).includes(otherUid)) throw new Error("You can't message this member.");
        const id = [u.uid, otherUid].sort().join("_");
        if (!db.chats[id]) db.chats[id] = { id, members: [u.uid, otherUid].sort(), names: { [u.uid]: u.name, [otherUid]: db.users[otherUid].name }, topic: topic || "", updated: now(), last: "" };
        else if (topic) db.chats[id].topic = topic;
        persist(); return id;
      },
      async listChats() { const u = need(); return Object.values(db.chats).filter(c => c.members.includes(u.uid)).sort((a, b) => b.updated - a.updated).map(clone); },
      async getChat(id) { const u = need(); const c = db.chats[id]; return c && c.members.includes(u.uid) ? clone(c) : null; },
      async listMessages(chatId) { const u = need(); const c = db.chats[chatId]; if (!c || !c.members.includes(u.uid)) return []; return Object.values(db.messages).filter(m => m.chatId === chatId).sort((a, b) => a.created - b.created).map(clone); },
      async sendMessage(chatId, text) {
        const u = need(); const c = db.chats[chatId]; if (!c || !c.members.includes(u.uid)) throw new Error("Chat not found.");
        const other = c.members.find(x => x !== u.uid); if (blockedBy(u.uid, other) || (u.blocks || []).includes(other)) throw new Error("You can't message this member.");
        text = String(text || "").trim(); if (!text) return; const id = rid("m");
        db.messages[id] = { id, chatId, uid: u.uid, text: text.slice(0, 2000), created: now() }; c.updated = now(); c.last = text.slice(0, 80); c.lastBy = u.uid; persist(); return id;
      },
      subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
      // listings
      async createListing(l) { const u = need(); const id = rid("l"); db.listings[id] = Object.assign({}, l, { id, uid: u.uid, name: u.name, status: "pending", created: now(), reason: "" }); persist(); return id; },
      async updateListing(id, data) { const u = need(); const l = db.listings[id]; if (!l || l.uid !== u.uid) throw new Error("Not your listing."); Object.assign(l, data, { status: "pending", reason: "", updated: now() }); persist(); },
      async listListings(opts) { const u = need(); opts = opts || {};
        let all = Object.values(db.listings);
        if (opts.mine) all = all.filter(l => l.uid === u.uid); else if (opts.status === "pending") { if (!api.isAdmin()) return []; all = all.filter(l => l.status === "pending"); } else all = all.filter(l => l.status === "approved" || l.status === "sold");
        return all.sort((a, b) => b.created - a.created).map(clone); },
      async getListing(id) { const u = need(); const l = db.listings[id]; if (!l) return null; if (l.status === "approved" || l.status === "sold" || l.uid === u.uid || api.isAdmin()) return clone(l); return null; },
      async review(id, approve, reason) { if (!api.isAdmin()) throw new Error("Only the moderator can do that."); const l = db.listings[id]; if (!l) return; l.status = approve ? "approved" : "rejected"; l.reason = reason || ""; l.reviewed = now(); persist(); },
      async withdrawListing(id) { const u = need(); const l = db.listings[id]; if (!l || (l.uid !== u.uid && !api.isAdmin())) throw new Error("Not your listing."); l.status = "withdrawn"; persist(); },
      async markSold(id, buyerUid) { const u = need(); const l = db.listings[id]; if (!l || l.uid !== u.uid) throw new Error("Not your listing."); if (l.status !== "approved") throw new Error("Only approved listings can be marked sold.");
        const b = db.users[buyerUid]; if (!b) throw new Error("Pick the member who bought it.");
        l.status = "sold"; l.soldTo = buyerUid; l.soldToName = b.name; l.soldAt = now();
        const rid2 = rid("r"); db.receipts[rid2] = { id: rid2, listingId: id, title: l.title, price: l.price, kind: l.kind, species: l.species || "", sellerUid: u.uid, sellerName: u.name, buyerUid, buyerName: b.name, members: [u.uid, buyerUid], created: now() };
        persist(); return rid2; },
      async listReceipts() { const u = need(); return Object.values(db.receipts).filter(r => r.members.includes(u.uid) || api.isAdmin()).sort((a, b) => b.created - a.created).map(clone); },
      // reports
      async report(r) { const u = need(); const id = rid("rp"); db.reports[id] = Object.assign({ id, uid: u.uid, name: u.name, status: "open", created: now() }, r); persist(); return id; },
      async listReports() { if (!api.isAdmin()) return []; return Object.values(db.reports).sort((a, b) => b.created - a.created).map(clone); },
      async resolveReport(id, note) { if (!api.isAdmin()) throw new Error("Only the moderator can do that."); if (db.reports[id]) { db.reports[id].status = "closed"; db.reports[id].note = note || ""; persist(); } }
    };
    return api;
  }

  // ======================= FIREBASE MODE =======================
  function FirebaseBackend(cfg) {
    let F = {}, auth, fs, me = null, profile = null, adminUid = null;
    const authCbs = new Set();
    const subs = [];
    const need = () => { if (!me) throw new Error("Please sign in first."); if (profile && profile.suspended) throw new Error("Your account is paused by the moderator."); return me; };
    const fire = () => listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } });
    const docData = (d) => Object.assign({ id: d.id }, d.data());
    const nice = (e) => { const m = String(e && (e.code || e.message) || e); 
      if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(m)) return new Error("That email and password don't match.");
      if (/email-already-in-use/.test(m)) return new Error("That email already has an account. Sign in instead.");
      if (/weak-password/.test(m)) return new Error("The password needs at least 6 characters.");
      if (/invalid-email/.test(m)) return new Error("Please enter a real email address.");
      if (/permission-denied|insufficient permissions/i.test(m)) return new Error("That isn't allowed.");
      if (/quota|resource-exhausted/i.test(m)) return new Error("The free server limit for today was reached. Try again tomorrow.");
      if (/unavailable|network/i.test(m)) return new Error("No connection to the members server right now.");
      return e instanceof Error ? e : new Error(m); };
    const wrap = (fn) => async function () { try { return await fn.apply(null, arguments); } catch (e) { throw nice(e); } };
    async function loadAdmin() { try { const s = await F.getDoc(F.doc(fs, "config", "admin")); adminUid = s.exists() ? s.data().uid : null; } catch (e) { adminUid = null; } }
    async function loadProfile() { if (!me) { profile = null; return; } const s = await F.getDoc(F.doc(fs, "users", me.uid)); profile = s.exists() ? s.data() : null; }
    const api = {
      mode: "firebase",
      label: "Members server on",
      async init() {
        const base = "https://www.gstatic.com/firebasejs/" + FB_VER + "/";
        const [appM, authM, fsM] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
        F = Object.assign({}, appM, authM, fsM);
        const app = F.initializeApp(cfg);
        auth = F.getAuth(app); fs = F.getFirestore(app);
        if (cfg.emulator) { F.connectAuthEmulator(auth, "http://" + cfg.emulator.host + ":" + cfg.emulator.auth, { disableWarnings: true }); F.connectFirestoreEmulator(fs, cfg.emulator.host, cfg.emulator.firestore); }
        await new Promise((res) => { let first = true; F.onAuthStateChanged(auth, async (u) => { me = u; try { await loadProfile(); await loadAdmin(); } catch (e) { console.warn(e); } authCbs.forEach(f => f(api.me())); fire(); if (first) { first = false; res(); } }); });
        return true;
      },
      me() { return me ? { uid: me.uid, email: me.email, name: (profile && profile.name) || me.displayName || "Member", bio: (profile && profile.bio) || "", location: (profile && profile.location) || "", species: (profile && profile.species) || [], blocks: (profile && profile.blocks) || [], suspended: !!(profile && profile.suspended) } : null; },
      onAuth(cb) { authCbs.add(cb); setTimeout(() => cb(api.me()), 0); return () => authCbs.delete(cb); },
      signUp: wrap(async (email, pass, name) => {
        name = String(name || "").trim(); if (!name) throw new Error("Please enter your name or rabbitry name.");
        const cred = await F.createUserWithEmailAndPassword(auth, String(email).trim(), pass);
        me = cred.user; try { await F.updateProfile(me, { displayName: name }); } catch (e) {}
        await F.setDoc(F.doc(fs, "users", me.uid), { name: name.slice(0, 60), bio: "", location: "", species: [], blocks: [], created: Date.now() });
        await loadProfile(); authCbs.forEach(f => f(api.me())); fire(); return api.me();
      }),
      signIn: wrap(async (email, pass) => { const c = await F.signInWithEmailAndPassword(auth, String(email).trim(), pass); me = c.user; await loadProfile(); await loadAdmin(); fire(); return api.me(); }),
      signOut: wrap(async () => { subs.splice(0).forEach(u => u()); await F.signOut(auth); }),
      resetPassword: wrap(async (email) => { await F.sendPasswordResetEmail(auth, String(email).trim()); }),
      updateProfile: wrap(async (data) => { const u = need(); const upd = {}; ["name", "bio", "location"].forEach(k => { if (data[k] != null) upd[k] = String(data[k]).slice(0, k === "bio" ? 400 : 60); }); if (Array.isArray(data.species)) upd.species = data.species; await F.setDoc(F.doc(fs, "users", u.uid), upd, { merge: true }); await loadProfile(); fire(); return api.me(); }),
      getMember: wrap(async (uid) => { const s = await F.getDoc(F.doc(fs, "users", uid)); if (!s.exists()) return null; const d = s.data(); return { uid, name: d.name, bio: d.bio || "", location: d.location || "", species: d.species || [], created: d.created, suspended: !!d.suspended }; }),
      listMembers: wrap(async () => { need(); const q = await F.getDocs(F.query(F.collection(fs, "users"), F.orderBy("name"), F.limit(500))); return q.docs.map(d => { const x = d.data(); return { uid: d.id, name: x.name, bio: x.bio || "", location: x.location || "", species: x.species || [], created: x.created, suspended: !!x.suspended }; }); }),
      adminInfo: wrap(async () => { await loadAdmin(); if (!adminUid) return null; const m = await api.getMember(adminUid).catch(() => null); return { uid: adminUid, name: m ? m.name : "" }; }),
      isAdmin() { return !!me && adminUid === me.uid; },
      claimAdmin: wrap(async () => { const u = need(); await F.setDoc(F.doc(fs, "config", "admin"), { uid: u.uid, claimed: Date.now() }); await loadAdmin(); fire(); return true; }),
      setSuspended: wrap(async (uid, val) => { await F.updateDoc(F.doc(fs, "users", uid), { suspended: !!val }); }),
      block: wrap(async (uid) => { const u = need(); await F.updateDoc(F.doc(fs, "users", u.uid), { blocks: F.arrayUnion(uid) }); await loadProfile(); fire(); }),
      unblock: wrap(async (uid) => { const u = need(); await F.updateDoc(F.doc(fs, "users", u.uid), { blocks: F.arrayRemove(uid) }); await loadProfile(); fire(); }),
      createPost: wrap(async (p) => { const u = need(); const ref = await F.addDoc(F.collection(fs, "posts"), { uid: u.uid, name: api.me().name, text: String(p.text || "").slice(0, 2000), photo: p.photo || null, card: p.card || null, likes: [], commentCount: 0, created: Date.now() }); return ref.id; }),
      listPosts: wrap(async () => { need(); const q = await F.getDocs(F.query(F.collection(fs, "posts"), F.orderBy("created", "desc"), F.limit(100))); return q.docs.map(docData); }),
      getPost: wrap(async (id) => { need(); const s = await F.getDoc(F.doc(fs, "posts", id)); return s.exists() ? docData(s) : null; }),
      deletePost: wrap(async (id) => { need(); await F.deleteDoc(F.doc(fs, "posts", id)); }),
      toggleLike: wrap(async (id) => { const u = need(); const s = await F.getDoc(F.doc(fs, "posts", id)); if (!s.exists()) return; if (s.data().uid === u.uid) throw new Error("You can't vote for your own post."); const liked = (s.data().likes || []).includes(u.uid); await F.updateDoc(F.doc(fs, "posts", id), { likes: liked ? F.arrayRemove(u.uid) : F.arrayUnion(u.uid) }); }),
      addComment: wrap(async (postId, text) => { const u = need(); text = String(text || "").trim(); if (!text) throw new Error("Write something first."); const ref = await F.addDoc(F.collection(fs, "posts", postId, "comments"), { uid: u.uid, name: api.me().name, text: text.slice(0, 1000), created: Date.now() }); await F.updateDoc(F.doc(fs, "posts", postId), { commentCount: F.increment(1) }); return ref.id; }),
      listComments: wrap(async (postId) => { need(); const q = await F.getDocs(F.query(F.collection(fs, "posts", postId, "comments"), F.orderBy("created"))); return q.docs.map(d => Object.assign({ postId }, docData(d))); }),
      deleteComment: wrap(async (postId, id) => { need(); await F.deleteDoc(F.doc(fs, "posts", postId, "comments", id)); await F.updateDoc(F.doc(fs, "posts", postId), { commentCount: F.increment(-1) }).catch(() => {}); }),
      openChat: wrap(async (otherUid, topic) => { const u = need(); if (otherUid === u.uid) throw new Error("That's you."); if ((api.me().blocks || []).includes(otherUid)) throw new Error("You blocked this member.");
        const od = await F.getDoc(F.doc(fs, "users", otherUid)); if (od.exists() && (od.data().blocks || []).includes(u.uid)) throw new Error("You can't message this member.");
        const id = [u.uid, otherUid].sort().join("_"); const ref = F.doc(fs, "chats", id);
        let s = null; try { s = await F.getDoc(ref); } catch (e) { s = null; }
        if (!s || !s.exists()) { const other = await api.getMember(otherUid); if (!other) throw new Error("That member wasn't found."); await F.setDoc(ref, { members: [u.uid, otherUid].sort(), names: { [u.uid]: api.me().name, [otherUid]: other.name }, topic: topic || "", updated: Date.now(), last: "" }); }
        else if (topic) await F.updateDoc(ref, { topic });
        return id; }),
      listChats: wrap(async () => { const u = need(); const q = await F.getDocs(F.query(F.collection(fs, "chats"), F.where("members", "array-contains", u.uid))); return q.docs.map(docData).sort((a, b) => b.updated - a.updated); }),
      getChat: wrap(async (id) => { need(); const s = await F.getDoc(F.doc(fs, "chats", id)); return s.exists() ? docData(s) : null; }),
      listMessages: wrap(async (chatId) => { need(); const q = await F.getDocs(F.query(F.collection(fs, "chats", chatId, "messages"), F.orderBy("created"), F.limitToLast(300))); return q.docs.map(d => Object.assign({ chatId }, docData(d))); }),
      sendMessage: wrap(async (chatId, text) => { const u = need(); text = String(text || "").trim(); if (!text) return; await F.addDoc(F.collection(fs, "chats", chatId, "messages"), { uid: u.uid, text: text.slice(0, 2000), created: Date.now() }); await F.updateDoc(F.doc(fs, "chats", chatId), { updated: Date.now(), last: text.slice(0, 80), lastBy: u.uid }); }),
      subscribe(fn, what) {
        listeners.add(fn); let unsub = null;
        try {
          if (me && what && what.chatId) unsub = F.onSnapshot(F.query(F.collection(fs, "chats", what.chatId, "messages"), F.orderBy("created")), () => fn(), () => {});
          else if (me && what && what.posts) unsub = F.onSnapshot(F.query(F.collection(fs, "posts"), F.orderBy("created", "desc"), F.limit(100)), () => fn(), () => {});
          else if (me && what && what.chats) unsub = F.onSnapshot(F.query(F.collection(fs, "chats"), F.where("members", "array-contains", me.uid)), () => fn(), () => {});
          else if (me && what && what.postId) unsub = F.onSnapshot(F.query(F.collection(fs, "posts", what.postId, "comments"), F.orderBy("created")), () => fn(), () => {});
        } catch (e) { console.warn(e); }
        if (unsub) subs.push(unsub);
        return () => { listeners.delete(fn); if (unsub) { unsub(); const i = subs.indexOf(unsub); if (i >= 0) subs.splice(i, 1); } };
      },
      createListing: wrap(async (l) => { const u = need(); const ref = await F.addDoc(F.collection(fs, "listings"), Object.assign({}, l, { uid: u.uid, name: api.me().name, status: "pending", reason: "", created: Date.now() })); return ref.id; }),
      updateListing: wrap(async (id, data) => { need(); await F.updateDoc(F.doc(fs, "listings", id), Object.assign({}, data, { status: "pending", reason: "", updated: Date.now() })); }),
      listListings: wrap(async (opts) => { const u = need(); opts = opts || {}; let q;
        if (opts.mine) q = F.query(F.collection(fs, "listings"), F.where("uid", "==", u.uid));
        else if (opts.status === "pending") { if (!api.isAdmin()) return []; q = F.query(F.collection(fs, "listings"), F.where("status", "==", "pending")); }
        else q = F.query(F.collection(fs, "listings"), F.where("status", "in", ["approved", "sold"]), F.limit(300));
        const r = await F.getDocs(q); return r.docs.map(docData).sort((a, b) => b.created - a.created); }),
      getListing: wrap(async (id) => { need(); try { const s = await F.getDoc(F.doc(fs, "listings", id)); return s.exists() ? docData(s) : null; } catch (e) { return null; } }),
      review: wrap(async (id, approve, reason) => { await F.updateDoc(F.doc(fs, "listings", id), { status: approve ? "approved" : "rejected", reason: reason || "", reviewed: Date.now() }); }),
      withdrawListing: wrap(async (id) => { need(); await F.updateDoc(F.doc(fs, "listings", id), { status: "withdrawn" }); }),
      markSold: wrap(async (id, buyerUid) => { const u = need(); const l = await api.getListing(id); if (!l || l.uid !== u.uid) throw new Error("Not your listing."); if (l.status !== "approved") throw new Error("Only approved listings can be marked sold.");
        const b = await api.getMember(buyerUid); if (!b) throw new Error("Pick the member who bought it.");
        await F.updateDoc(F.doc(fs, "listings", id), { status: "sold", soldTo: buyerUid, soldToName: b.name, soldAt: Date.now() });
        const ref = await F.addDoc(F.collection(fs, "receipts"), { listingId: id, title: l.title, price: l.price, kind: l.kind, species: l.species || "", sellerUid: u.uid, sellerName: api.me().name, buyerUid, buyerName: b.name, members: [u.uid, buyerUid], created: Date.now() });
        return ref.id; }),
      listReceipts: wrap(async () => { const u = need(); const q = await F.getDocs(F.query(F.collection(fs, "receipts"), F.where("members", "array-contains", u.uid))); return q.docs.map(docData).sort((a, b) => b.created - a.created); }),
      report: wrap(async (r) => { const u = need(); const ref = await F.addDoc(F.collection(fs, "reports"), Object.assign({ uid: u.uid, name: api.me().name, status: "open", created: Date.now() }, r)); return ref.id; }),
      listReports: wrap(async () => { if (!api.isAdmin()) return []; const q = await F.getDocs(F.query(F.collection(fs, "reports"), F.orderBy("created", "desc"), F.limit(200))); return q.docs.map(docData); }),
      resolveReport: wrap(async (id, note) => { await F.updateDoc(F.doc(fs, "reports", id), { status: "closed", note: note || "" }); })
    };
    return api;
  }

  // ---------- pick the backend ----------
  const cfg = window.RD_CONFIG || {};
  let fb = cfg.firebase;
  const qs = new URLSearchParams(location.search);
  if (qs.get("emu")) fb = { apiKey: "demo-key", projectId: "demo-rabbit-deck", authDomain: "demo-rabbit-deck.firebaseapp.com", appId: "demo", emulator: { host: qs.get("emuhost") || "127.0.0.1", auth: Number(qs.get("emuauth") || 9099), firestore: Number(qs.get("emufs") || 8080) } };
  const backend = fb ? FirebaseBackend(fb) : LocalBackend();
  backend.shrinkImage = shrinkImage;
  backend.ready = backend.init().catch((e) => { console.error("Members server failed to start", e); backend.failed = String(e && e.message || e); });
  window.RDB = backend;
})();
