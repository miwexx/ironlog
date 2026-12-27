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
    var curIdx = Math.min(BLOCKS.length - 1, Math.floor(t / d));
    var planName = S.profile.goal === 'muscle' ? 'Hypertrophy Split' : S.profile.goal === 'strength' ? 'Strength Foundations' : 'Athletic Split';
    var weeks = BLOCKS.map(function (b, wi) {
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
      '<h1>' + planName + '</h1>' + weeks);
  }

  function day(wi, di) {
    var d = dpw(), t = total(), k = wi * d + di, b = BLOCKS[wi];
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

  window.ILP = { cal: cal, day: day, close: close };
  window.showPlanOverviewModal = function () { cal(); };
})();
