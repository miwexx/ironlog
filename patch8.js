(function () {
  // 1. Expand progression block system to 8 Weeks
  window.BLOCKS = [
    { week: 1, name: 'Foundations', title: 'Week 1 - Foundations', color: '#3a86ff', mult: 1.00, desc: 'Start with controlled working weights to establish technical baselines and prepare muscles for progressive load.' },
    { week: 2, name: 'Load', title: 'Week 2 - Load', color: '#00b4d8', mult: 1.04, desc: 'Increase load by 3-5% or add reps while keeping clean form across all working sets.' },
    { week: 3, name: 'Progression', title: 'Week 3 - Progression', color: '#ffd600', mult: 1.08, desc: 'Build training volume and drive progressive overload based on your previous week’s weights.' },
    { week: 4, name: 'Load+', title: 'Week 4 - Load+', color: '#ffa000', mult: 1.12, desc: 'Drive training intensity upward with challenging working sets to maximize mechanical tension.' },
    { week: 5, name: 'Consolidate', title: 'Week 5 - Consolidate', color: '#ff8500', mult: 1.15, desc: 'Lock in weight gains and refine execution at higher training loads.' },
    { week: 6, name: 'Overload', title: 'Week 6 - Overload', color: '#ff6b4a', mult: 1.18, desc: 'Step up resistance to push past plateaus and stimulate hypertrophy.' },
    { week: 7, name: 'Pre-Peak', title: 'Week 7 - Pre-Peak', color: '#ff4d6d', mult: 1.22, desc: 'Approach top working loads and test strength thresholds ahead of your final peak testing week.' },
    { week: 8, name: 'Peak', title: 'Week 8 - Peak', color: '#ff1443', mult: 1.25, desc: 'Hit peak performance, test your progression limits, and set new personal records across primary lifts.' }
  ];

  // 2. Direct name aliases for catalog image & guide resolution
  var ALIASES = {
    'selector chest supported row machine, underhand grip': 'lever reverse grip vertical row',
    'selector chest supported row machine, neutral grip, narrow': 'lever seated row',
    'flat dumbbell pullover': 'straight-arm dumbbell pullover',
    'rear delt machine': 'reverse machine flyes',
    'selector chest press machine': 'lever chest press',
    'selector overhead press machine, wide': 'lever shoulder press',
    'machine supported dips': 'assisted triceps dip',
    'machine supported pull ups, wide grip': 'assisted pull-up',
    'machine supported pull ups, neutral grip': 'assisted pull-up',
    'standing cable tricep pushdown, rope': 'triceps pushdown - rope attachment',
    'standing cable tricep pushdown, straight bar': 'triceps pushdown',
    'seated dumbbell overhead tricep extensions': 'standing dumbbell triceps extension',
    'standing cable pullover rope': 'straight-arm cable pushdown',
    'incline prone dumbbell shrugs': 'dumbbell shrug',
    'preacher curl machine': 'machine bicep curl',
    'dumbbell incline prone reverse fly': 'reverse flyes',
    'seated single leg curl machine': 'seated leg curl',
    'seated leg curl machine': 'seated leg curl',
    'seated calf raise machine': 'seated calf raise',
    'leg press selector machine': 'leg press',
    'low cable fly': 'low cable crossover',
    'high cable fly': 'cable crossover',
    'floor back extension': 'superman',
    'tuck hollow': 'flat bench leg raise',
    'seated cable russian twist': 'russian twist',
    'fitball crunches': 'exercise ball crunch',
    'chest supported dumbbell row': 'bent over dumbbell row',
    'dumbbell step up': 'dumbbell step ups'
  };

  var oldFind = window.find;
  window.find = function (q) {
    if (!q) return null;
    var k = String(q).toLowerCase().trim();
    if (ALIASES[k]) q = ALIASES[k];
    return oldFind ? oldFind(q) : null;
  };

  // 3. Routine Preview styles & fixed bottom action bar + modal elevation
  var css = '#ilprev{position:fixed;inset:0;z-index:9999;background:#0c0d12;color:#fff;display:flex;flex-direction:column}' +
    '#ilprev .head{display:flex;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px 12px;background:#0c0d12;border-bottom:1px solid #1a1e2c;flex:none}' +
    '#ilprev .btn-x{background:#1a1d27;color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:20px;line-height:1}' +
    '#ilprev .body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 90px)}' +
    '#ilprev .hero-img{width:100%;height:180px;border-radius:18px;object-fit:cover;margin-bottom:14px;box-shadow:0 6px 20px rgba(0,0,0,.5)}' +
    '#ilprev .tag{color:#ffd600;font-size:12px;font-weight:800;letter-spacing:.8px;text-transform:uppercase}' +
    '#ilprev h1{font-size:24px;margin:4px 0 14px}' +
    '#ilprev .day-card{background:#151824;border:1px solid #232738;border-radius:16px;padding:14px;margin-bottom:12px}' +
    '#ilprev .day-title{font-weight:800;font-size:15px;margin-bottom:10px;color:#ffd600;display:flex;justify-content:space-between}' +
    '#ilprev .ex-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #1c2130;cursor:pointer}' +
    '#ilprev .ex-row:last-child{border-bottom:0}' +
    '#ilprev .ex-th{width:52px;height:52px;border-radius:10px;object-fit:cover;background:#0e111a;display:grid;place-items:center;font-size:24px;flex:none}' +
    '#ilprev .ex-nm{font-weight:700;font-size:14px}' +
    '#ilprev .ex-sub{font-size:12px;opacity:.7;margin-top:3px}' +
    '#ilprev .ex-guide-pill{margin-left:auto;padding:6px 12px;border-radius:999px;background:#1e2333;color:#ffd600;border:1px solid #2d344a;font-size:12px;font-weight:800;flex:none}' +
    '#ilprev .foot{position:fixed;bottom:0;left:0;right:0;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 12px);background:linear-gradient(to top, #0c0d12 85%, rgba(12,13,18,0));z-index:10}' +
    '#ilprev .adopt-btn{width:100%;padding:16px;border:0;border-radius:16px;background:#ffd600;color:#0c0d12;font-weight:800;font-size:16px;box-shadow:0 4px 20px rgba(255,214,0,.35)}' +
    '.modal, #md, #md .modal{z-index:10005!important}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // 4. Exact Gymverse verified 5-Day routines
  var CURATED = [
    {
      title: 'Push / Pull / Legs Split',
      tag: 'Build Muscle · 5 Days a Week',
      days: 5,
      img: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80',
      daysList: [
        {
          name: 'Push',
          ex: [
            { n: 'Dumbbell Bench Press', g: 'chest', sets: 4, reps: '8-10' },
            { n: 'Low Cable Fly', g: 'chest', sets: 4, reps: '8-10' },
            { n: 'Seated Dumbbell Lateral Raise', g: 'shoulder', sets: 4, reps: '10-12' },
            { n: 'Standing Cable Tricep Pushdown, Rope', g: 'tri', sets: 3, reps: '10-12' },
            { n: 'Seated Dumbbell Overhead Tricep Extensions', g: 'tri', sets: 3, reps: '6-8' }
          ]
        },
        {
          name: 'Legs',
          ex: [
            { n: 'Dumbbell Deadlift', g: 'post', sets: 4, reps: '6-8' },
            { n: 'Leg Extension', g: 'quad', sets: 4, reps: '12-15' },
            { n: 'Dumbbell Lunge', g: 'quad', sets: 3, reps: '8-10' },
            { n: 'Standing Calf Raise', g: 'calf', sets: 3, reps: '12-15' },
            { n: 'Plank', g: 'core', sets: 3, reps: '60 sec' }
          ]
        },
        {
          name: 'Pull',
          ex: [
            { n: 'Selector Chest Supported Row Machine, Underhand Grip', g: 'back', sets: 4, reps: '10-12' },
            { n: 'Flat Dumbbell Pullover', g: 'back', sets: 4, reps: '8-10' },
            { n: 'Rear Delt Machine', g: 'shoulder', sets: 3, reps: '10-12' },
            { n: 'Standing Dumbbell Curl', g: 'bi', sets: 3, reps: '8-10' },
            { n: 'Concentration Curl', g: 'bi', sets: 3, reps: '6-8' }
          ]
        },
        {
          name: 'Lower Body',
          ex: [
            { n: 'Smith Machine Squat', g: 'quad', sets: 4, reps: '8-10' },
            { n: 'Leg Press Selector Machine', g: 'quad', sets: 3, reps: '8-10' },
            { n: 'Seated Single Leg Curl Machine', g: 'post', sets: 4, reps: '8-10' },
            { n: 'Seated Calf Raise Machine', g: 'calf', sets: 3, reps: '6-8' },
            { n: 'Side Plank', g: 'core', sets: 3, reps: '60 sec' }
          ]
        },
        {
          name: 'Upper Body',
          ex: [
            { n: 'Wide Grip Lat Pulldown', g: 'back', sets: 4, reps: '6-8' },
            { n: 'Seated Dumbbell Overhead Press', g: 'shoulder', sets: 4, reps: '10-12' },
            { n: 'Selector Chest Press Machine', g: 'chest', sets: 4, reps: '8-10' },
            { n: 'Standing Cable Tricep Pushdown, Straight Bar', g: 'tri', sets: 3, reps: '8-10' },
            { n: 'Dumbbell Preacher Curl', g: 'bi', sets: 3, reps: '10-12' }
          ]
        }
      ]
    },
    {
      title: 'Bro Split',
      tag: 'Build Muscle · 5 Days a Week',
      days: 5,
      img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80',
      daysList: [
        {
          name: 'Chest & Triceps',
          ex: [
            { n: 'Machine Supported Dips', g: 'chest', sets: 4, reps: '6-8' },
            { n: 'Incline Dumbbell Bench Press', g: 'chest', sets: 4, reps: '6-8' },
            { n: 'Dumbbell Fly', g: 'chest', sets: 3, reps: '12-15' },
            { n: 'Standing Cable Tricep Pushdown, Rope', g: 'tri', sets: 4, reps: '6-8' },
            { n: 'Seated Dumbbell Overhead Tricep Extensions', g: 'tri', sets: 3, reps: '12-15' }
          ]
        },
        {
          name: 'Legs & Abs',
          ex: [
            { n: 'Goblet Squat', g: 'quad', sets: 4, reps: '6-8' },
            { n: 'Floor Back Extension', g: 'back', sets: 4, reps: '12-15' },
            { n: 'Dumbbell Step Up', g: 'quad', sets: 3, reps: '6-8' },
            { n: 'Seated Calf Raise Machine', g: 'calf', sets: 3, reps: '12-15' },
            { n: 'Tuck Hollow', g: 'core', sets: 3, reps: '60 sec' }
          ]
        },
        {
          name: 'Shoulders & Biceps',
          ex: [
            { n: 'Selector Overhead Press Machine, Wide', g: 'shoulder', sets: 4, reps: '10-12' },
            { n: 'Rear Delt Machine', g: 'shoulder', sets: 3, reps: '6-8' },
            { n: 'Dumbbell Incline Prone Reverse Fly', g: 'shoulder', sets: 3, reps: '6-8' },
            { n: 'Preacher Curl Machine', g: 'bi', sets: 4, reps: '12-15' },
            { n: 'Seated Dumbbell Hammer Curl', g: 'bi', sets: 3, reps: '10-12' }
          ]
        },
        {
          name: 'Back',
          ex: [
            { n: 'Machine Supported Pull Ups, Wide Grip', g: 'back', sets: 4, reps: '6-8' },
            { n: 'Neutral Grip Lat Pulldown', g: 'back', sets: 4, reps: '10-12' },
            { n: 'Chest Supported Dumbbell Row', g: 'back', sets: 4, reps: '6-8' },
            { n: 'Standing Cable Pullover Rope', g: 'back', sets: 3, reps: '8-10' },
            { n: 'Incline Prone Dumbbell Shrugs', g: 'back', sets: 3, reps: '8-10' }
          ]
        },
        {
          name: 'Full Body',
          ex: [
            { n: 'Selector Chest Press Machine', g: 'chest', sets: 3, reps: '8-10' },
            { n: 'Wide Grip Lat Pulldown', g: 'back', sets: 3, reps: '6-8' },
            { n: 'Leg Extension', g: 'quad', sets: 3, reps: '12-15' },
            { n: 'Lying Leg Curl Machine', g: 'post', sets: 3, reps: '12-15' },
            { n: 'Seated Dumbbell Lateral Raise', g: 'shoulder', sets: 3, reps: '12-15' },
            { n: 'Situps', g: 'core', sets: 3, reps: '15-20' }
          ]
        }
      ]
    },
    {
      title: 'Upper / Lower Split',
      tag: 'Build Muscle · 5 Days a Week',
      days: 5,
      img: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
      daysList: [
        {
          name: 'Upper Body (Day 1)',
          ex: [
            { n: 'Machine Supported Dips', g: 'chest', sets: 4, reps: '10-12' },
            { n: 'Selector Chest Supported Row Machine, Neutral Grip, Narrow', g: 'back', sets: 4, reps: '10-12' },
            { n: 'Dumbbell Upright Row', g: 'shoulder', sets: 3, reps: '12-15' },
            { n: 'Rear Delt Machine', g: 'shoulder', sets: 4, reps: '12-15' },
            { n: 'Standing Cable Tricep Pushdown, Straight Bar', g: 'tri', sets: 3, reps: '8-10' }
          ]
        },
        {
          name: 'Lower Body (Day 2)',
          ex: [
            { n: 'Smith Machine Squat', g: 'quad', sets: 4, reps: '6-8' },
            { n: 'Dumbbell Step Up', g: 'quad', sets: 3, reps: '6-8' },
            { n: 'Seated Leg Curl Machine', g: 'post', sets: 4, reps: '10-12' },
            { n: 'Standing Calf Raise', g: 'calf', sets: 4, reps: '12-15' },
            { n: 'Situps', g: 'core', sets: 3, reps: '15-20' }
          ]
        },
        {
          name: 'Upper Body (Day 3)',
          ex: [
            { n: 'Machine Supported Pull Ups, Neutral Grip', g: 'back', sets: 4, reps: '12-15' },
            { n: 'Dumbbell Bench Press', g: 'chest', sets: 4, reps: '6-8' },
            { n: 'Standing Dumbbell Lateral Raise', g: 'shoulder', sets: 4, reps: '10-12' },
            { n: 'Standing Dumbbell Hammer Curl', g: 'bi', sets: 3, reps: '6-8' },
            { n: 'Standing Cable Tricep Pushdown, Rope', g: 'tri', sets: 3, reps: '10-12' }
          ]
        },
        {
          name: 'Lower Body (Day 4)',
          ex: [
            { n: 'Dumbbell Romanian Deadlift', g: 'post', sets: 3, reps: '8-10' },
            { n: 'Dumbbell Lunge', g: 'quad', sets: 4, reps: '8-10' },
            { n: 'Leg Press Selector Machine', g: 'quad', sets: 4, reps: '6-8' },
            { n: 'Seated Cable Russian Twist', g: 'core', sets: 4, reps: '8-10' },
            { n: 'Fitball Crunches', g: 'core', sets: 3, reps: '6-8' }
          ]
        },
        {
          name: 'Upper Body (Day 5)',
          ex: [
            { n: 'Selector Overhead Press Machine, Wide', g: 'shoulder', sets: 4, reps: '10-12' },
            { n: 'Chest Supported Dumbbell Row', g: 'back', sets: 4, reps: '6-8' },
            { n: 'High Cable Fly', g: 'chest', sets: 4, reps: '8-10' },
            { n: 'Standing Dumbbell Curl', g: 'bi', sets: 3, reps: '10-12' },
            { n: 'Seated Dumbbell Overhead Tricep Extensions', g: 'tri', sets: 3, reps: '6-8' }
          ]
        }
      ]
    }
  ];

  function getPlanForCurated(c) {
    var u = (S.profile && S.profile.unit) || 'lb', baseW = u === 'kg' ? 15 : 25;
    return c.daysList.map(function (day) {
      return {
        t: day.name,
        name: day.name,
        ex: day.ex.map(function (e) {
          return { n: e.n, g: e.g, q: String(e.n).toLowerCase(), sets: e.sets, reps: String(e.reps), targetWeight: baseW };
        })
      };
    });
  }

  // 5. Open Guide helper that ensures proper registration and z-index elevation
  function openGuide(n, g) {
    var k = String(n).toLowerCase().trim();
    var q = ALIASES[k] || k;
    if (typeof detail === 'function') {
      detail(q, n, g);
    } else if (typeof dt === 'function' && typeof rg === 'function') {
      dt(rg({ n: n, q: q, g: g }));
    }
  }

  // 6. Override Library view so banners show the exact titles & subtitle tags
  var oldLib = window.library;
  window.library = function () {
    var q = typeof LQ !== 'undefined' ? LQ.trim() : '';
    if ((typeof LG !== 'undefined' && LG) || q) {
      return oldLib ? oldLib.apply(this, arguments) : '';
    }
    return '<div class="top-nav"><h1>Library</h1><button class="icon-btn" onclick="ILPREV.perks()">🎁</button></div>' +
      '<div class="sub" style="margin-bottom:12px">Curated Training Programs</div>' +
      CURATED.map(function (c, i) {
        return '<div class="prog-banner" onclick="applyCurated(' + i + ')">' +
          '<img src="' + c.img + '" alt="' + esc(c.title) + '">' +
          '<div class="prog-banner-content">' +
          '<div class="prog-tag">' + esc(c.tag) + '</div>' +
          '<h2>' + esc(c.title) + '</h2>' +
          '</div></div>';
      }).join('') +
      '<h2>Browse by Target Muscle</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">' +
      Object.keys(GN).map(function (g) {
        return '<button class="btn alt sm" style="width:100%;padding:14px;border-radius:14px;text-align:left" onclick="pickG(\'' + g + '\')">' +
          (ICON[g] || '🎯') + ' ' + GN[g] + '</button>';
      }).join('') + '</div>';
  };

  function previewCurated(idx) {
    var c = CURATED[idx];
    if (!c) return;
    var plan = getPlanForCurated(c);

    var daysHtml = plan.map(function (d, i) {
      var rows = d.ex.map(function (e) {
        var u = typeof img === 'function' ? img(e.q) : null;
        var th = u ? '<img class="ex-th" loading="lazy" src="' + u + '">' : '<div class="ex-th">' + (ICON[e.g] || '🏋️') + '</div>';
        var safeN = e.n.replace(/'/g, "\\'");
        return '<div class="ex-row" onclick="ILPREV.guide(\'' + safeN + '\',\'' + e.g + '\')">' + th +
          '<div><div class="ex-nm">' + esc(e.n) + '</div><div class="ex-sub">' + (GN[e.g] || e.g) + ' · ' + e.sets + ' sets × ' + e.reps + '</div></div>' +
          '<span class="ex-guide-pill">Guide ›</span></div>';
      }).join('');
      return '<div class="day-card"><div class="day-title"><span>Day ' + (i + 1) + ' · ' + esc(d.name) + '</span><small style="opacity:.6">' + d.ex.length + ' exercises</small></div>' + rows + '</div>';
    }).join('');

    var el = document.getElementById('ilprev');
    if (!el) { el = document.createElement('div'); el.id = 'ilprev'; document.body.appendChild(el); }
    el.innerHTML = '<div class="head"><span style="width:40px"></span><div style="font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;opacity:.8">Routine Preview</div><button class="btn-x" onclick="document.getElementById(\'ilprev\').remove()">✕</button></div>' +
      '<div class="body">' +
      '<img class="hero-img" src="' + c.img + '">' +
      '<div class="tag">' + esc(c.tag) + '</div>' +
      '<h1>' + esc(c.title) + '</h1>' +
      daysHtml +
      '</div>' +
      '<div class="foot"><button class="adopt-btn" onclick="ILPREV.adopt(' + idx + ')">Adopt this routine</button></div>';
  }

  function adopt(idx) {
    var c = CURATED[idx];
    if (!c) return;
    if (!confirm('Adopt "' + c.title + '" as your active routine?')) return;
    S.profile = Object.assign({ goal: 'muscle', mins: 50, eq: 'G', lvl: 'intermediate', unit: 'lb', avoid: '' }, S.profile || {});
    S.profile.days = c.days;
    S.plan = getPlanForCurated(c);
    S.routineName = c.title;
    S.routineId = 'curated_' + idx;
    S.startDate = null;
    S.active = null;
    UI.tab = 'home';
    UI.weekOff = 0;
    UI.selDayOffset = (new Date().getDay() + 6) % 7;
    save();
    var p = document.getElementById('ilprev');
    if (p) p.remove();
    toast('Routine adopted ✓');
    render();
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
  window.ILPREV = { adopt: adopt, perks: perks, curated: CURATED, guide: openGuide };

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
