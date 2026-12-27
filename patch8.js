(function () {
  var css = '#ilprev{position:fixed;inset:0;z-index:9999;background:#0c0d12;color:#fff;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px calc(env(safe-area-inset-bottom,0px) + 28px)}' +
    '#ilprev .bar{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;position:sticky;top:0;background:#0c0d12;padding:6px 0;z-index:2}' +
    '#ilprev .btn-x{background:#1a1d27;color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:20px;line-height:1}' +
    '#ilprev .hero-img{width:100%;height:180px;border-radius:18px;object-fit:cover;margin-bottom:14px;box-shadow:0 6px 20px rgba(0,0,0,.5)}' +
    '#ilprev .tag{color:#ffd600;font-size:12px;font-weight:800;letter-spacing:.8px;text-transform:uppercase}' +
    '#ilprev h1{font-size:24px;margin:4px 0 14px}' +
    '#ilprev .day-card{background:#151824;border:1px solid #232738;border-radius:16px;padding:14px;margin-bottom:12px}' +
    '#ilprev .day-title{font-weight:800;font-size:15px;margin-bottom:10px;color:#ffd600;display:flex;justify-content:space-between}' +
    '#ilprev .ex-row{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid #1c2130}' +
    '#ilprev .ex-row:last-child{border-bottom:0}' +
    '#ilprev .ex-th{width:48px;height:48px;border-radius:10px;object-fit:cover;background:#0e111a;display:grid;place-items:center;font-size:22px;flex:none}' +
    '#ilprev .ex-nm{font-weight:700;font-size:14px}' +
    '#ilprev .ex-sub{font-size:12px;opacity:.7;margin-top:3px}' +
    '#ilprev .adopt-btn{position:sticky;bottom:10px;width:100%;padding:16px;border:0;border-radius:16px;background:#ffd600;color:#0c0d12;font-weight:800;font-size:16px;margin-top:16px;box-shadow:0 4px 20px rgba(255,214,0,.35)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var CURATED = [
    {
      title: 'Push / Pull / Legs Split',
      tag: 'Get In Shape · 5 Days',
      days: 5,
      split: ['Push', 'Pull', 'Legs', 'Upper', 'Lower'],
      img: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80'
    },
    {
      title: 'Bro Split - Hypertrophy',
      tag: 'Get In Shape · 5 Days',
      days: 5,
      split: ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs'],
      customDays: [
        { name: 'Chest Day', grps: ['chest', 'chest', 'chest', 'tri', 'tri', 'core'] },
        { name: 'Back Day', grps: ['back', 'back', 'back', 'bi', 'bi', 'core'] },
        { name: 'Shoulder Day', grps: ['shoulder', 'shoulder', 'shoulder', 'back', 'core'] },
        { name: 'Arm Day', grps: ['bi', 'bi', 'bi', 'tri', 'tri', 'tri'] },
        { name: 'Leg Day', grps: ['quad', 'quad', 'post', 'post', 'calf', 'core'] }
      ],
      img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80'
    },
    {
      title: 'Full Body Foundations',
      tag: 'Beginner / Intermediate · 3 Days',
      days: 3,
      split: ['Full', 'Full', 'Full'],
      img: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80'
    }
  ];

  function getPlanForCurated(c) {
    var prof = Object.assign({}, S.profile || { goal: 'muscle', mins: 60, eq: 'G', lvl: 'intermediate', unit: 'lb' });
    prof.days = c.days;
    if (c.customDays) {
      return c.customDays.map(function (cd, di) {
        var ex = [];
        cd.grps.forEach(function (grp) {
          var pickEx = EX.filter(function (x) { return x.g === grp; })[0];
          if (pickEx) ex.push({ n: pickEx.n, g: pickEx.g, q: pickEx.q, sets: 3, reps: '8-12', targetWeight: prof.unit === 'kg' ? 15 : 25 });
        });
        return { t: cd.name, name: cd.name, ex: ex };
      });
    }
    return genPlan(prof);
  }

  function previewCurated(idx) {
    var c = CURATED[idx];
    if (!c) return;
    var plan = getPlanForCurated(c);

    var daysHtml = plan.map(function (d, i) {
      var rows = d.ex.map(function (e) {
        var u = typeof img === 'function' ? img(e.q) : null;
        var th = u ? '<img class="ex-th" loading="lazy" src="' + u + '">' : '<div class="ex-th">' + (ICON[e.g] || '🏋️') + '</div>';
        return '<div class="ex-row">' + th + '<div><div class="ex-nm">' + esc(e.n) + '</div><div class="ex-sub">' + (GN[e.g] || e.g) + ' · ' + e.sets + ' sets × ' + e.reps + '</div></div></div>';
      }).join('');
      return '<div class="day-card"><div class="day-title"><span>Day ' + (i + 1) + ' · ' + esc(d.name) + '</span><small style="opacity:.6">' + d.ex.length + ' exercises</small></div>' + rows + '</div>';
    }).join('');

    var el = document.getElementById('ilprev');
    if (!el) { el = document.createElement('div'); el.id = 'ilprev'; document.body.appendChild(el); }
    el.innerHTML = '<div class="bar"><span style="width:40px"></span><div style="font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;opacity:.7">Routine Preview</div><button class="btn-x" onclick="document.getElementById(\'ilprev\').remove()">✕</button></div>' +
      '<img class="hero-img" src="' + c.img + '">' +
      '<div class="tag">' + esc(c.tag) + '</div>' +
      '<h1>' + esc(c.title) + '</h1>' +
      daysHtml +
      '<button class="adopt-btn" onclick="ILPREV.adopt(' + idx + ')">Adopt this routine</button>';
  }

  function adopt(idx) {
    var c = CURATED[idx];
    if (!c) return;
    if (!confirm('Adopt "' + c.title + '" as your active routine?')) return;
    S.profile.days = c.days;
    S.plan = getPlanForCurated(c);
    S.routineName = c.title;
    S.routineId = 'curated_' + idx;
    S.startDate = null;
    S.active = null;
    save();
    var p = document.getElementById('ilprev');
    if (p) p.remove();
    toast('Routine adopted ✓');
    go('home');
  }

  function perks() {
    modal(
      '<div style="text-align:center;padding:10px 0">' +
      '<div style="font-size:48px;margin-bottom:8px">🎁</div>' +
      '<h1 style="font-size:22px;margin-bottom:6px">IronLog Perks</h1>' +
      '<p class="sub" style="margin-bottom:20px;line-height:1.5">You have full unlimited access to all features on your account.</p>' +
      '<div class="card" style="text-align:left;margin-bottom:10px"><b style="color:#ffd600">⚡ Cloud Sync Active</b><div class="sub" style="margin-top:4px">Your workouts and history automatically sync across all your devices.</div></div>' +
      '<div class="card" style="text-align:left;margin-bottom:10px"><b style="color:#ffd600">📚 Custom Routine Importer</b><div class="sub" style="margin-top:4px">Create and paste custom JSON training programs anytime via import.html.</div></div>' +
      '<div class="card" style="text-align:left;margin-bottom:20px"><b style="color:#ffd600">🔒 Ad-Free & Private</b><div class="sub" style="margin-top:4px">Zero tracking, private per-user database, completely free.</div></div>' +
      '<button class="btn" onclick="closeModal()">Awesome</button>' +
      '</div>'
    );
  }

  window.applyCurated = function (idx) { previewCurated(idx); };
  window.ILPREV = { adopt: adopt, perks: perks };

  var pend = false;
  var app = document.getElementById('app');
  function hook() {
    if (UI.tab !== 'library') return;
    var gift = document.querySelector('.top-nav .icon-btn');
    if (gift && gift.textContent.includes('🎁')) {
      gift.onclick = perks;
    }
  }
  if (app) new MutationObserver(function () {
    if (pend) return;
    pend = true;
    requestAnimationFrame(function () { pend = false; hook(); });
  }).observe(app, { childList: true, subtree: true });
  hook();
})();
