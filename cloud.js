(function () {
  var CFG = { apiKey: "AIzaSyBex_XHaHiOmvQr6ddCMKhdR8Na51ijjv0", authDomain: "ironlog-1a1e4.firebaseapp.com", projectId: "ironlog-1a1e4", storageBucket: "ironlog-1a1e4.firebasestorage.app", messagingSenderId: "960898975341", appId: "1:960898975341:web:9d9a2b303d15f35b636164" };
  var B = 'https://www.gstatic.com/firebasejs/11.0.2/';
  var KEY = 'ironlog', UIDKEY = 'ironlog_uid';
  var DEV = localStorage.getItem('ironlog_dev');
  if (!DEV) { DEV = Math.random().toString(36).slice(2); localStorage.setItem('ironlog_dev', DEV); }
  var fb = null, user = null, on = false, unsub = null, lastPushed = null, pushT = null, applying = false, timer = null, ovr = null;

  var st = document.createElement('style');
  st.textContent = '#ilauth,#ilrt{position:fixed;inset:0;z-index:10000;background:#0c0d12;color:#fff;overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 16px) 16px 32px}' +
    '#ilauth .box{max-width:420px;margin:8vh auto 0}' +
    '#ilauth h1,#ilrt h1{text-align:center;font-size:26px;margin:6px 0 16px}' +
    '.il-in{width:100%;padding:14px;border-radius:12px;border:1px solid #2b3047;background:#151824;color:#fff;font-size:16px;margin-bottom:10px}' +
    '.il-b{display:block;width:100%;padding:15px;border:0;border-radius:9999px;background:#ffd600;color:#0c0d12;font-weight:800;font-size:15px;margin-top:10px}' +
    '.il-b.alt{background:#1e2230;color:#fff;border:1px solid #2b3145}' +
    '.il-msg{color:#ff6b7f;font-size:13px;min-height:18px;text-align:center;margin-top:8px}' +
    '#ilrt .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}' +
    '#ilrt .x{width:40px;height:40px;border-radius:50%;border:0;background:#1a1d27;color:#fff;font-size:18px}' +
    '#ilrt .rc{background:#151824;border:1px solid #232738;border-radius:16px;padding:14px;margin-bottom:12px}' +
    '#ilrt .rc.act{border-color:#ffd600}' +
    '#ilrt .nm{font-weight:800;font-size:16px}#ilrt .sb{font-size:12px;opacity:.7;margin:4px 0 10px}' +
    '#ilrt .row2{display:flex;gap:8px}#ilrt .row2 .il-b{margin-top:0;padding:11px;font-size:13px}' +
    '#ilrt details{background:#0f121b;border-radius:10px;padding:8px 10px;margin-top:6px;font-size:13px}' +
    '#ilrt .ln{font-size:12px;opacity:.8;margin-top:5px}' +
    '.il-empty{text-align:center;padding:60px 20px}.il-empty .big{font-size:64px}';
  document.head.appendChild(st);

  function esc2(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(id, html) {
    var d = document.getElementById(id);
    if (!d) { d = document.createElement('div'); d.id = id; document.body.appendChild(d); }
    d.innerHTML = html; return d;
  }
  function rm(id) { var d = document.getElementById(id); if (d) d.remove(); }

  function authHtml(msg, note) {
    return '<div class="box"><h1>🏋️ IronLog</h1>' + (note ? '<p style="text-align:center;opacity:.7">' + note + '</p>' : '') +
      '<input class="il-in" id="ila-e" type="email" placeholder="Email" autocomplete="email">' +
      '<input class="il-in" id="ila-p" type="password" placeholder="Password (6+ characters)" autocomplete="current-password">' +
      '<button class="il-b" onclick="ILPC.signIn()">Sign in</button>' +
      '<button class="il-b alt" onclick="ILPC.signUp()">Create account</button>' +
      '<div class="il-msg" id="ila-m">' + (msg || '') + '</div></div>';
  }
  function showAuth(msg, note) { el('ilauth', authHtml(msg, note)); }
  function authErr(e) {
    var c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return 'Wrong email or password.';
    if (/email-already/.test(c)) return 'That email already has an account. Tap Sign in.';
    if (/weak-password/.test(c)) return 'Password needs at least 6 characters.';
    if (/invalid-email/.test(c)) return 'Enter a valid email.';
    if (/network/.test(c)) return 'No connection. Try again.';
    return 'Could not sign in (' + (c || 'error') + ').';
  }
  function creds() { return [document.getElementById('ila-e').value.trim(), document.getElementById('ila-p').value]; }
  function setMsg(t) { var m = document.getElementById('ila-m'); if (m) m.textContent = t; }

  function signIn() {
    var c = creds(); if (!c[0] || !c[1]) return setMsg('Enter email and password.');
    setMsg('Signing in…');
    fb.A.signInWithEmailAndPassword(fb.auth, c[0], c[1]).catch(function (e) { setMsg(authErr(e)); });
  }
  function signUp() {
    var c = creds(); if (!c[0] || !c[1]) return setMsg('Enter email and password.');
    setMsg('Creating account…');
    fb.A.createUserWithEmailAndPassword(fb.auth, c[0], c[1]).catch(function (e) { setMsg(authErr(e)); });
  }
  function signOut() {
    flush().then(function () {
      return fb.A.signOut(fb.auth);
    }).then(function () {
      localStorage.removeItem(KEY); localStorage.removeItem(UIDKEY); location.reload();
    });
  }

  function hasLocal() { return !!(S.profile || (S.logs && S.logs.length)); }
  function replaceS(obj) {
    var old = S.plan;
    Object.keys(S).forEach(function (k) { delete S[k]; });
    Object.assign(S, obj);
    S.logs = Array.isArray(S.logs) ? S.logs : [];
    if (Array.isArray(old) && Array.isArray(obj.plan)) { old.length = 0; Array.prototype.push.apply(old, obj.plan); S.plan = old; }
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    render();
  }
  function push() {
    var cur = localStorage.getItem(KEY);
    if (!user || !cur || cur === lastPushed) return Promise.resolve();
    return fb.F.setDoc(fb.F.doc(fb.db, 'users', user.uid), { state: cur, updatedAt: Date.now(), dev: DEV })
      .then(function () { lastPushed = cur; }).catch(function () {});
  }
  function flush() { clearTimeout(pushT); return push(); }
  function check() {
    if (applying || !user) return;
    if (localStorage.getItem(KEY) !== lastPushed) { clearTimeout(pushT); pushT = setTimeout(push, 800); }
  }

  function startSync() {
    var ref = fb.F.doc(fb.db, 'users', user.uid);
    fb.F.getDoc(ref).then(function (snap) {
      var lu = localStorage.getItem(UIDKEY);
      if (snap.exists()) {
        applying = true; replaceS(JSON.parse(snap.data().state)); applying = false;
      } else if (lu === user.uid || (!lu && hasLocal() && confirm('Upload the data on this device to ' + user.email + '?'))) {
        lastPushed = null; localStorage.setItem(UIDKEY, user.uid); return push();
      } else {
        applying = true; replaceS({ profile: null, plan: null, logs: [], active: null }); applying = false;
      }
    }).then(function () {
      localStorage.setItem(UIDKEY, user.uid);
      lastPushed = localStorage.getItem(KEY);
      on = true; render();
      if (unsub) unsub();
      unsub = fb.F.onSnapshot(ref, function (s) {
        if (!s.exists()) return;
        var d = s.data();
        if (d.dev === DEV || d.state === localStorage.getItem(KEY)) return;
        applying = true; replaceS(JSON.parse(d.state)); lastPushed = localStorage.getItem(KEY); applying = false;
      });
      if (!timer) timer = setInterval(check, 2500);
    }).catch(function () { on = true; render(); });
  }

  function onUser(u) {
    user = u;
    if (!u) { on = false; if (unsub) { unsub(); unsub = null; } showAuth(); return; }
    rm('ilauth'); startSync();
  }

  function grp(e) {
    if (e.group && GN[e.group]) return e.group;
    var n = String(e.name || '').toLowerCase(), x = DBI && DBI[n];
    if (x && x.primaryMuscles && MG[x.primaryMuscles[0]]) return MG[x.primaryMuscles[0]];
    var c = EX.filter(function (z) { return z.n.toLowerCase() === n; })[0];
    return c ? c.g : 'core';
  }
  function convert(r) {
    return r.days.map(function (d, i) {
      return {
        t: d.type || 'Day', name: d.name || ('Day ' + (i + 1)),
        ex: d.exercises.map(function (e) {
          return { n: e.name, g: grp(e), q: String(e.name).toLowerCase(), sets: +e.sets || 3, reps: String(e.reps || '8-12'), targetWeight: +e.weight > 0 ? +e.weight : 0.001 };
        })
      };
    });
  }
  function useRoutine(id) {
    var r = ovr[id];
    if (S.active && !confirm('Switching routines discards your in-progress workout. Continue?')) return;
    var plan = convert(r.data), unit = r.data.unit || (S.profile && S.profile.unit) || 'lb';
    S.plan = plan; S.routineId = id; S.routineName = r.name; S.startDate = null; S.active = null;
    S.profile = Object.assign({ goal: 'muscle', mins: 60, eq: 'G', lvl: 'intermediate', avoid: '' }, S.profile || {}, { days: plan.length, unit: unit });
    UI.tab = 'home'; UI.weekOff = 0; UI.selDayOffset = (new Date().getDay() + 6) % 7;
    save(); rm('ilrt'); render();
  }
  function routines() {
    el('ilrt', '<div class="top"><span style="width:40px"></span><div style="font-weight:800">My routines</div><button class="x" onclick="ILPC.closeR()">✕</button></div><p style="text-align:center;opacity:.6">Loading…</p>');
    fb.F.getDocs(fb.F.collection(fb.db, 'users', user.uid, 'routines')).then(function (qs) {
      ovr = {}; var list = [];
      qs.forEach(function (d) { var v = d.data(); try { ovr[d.id] = { name: v.name, data: JSON.parse(v.data), at: v.createdAt || 0 }; list.push(d.id); } catch (e) {} });
      list.sort(function (a, b) { return ovr[b].at - ovr[a].at; });
      var h = '<div class="top"><span style="width:40px"></span><div style="font-weight:800">My routines</div><button class="x" onclick="ILPC.closeR()">✕</button></div>' +
        '<h1>Routines</h1>';
      if (!list.length) h += '<p style="text-align:center;opacity:.7;line-height:1.6">No routines yet. Add one on a computer at <b>import.html</b> using this same account.</p>';
      list.forEach(function (id) {
        var r = ovr[id], d = r.data, act = S.routineId === id;
        h += '<div class="rc ' + (act ? 'act' : '') + '"><div class="nm">' + esc2(r.name) + (act ? ' · Active' : '') + '</div>' +
          '<div class="sb">' + d.days.length + ' days/week' + (d.weeks ? ' · ' + d.weeks + ' weeks' : '') + '</div>' +
          '<div class="row2"><button class="il-b" onclick="ILPC.use(\'' + id + '\')">' + (act ? 'Restart' : 'Use this routine') + '</button></div>' +
          d.days.map(function (day) {
            return '<details><summary>' + esc2(day.name || 'Day') + '</summary>' + day.exercises.map(function (e) {
              return '<div class="ln">' + esc2(e.name) + ' — ' + e.sets + ' × ' + e.reps + (e.weight ? ' × ' + e.weight : '') + '</div>';
            }).join('') + '</details>';
          }).join('') + '</div>';
      });
      h += '<div class="sb" style="text-align:center;margin-top:18px">Signed in as ' + esc2(user.email) + '</div>' +
        '<a class="il-b alt" style="text-align:center;text-decoration:none" href="import.html" target="_blank">Add routines (import page)</a>' +
        '<button class="il-b alt" onclick="ILPC.signOut()">Sign out</button>';
      el('ilrt', h);
    }).catch(function () { el('ilrt', '<div class="top"><span></span><span></span><button class="x" onclick="ILPC.closeR()">✕</button></div><p style="text-align:center">Could not load routines. Check your connection.</p>'); });
  }

  var r0 = window.render;
  window.render = function () {
    if (on && !S.profile) {
      var a = document.getElementById('app');
      if (a) a.innerHTML = '<div class="il-empty"><div class="big">📚</div><h1>No routine yet</h1><p style="opacity:.7;line-height:1.6">Add a routine on the import page, then pick it here.</p>' +
        '<button class="il-b" onclick="ILPC.routines()">Choose a routine</button><button class="il-b alt" onclick="ILPC.signOut()">Sign out</button></div>';
      return;
    }
    r0();
  };

  function tidy() {
    var ta = document.querySelector('#app .top-actions');
    if (!ta) return;
    var rb = ta.querySelector('button[title="Regenerate Plan"]');
    if (rb) rb.remove();
    if (!ta.querySelector('button[title="Routines"]')) {
      var b = document.createElement('button');
      b.className = 'icon-btn'; b.title = 'Routines'; b.textContent = '📚'; b.onclick = routines;
      ta.appendChild(b);
    }
  }
  var pend = false;
  var app = document.getElementById('app');
  if (app) new MutationObserver(function () { if (pend) return; pend = true; requestAnimationFrame(function () { pend = false; tidy(); }); }).observe(app, { childList: true, subtree: true });
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); });

  window.ILPC = { signIn: signIn, signUp: signUp, signOut: signOut, routines: routines, use: useRoutine, closeR: function () { rm('ilrt'); } };

  showAuth('', 'Loading…');
  Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]).then(function (m) {
    var a = m[0].initializeApp(CFG);
    fb = { A: m[1], F: m[2] };
    fb.auth = fb.A.getAuth(a); fb.db = fb.F.getFirestore(a);
    fb.A.onAuthStateChanged(fb.auth, onUser);
  }).catch(function () {
    el('ilauth', '<div class="box"><h1>🏋️ IronLog</h1><p style="text-align:center;opacity:.8">Could not reach sign-in. Check your connection.</p><button class="il-b" onclick="location.reload()">Retry</button><button class="il-b alt" onclick="document.getElementById(\'ilauth\').remove()">Continue offline</button></div>');
  });
})();
