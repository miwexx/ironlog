(function () {
  var css = '#ilcal{position:fixed;inset:0;z-index:9999;background:#0c0d12;color:#fff;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px calc(env(safe-area-inset-bottom,0px) + 24px)}' +
    '#ilcal .il-bar{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;position:sticky;top:0;background:#0c0d12;padding:6px 0;z-index:2}' +
    '#ilcal .il-btn{background:#1a1d27;color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:20px;line-height:1}' +
    '#ilcal .il-ttl{font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;opacity:.7;text-align:center}' +
    '#ilcal h1{font-size:24px;margin:4px 0 14px;text-align:center}' +
    '#ilcal .il-week{background:#151824;border-radius:16px;padding:14px;margin-bottom:12px;border:1px solid #232738}' +
    '#ilcal .il-week.cur{border-color:var(--c)}' +
    '#ilcal .il-wt{font-weight:800;margin-bottom:8px}' +
    '#ilcal .il-wd{font-size:13px;opacity:.75;margin-bottom:10px;line-height:1.4}' +
    '#ilcal .il-days{display:flex;gap:8px;flex-wrap:wrap}' +
    '#ilcal .il-pill{flex:1 1 60px;min-width:60px;padding:10px 6px;border-radius:12px;border:1px solid #2b3047;background:#0f121b;color:#fff;font-weight:700;font-size:13px}' +
    '#ilcal .il-pill.done{background:#1f6f43;border-color:#2ecc71}' +
    '#ilcal .il-pill.active{border-color:#3a86ff;box-shadow:0 0 0 1px #3a86ff inset}' +
    '#ilcal .il-ex{display:flex;gap:12px;align-items:center;background:#151824;border-radius:14px;padding:10px;margin-bottom:10px}' +
    '#ilcal .il-ex img,#ilcal .il-ex .il-ph{width:64px;height:64px;border-radius:10px;object-fit:cover;background:#11141c;display:grid;place-items:center;font-size:26px;flex:none}' +
    '#ilcal .il-ex b{font-size:14px}#ilcal .il-ex .s{font-size:12px;opacity:.75;margin-top:4px;line-height:1.4}' +
    '#ilcal .il-reset{width:100%;margin-top:6px;padding:14px;border-radius:14px;border:1px solid #5a2330;background:transparent;color:#ff6b7f;font-weight:700;font-size:14px}' +
    '#ilcal .il-go{width:100%;margin-top:8px;padding:15px;border:0;border-radius:14px;background:#3a86ff;color:#fff;font-weight:800;font-size:15px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var ov = null, sy = 0;
  function lock() {
    sy = window.scrollY || 0;
    document.documentElement.style.overflow = 'hidden';
    var b = document.body.style;
    b.position = 'fixed'; b.top = (-sy) + 'px'; b.left = '0'; b.right = '0'; b.width = '100%';
  }
  function unlock() {
    document.documentElement.style.overflow = '';
    var b = document.body.style;
    b.position = ''; b.top = ''; b.left = ''; b.right = ''; b.width = '';
    window.scrollTo(0, sy);
  }
  function mount(html) {
    if (!ov) { ov = document.createElement('div'); ov.id = 'ilcal'; document.body.appendChild(ov); lock(); }
    ov.innerHTML = html; ov.scrollTop = 0;
  }
  function close() { if (!ov) return; ov.remove(); ov = null; unlock(); }

  function dpw() { return (S.profile && S.profile.days) || 4; }
  function total() { return S.logs.length; }

  function cal() {
    var d = dpw(), t = total();
    var blist = window.BLOCKS || BLOCKS;
    var curIdx = Math.min(blist.length - 1, Math.floor(t / d));
    var planName = S.routineName || (S.profile && S.profile.goal === 'muscle' ? 'Hypertrophy Split' : S.profile && S.profile.goal === 'strength' ? 'Strength Foundations' : 'Athletic Split');
    var weeks = blist.map(function (b, wi) {
      var pills = '';
      for (var di = 0; di < d; di++) {
        var k = wi * d + di, done = k < t, act = k === t;
        pills += '<button class="il-pill ' + (done ? 'done' : act ? 'active' : '') + '" onclick="ILP.day(' + wi + ',' + di + ')">' + (done ? '✓ ' : '') + 'Day ' + (di + 1) + '</button>';
      }
      return '<div class="il-week ' + (wi === curIdx ? 'cur' : '') + '" style="--c:' + b.color + '">' +
        '<div class="il-wt" style="color:' + b.color + '">' + b.title + '</div>' +
        (wi === curIdx ? '<div class="il-wd">' + b.desc + '</div>' : '') +
        '<div class="il-days">' + pills + '</div></div>';
    }).join('');
    mount('<div class="il-bar"><span style="width:40px"></span><div class="il-ttl">Plan Overview</div><button class="il-btn" onclick="ILP.close()">✕</button></div>' +
      '<h1>' + esc(planName) + '</h1>' + weeks +
      '<button class="il-reset" onclick="ILP.reset()">Reset progress</button>');
  }

  function day(wi, di) {
    var d = dpw(), t = total(), k = wi * d + di, blist = window.BLOCKS || BLOCKS, b = blist[wi];
    var plan = (S.plan || [])[di], log = k < t ? S.logs[k] : null, u = S.profile.unit;
    var body;
    if (!plan) {
      body = '<div class="il-ex"><div class="s">No workout planned for this day.</div></div>';
    } else if (log && Array.isArray(log.ex)) {
      body = log.ex.map(function (e) {
        var sets = (e.sets || []).map(function (s) { return s.w + u + ' × ' + s.r; }).join(' | ');
        return row(e, sets);
      }).join('');
    } else {
      body = plan.ex.map(function (e) {
        var w = Math.round(((e.targetWeight || (u === 'kg' ? 15 : 25)) * b.mult) / 2.5) * 2.5;
        return row(e, e.sets + ' sets × ' + e.reps + ' reps × ' + w + ' ' + u);
      }).join('');
    }
    var go = (k === t && plan) ? '<button class="il-go" onclick="ILP.close();startWorkout(' + di + ')">START WORKOUT</button>' : '';
    mount('<div class="il-bar"><button class="il-btn" onclick="ILP.cal()">‹</button><div class="il-ttl">' + b.title + '</div><button class="il-btn" onclick="ILP.close()">✕</button></div>' +
      '<h1>Day ' + (di + 1) + (plan ? ' · ' + esc(plan.name) : '') + '</h1>' +
      (log ? '<div class="il-wd" style="text-align:center">✓ Completed</div>' : '') + body + go);
  }

  function row(e, line) {
    var url = typeof img === 'function' ? img(e.q) : null;
    var th = url ? '<img loading="lazy" src="' + url + '" alt="">' : '<div class="il-ph">' + (ICON[e.g] || '🏋️') + '</div>';
    return '<div class="il-ex">' + th + '<div><b>' + esc(e.n) + '</b><div class="s">' + line + '</div></div></div>';
  }

  var st2 = document.createElement('style');
  st2.textContent = '.il-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}' +
    '.il-nav button{background:#1a1d27;color:#fff;border:0;border-radius:50%;width:36px;height:36px;font-size:18px;line-height:1;flex:none}' +
    '.il-nav .il-nr{flex:1;text-align:center;font-size:13px;font-weight:800;letter-spacing:.5px;background:none;border-radius:0;width:auto;height:auto;color:#fff}' +
    '.il-nav .il-nr small{display:block;font-weight:600;opacity:.6;font-size:11px;margin-top:2px}';
  document.head.appendChild(st2);

  function fmt(d) { return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }

  function newHome() {
    var p = S.plan || [], d = dpw(), off = UI.weekOff || 0;
    var today0 = new Date(); today0.setHours(0, 0, 0, 0);
    var dow = (new Date().getDay() + 6) % 7;
    var mon = new Date(today0); mon.setDate(mon.getDate() - dow + off * 7);
    var end = new Date(mon); end.setDate(mon.getDate() + 6);
    var doneKeys = {};
    S.logs.forEach(function (l) { doneKeys[lk(new Date(l.date))] = 1; });
    var names = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

    var strip = names.map(function (c, i) {
      var dd = new Date(mon); dd.setDate(mon.getDate() + i);
      var isDone = !!doneKeys[lk(dd)], isSel = UI.selDayOffset === i, isToday = off === 0 && i === dow, isWO = i < d;
      return '<div class="cal-col ' + (isSel ? 'sel' : '') + ' ' + (isToday ? 'today' : '') + ' ' + (isDone ? 'done' : '') + ' ' + (isWO ? 'has-wo' : '') + '" onclick="UI.selDayOffset=' + i + ';render()">' +
        '<span class="cal-day">' + c + '</span><div class="cal-num">' + dd.getDate() + '</div>' +
        (isDone ? '<span class="cal-check">✓</span>' : '<span class="cal-dot"></span>') + '</div>';
    }).join('');

    var nav = '<div class="il-nav"><button onclick="ILP.wk(-1)">‹</button>' +
      '<div class="il-nr">' + fmt(mon) + ' – ' + fmt(end) + (off === 0 ? '<small>This week</small>' : '<small onclick="ILP.wk(0)" style="text-decoration:underline">Back to this week</small>') + '</div>' +
      '<button onclick="ILP.wk(1)">›</button></div>';

    var selDate = new Date(mon); selDate.setDate(mon.getDate() + UI.selDayOffset);
    var selKey = lk(selDate), selLog = null, selIdx = -1;
    for (var j = S.logs.length - 1; j >= 0; j--) {
      if (lk(new Date(S.logs[j].date)) === selKey) { selLog = S.logs[j]; selIdx = j; break; }
    }
    var isPast = selDate < today0, isRest = UI.selDayOffset >= d;
    var planIdx = Math.min(UI.selDayOffset, p.length - 1);
    var cur = p[planIdx] || { name: 'Full Body', ex: [] };
    var estCals = Math.round((S.profile.mins || 50) * 5.2);
    var u = S.profile.unit;

    var head = '<div class="top-nav"><div class="plan-select" onclick="editPlan()"><span>My Plan</span> <span>▾</span></div>' +
      '<div class="top-actions"><button class="icon-btn" onclick="showPlanOverviewModal()" title="Plan Overview">📅</button>' +
      '<button class="icon-btn" onclick="editPlan()" title="Regenerate Plan">✏️</button></div></div>';

    var body;
    if (selLog) {
      var blist = window.BLOCKS || BLOCKS;
      var blk = blist[Math.min(blist.length - 1, Math.floor(selIdx / d))];
      var exs = Array.isArray(selLog.ex) ? selLog.ex : [];
      body = '<div class="summary-modal" style="padding:4px 0 20px"><div class="phase-label">' + blk.title.toUpperCase() + '</div>' +
        '<h1 style="margin:6px 0 4px">Workout Highlights 🏆</h1>' +
        '<div class="sub" style="margin-bottom:14px">' + esc(selLog.name || 'Workout') + ' · ' + new Date(selLog.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }) + '</div>' +
        '<div class="metric-pills" style="margin-bottom:18px"><span class="pill-badge">⚡ ' + exs.length + ' Exercises</span>' +
        '<span class="pill-badge">⏱ ' + (selLog.dur || 45) + ' Min</span>' +
        '<span class="pill-badge">🔥 ' + Math.round((selLog.dur || 45) * 5.5) + ' Cal</span>' +
        '<span class="pill-badge">🏋️ ' + Math.round(vol(selLog)).toLocaleString() + ' ' + u + '</span></div>' +
        (selLog.prs && selLog.prs.length ? '<div class="card" style="background:rgba(255,214,0,0.1);border-color:var(--yellow);margin:12px 0;text-align:left"><b style="color:var(--yellow);font-size:14px">🏆 Personal Records Smashed!</b><div class="sub" style="margin-top:4px;color:var(--tx)">' + selLog.prs.map(esc).join(' • ') + '</div></div>' : '') +
        '<div class="card" style="text-align:left;padding:18px"><h3 style="font-size:16px;font-weight:800;margin-bottom:12px">Exercise Breakdown</h3>' +
        exs.map(function (e) {
          return '<div class="summary-ex-row" style="padding:12px 0"><div><b style="font-size:14px">' + esc(e.n) + '</b><div class="sub" style="margin-top:3px">' +
            (e.sets || []).map(function (s) { return s.w + u + ' × ' + s.r; }).join(' | ') + '</div></div><span style="font-size:18px">' + (ICON[e.g] || '🏋️') + '</span></div>';
        }).join('') + '</div>' +
        (off === 0 ? '<button class="btn alt" style="margin-top:16px" onclick="startWorkout(' + planIdx + ')">Redo This Workout</button>' : '') + '</div>';
    } else if (isPast) {
      body = '<div class="card rest-hero"><div class="rest-icon">' + (isRest ? '🧘‍♂️' : '📭') + '</div><h1>' + (isRest ? 'Rest Day' : 'No workout logged') + '</h1>' +
        '<p class="sub" style="line-height:1.6;margin-top:12px">' + (isRest ? 'This was a rest day.' : 'Nothing was recorded on ' + selDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }) + '.') + '</p></div>';
    } else if (isRest) {
      body = '<div class="card rest-hero"><div class="rest-icon">🧘‍♂️</div><h1>Rest Day</h1><p class="sub" style="line-height:1.6;margin-top:12px">We recommend you spend 5–10 minutes stretching today to aid recovery and improve flexibility.</p></div>';
    } else {
      var mult = getCurrentBlock().mult;
      body = '<div class="phase-label">' + getCurrentBlock().title.toUpperCase() + '</div><div class="routine-hero"><h1>' + esc(cur.name) + '</h1>' +
        '<div class="metric-pills"><span class="pill-badge">⚡ ' + cur.ex.length + ' Exercises</span><span class="pill-badge">⏱ ' + S.profile.mins + ' Min</span><span class="pill-badge">🔥 ' + estCals + ' Cal</span></div></div>' +
        cur.ex.map(function (e, idx) {
          var url = img(e.q);
          return '<div class="ex-preview-card"><div class="ex-preview-overlay"><span class="ex-badge">' + (ICON[e.g] || '🏋️') + ' ' + esc(e.n) + '</span>' +
            '<button class="ex-swap-btn" onclick="swapPlanEx(' + planIdx + ', ' + idx + ')">⇆</button></div>' +
            (url ? '<img class="ex-preview-img" src="' + url + '" alt="' + esc(e.n) + '">' : '<div style="height:140px;background:#11141c;display:grid;place-items:center;font-size:36px">' + (ICON[e.g] || '🏋️') + '</div>') +
            '<div class="ex-preview-foot"><span class="ex-presc">' + e.sets + ' sets × ' + e.reps + ' reps × ' + (Math.round(((e.targetWeight || 25) * mult) / 2.5) * 2.5) + ' ' + u + '</span>' +
            '<button class="btn sm alt" onclick="dt(' + rg(e) + ')">Guide</button></div></div>';
        }).join('') +
        (off === 0 ? '<div class="sticky-cta"><button class="btn" onclick="startWorkout(' + planIdx + ')">' + (S.active && S.active.day === planIdx ? 'RESUME WORKOUT' : 'START WORKOUT') + '</button></div>' : '');
    }
    return head + nav + '<div class="cal-strip">' + strip + '</div>' + body;
  }

  window.home = newHome;

  function wk(n) {
    if (n === 0) { UI.weekOff = 0; UI.selDayOffset = (new Date().getDay() + 6) % 7; }
    else UI.weekOff = Math.max(-52, Math.min(8, (UI.weekOff || 0) + n));
    render();
  }
  function reset() {
    if (!confirm('Reset progress? This clears your workout history and any active workout. Your plan and profile are kept.')) return;
    S.logs = []; S.active = null; save(); UI.weekOff = 0;
    close(); render(); toast('Progress reset');
  }
  window.ILP = { cal: cal, day: day, close: close, wk: wk, reset: reset };
  window.showPlanOverviewModal = function () { cal(); };
})();
