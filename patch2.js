(function () {
  var st = document.createElement('style');
  st.textContent = '#ilcal details{background:#0f121b;border-radius:12px;padding:10px 12px;margin-bottom:6px}' +
    '#ilcal summary{font-weight:700;font-size:14px}' +
    '#ilcal .il-rest{font-size:13px;opacity:.5;padding:6px 12px}' +
    '#ilcal .il-line{font-size:12px;opacity:.8;margin-top:6px;line-height:1.4}' +
    '#ilcal .il-opt{width:100%;margin-bottom:10px;padding:16px;border-radius:14px;border:1px solid #2b3047;background:#151824;color:#fff;font-weight:700;font-size:15px;text-align:left}' +
    '#ilcal input[type=date]{width:100%;padding:14px;border-radius:12px;border:1px solid #2b3047;background:#0f121b;color:#fff;font-size:15px;margin-bottom:10px}';
  document.head.appendChild(st);

  var planRef = null, ov = null, sy = 0;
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
  function fmt(d) { return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
  function fmtL(d) { return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }); }

  function startDate() {
    if (S.startDate) {
      var q = S.startDate.split('-');
      return new Date(+q[0], +q[1] - 1, +q[2]);
    }
    var t = new Date(); t.setHours(0, 0, 0, 0);
    t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
    return t;
  }
  function sched(dt) {
    var m = new Date(dt); m.setHours(0, 0, 0, 0);
    var n = Math.round((m - startDate()) / 864e5);
    if (n < 0) return { st: 'before', n: n };
    var w = Math.floor(n / 7), di = n % 7;
    return di < dpw() ? { st: 'wo', idx: di, w: w, n: n } : { st: 'rest', w: w, n: n };
  }

  function askStart(canCancel) {
    if (ov && !canCancel) return;
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var dow = (t.getDay() + 6) % 7;
    var nm = new Date(t); nm.setDate(t.getDate() + (7 - dow));
    var tm = new Date(t); tm.setDate(t.getDate() + 1);
    function opt(d, label) {
      return '<button class="il-opt" onclick="ILP2.setStart(\'' + lk(d) + '\')">' + label + '<div class="il-line">' + fmtL(d) + '</div></button>';
    }
    mount('<div class="il-bar"><span style="width:40px"></span>' +
      '<div class="il-ttl">Routine start</div>' + (canCancel ? '<button class="il-btn" onclick="ILP2.close()">✕</button>' : '<span style="width:40px"></span>') + '</div>' +
      '<h1>When does your routine start?</h1>' +
      opt(nm, 'Next Monday') + opt(t, 'Today') + opt(tm, 'Tomorrow') +
      '<div class="il-line" style="margin:14px 0 8px">Or pick a date</div>' +
      '<input type="date" id="ilsd" value="' + lk(nm) + '">' +
      '<button class="il-go" onclick="ILP2.pickStart()">Use this date</button>');
  }
  function setStart(k) {
    S.startDate = k; save();
    UI.weekOff = 0; UI.selDayOffset = (new Date().getDay() + 6) % 7;
    close(); render();
  }
  function pickStart() {
    var v = document.getElementById('ilsd').value;
    if (v) setStart(v);
  }

  function plan() {
    var s = startDate(), d = dpw(), u = S.profile.unit, p = S.plan || [], doneKeys = {};
    S.logs.forEach(function (l) { doneKeys[lk(new Date(l.date))] = 1; });
    var html = '<div class="il-bar"><span style="width:40px"></span><div class="il-ttl">My Plan</div><button class="il-btn" onclick="ILP2.close()">✕</button></div>' +
      '<h1>Your routine</h1><div class="il-wd" style="text-align:center">Starts ' + fmtL(s) + '</div>';
    BLOCKS.forEach(function (b, w) {
      html += '<div class="il-week" style="--c:' + b.color + '"><div class="il-wt" style="color:' + b.color + '">' + b.title + '</div>';
      for (var i = 0; i < 7; i++) {
        var dt = new Date(s); dt.setDate(s.getDate() + w * 7 + i);
        var lab = dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
        var ck = doneKeys[lk(dt)] ? '✓ ' : '';
        if (i < d && p[i]) {
          html += '<details><summary>' + ck + lab + ' · ' + esc(p[i].name) + '</summary>' +
            p[i].ex.map(function (e) {
              var wt = Math.round(((e.targetWeight || (u === 'kg' ? 15 : 25)) * b.mult) / 2.5) * 2.5;
              return '<div class="il-line">' + esc(e.n) + ' — ' + e.sets + ' × ' + e.reps + ' × ' + wt + ' ' + u + '</div>';
            }).join('') + '</details>';
        } else {
          html += '<div class="il-rest">' + ck + lab + ' · Rest</div>';
        }
      }
      html += '</div>';
    });
    html += '<button class="il-go" onclick="ILP2.askStart(true)">Change start date</button>';
    mount(html);
  }

  function newHome2() {
    if (planRef && S.plan !== planRef) S.startDate = null;
    planRef = S.plan;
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
      var isDone = !!doneKeys[lk(dd)], isSel = UI.selDayOffset === i, isToday = off === 0 && i === dow, isWO = sched(dd).st === 'wo';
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
    var sc = sched(selDate), isPast = selDate < today0, isRest = sc.st === 'rest', before = sc.st === 'before';
    var planIdx = Math.max(0, Math.min(sc.idx || 0, p.length - 1));
    var cur = p[planIdx] || { name: 'Full Body', ex: [] };
    var estCals = Math.round((S.profile.mins || 50) * 5.2);
    var u = S.profile.unit;

    var head = '<div class="top-nav"><div class="plan-select" onclick="ILP2.plan()"><span>My Plan</span> <span>▾</span></div>' +
      '<div class="top-actions"><button class="icon-btn" onclick="showPlanOverviewModal()" title="Plan Overview">📅</button>' +
      '<button class="icon-btn" onclick="editPlan()" title="Regenerate Plan">✏️</button></div></div>';

    var body;
    if (selLog) {
      var blk = BLOCKS[Math.min(BLOCKS.length - 1, Math.floor(selIdx / d))];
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
    } else if (before) {
      body = '<div class="card rest-hero"><div class="rest-icon">📅</div><h1>' + (isPast ? 'Before your routine' : 'Routine starts ' + selDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })) + '</h1>' +
        '<p class="sub" style="line-height:1.6;margin-top:12px">Your routine starts on ' + fmtL(startDate()) + '.</p>' +
        '<button class="btn alt" style="margin-top:12px" onclick="ILP2.askStart(true)">Change start date</button></div>';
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
    var html = head + nav + '<div class="cal-strip">' + strip + '</div>' + body;
    if (S.profile && S.plan && !S.startDate) setTimeout(function () { askStart(false); }, 60);
    return html;
  }


  window.ILP2 = { plan: plan, askStart: askStart, setStart: setStart, pickStart: pickStart, close: close };
  window.home = newHome2;
})();
