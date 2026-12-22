function $(s) { return document.querySelector(s); }
function $$(s) { return document.querySelectorAll(s); }
const lk = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function toast(t) {
  const d = document.createElement('div');
  d.className = 'toast';
  d.textContent = t;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1800);
}

const IMG = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const DBURL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';

const EX = [
  ['Barbell Bench Press','chest','G','barbell bench press - medium grip'],['Dumbbell Bench Press','chest','GD','dumbbell bench press'],
  ['Incline Dumbbell Press','chest','GD','incline dumbbell press'],['Push-Up','chest','GDBR','pushups'],['Diamond Push-Up','chest','GDBR','close-grip push-up off of a dumbbell'],
  ['Cable Crossover','chest','G','cable crossover'],['Dumbbell Flyes','chest','GD','dumbbell flyes'],
  ['Overhead Press','shoulder','G','barbell shoulder press'],['Dumbbell Shoulder Press','shoulder','GD','dumbbell shoulder press'],
  ['Lateral Raise','shoulder','GD','side lateral raise'],['Face Pull','shoulder','GR','face pull'],['Pike Push-Up','shoulder','BR','pike push-up'],
  ['Triceps Pushdown','tri','G','triceps pushdown'],['Overhead Dumbbell Extension','tri','GD','standing dumbbell triceps extension'],['Bench Dips','tri','GDBR','bench dips'],
  ['Pull-Up','back','GR','pullups'],['Lat Pulldown','back','G','wide-grip lat pulldown'],['Barbell Row','back','G','bent over barbell row'],
  ['One-Arm Dumbbell Row','back','GD','one-arm dumbbell row'],['Seated Cable Row','back','G','seated cable rows'],['Inverted Row','back','BR','inverted row'],['Superman','back','GDBR','superman'],
  ['Barbell Curl','bi','G','barbell curl'],['Dumbbell Curl','bi','GD','dumbbell bicep curl'],['Hammer Curl','bi','GD','hammer curls'],['Chin-Up','bi','GR','chin-up'],
  ['Barbell Squat','quad','G','barbell squat'],['Leg Press','quad','G','leg press'],['Goblet Squat','quad','D','goblet squat'],['Split Squat','quad','GDBR','split squat'],
  ['Bodyweight Squat','quad','BR','bodyweight squat'],['Walking Lunge','quad','GDBR','bodyweight walking lunge'],['Leg Extension','quad','G','leg extensions'],
  ['Romanian Deadlift','post','GD','romanian deadlift'],['Lying Leg Curl','post','G','lying leg curls'],['Glute Bridge','post','GDBR','glute bridge'],['Hip Thrust','post','G','barbell hip thrust'],['SingleLeg Deadlift','post','BR','kettlebell one-legged deadlift'],
  ['Standing Calf Raise','calf','GDBR','standing calf raises'],['Seated Calf Raise','calf','G','seated calf raise'],
  ['Plank','core','GDBR','plank'],['Crunch','core','GDBR','crunches'],['Hanging Leg Raise','core','GR','hanging leg raise'],['Russian Twist','core','GDBR','russian twist']
].map(([n, g, e, q]) => ({ n, g, e, q }));

const ICON = { chest:'🫁', shoulder:'🏋️', tri:'💪', back:'🦅', bi:'💪', quad:'🦵', post:'🍑', calf:'🦶', core:'🎯' };
const GN = { chest:'Chest', shoulder:'Shoulders', tri:'Triceps', back:'Back', bi:'Biceps', quad:'Quads', post:'Glutes/Hams', calf:'Calves', core:'Core' };
const MG = { chest:'chest', shoulders:'shoulder', triceps:'tri', lats:'back', 'middle back':'back', 'lower back':'back', traps:'back', biceps:'bi', quadriceps:'quad', hamstrings:'post', glutes:'post', calves:'calf', abdominals:'core' };

const DAYS = {
  Push:['chest','chest','shoulder','shoulder','tri','tri'],
  Pull:['back','back','back','bi','bi','core'],
  Legs:['quad','post','quad','post','calf','core'],
  Upper:['chest','back','shoulder','back','bi','tri'],
  Lower:['quad','post','quad','post','calf','core'],
  Full:['quad','chest','back','shoulder','post','core']
};
const SPLITS = {
  2:['Full','Full'],
  3:['Full','Full','Full'],
  4:['Upper','Lower','Upper','Lower'],
  5:['Push','Pull','Legs','Upper','Lower'],
  6:['Push','Pull','Legs','Push','Pull','Legs']
};
const GOALS = {
  muscle:{ t:'Build muscle', s:3, r:'8-12' },
  strength:{ t:'Gain strength', s:4, r:'4-6' },
  fat:{ t:'Lose fat', s:3, r:'12-15' },
  general:{ t:'General fitness', s:3, r:'10-12' }
};
const EQ = {
  G:['Full gym','Barbells, machines, cables'],
  D:['Home - dumbbells','Dumbbells (+ bench optional)'],
  B:['Home - bodyweight','No equipment'],
  R:['Home - bands + pull-up bar','Resistance bands & bar']
};

// Safe State Initialization & Self-Healing
let S = null;
try {
  S = JSON.parse(localStorage.getItem('ironlog'));
} catch (e) { S = null; }

if (!S || typeof S !== 'object') {
  S = { profile: null, plan: null, logs: [], active: null };
}
S.logs = Array.isArray(S.logs) ? S.logs : [];

let UI = {
  tab: 'home',
  step: 0,
  selDayOffset: (new Date().getDay() + 6) % 7,
  draft: { goal:'muscle', days:4, mins:60, eq:'G', lvl:'intermediate', unit:'lb', avoid:'' }
};

let DB = null, DBI = {}, DBX = null, FC = {};
const REG = [], REGK = {};
const rg = x => {
  let k = REGK[x.q];
  if (k === undefined) { k = REG.push(x) - 1; REGK[x.q] = k; }
  return k;
};
const dt = k => detail(REG[k].q, REG[k].n, REG[k].g);
const save = () => {
  try { localStorage.setItem('ironlog', JSON.stringify(S)); } catch (e) {}
};

// Async catalog loading with resilience
fetch(DBURL)
  .then(r => r.json())
  .then(j => {
    DB = j;
    j.forEach(x => { DBI[x.name.toLowerCase()] = x; });
    render();
  })
  .catch(() => {});

function find(q) {
  if (!DB) return null;
  q = q.toLowerCase();
  if (DBI[q]) return DBI[q];
  if (q in FC) return FC[q];
  const w = q.split(/\\s+/);
  let best = null;
  for (const x of DB) {
    const n = x.name.toLowerCase();
    if (w.every(t => n.includes(t)) && (!best || n.length < best.name.length)) best = x;
  }
  return FC[q] = best;
}
function img(q, i = 0) {
  const x = find(q);
  return x && x.images && x.images[i] ? IMG + x.images[i] : null;
}
function thumb(e) {
  const u = img(e.q);
  return `<div class="thumb">${u ? `<img loading="lazy" src="${u}" onerror="this.replaceWith('${ICON[e.g]||'🏋️'}')">` : (ICON[e.g]||'🏋️')}</div>`;
}

function eqOK(raw, m, n) {
  raw = raw || '';
  if (m === 'G') return true;
  if (m === 'D') return raw === 'dumbbell' || raw === 'body only' || raw === 'kettlebells';
  if (m === 'B') return raw === 'body only' && !/pull-?up|chin|hanging|inverted|muscle-up|rope|ring/i.test(n);
  return raw === 'bands' || raw === 'body only';
}
const lvOK = (l, v) => v === 'beginner' ? l === 'beginner' : v === 'intermediate' ? l !== 'expert' : true;
function dbEx() {
  if (!DB) return [];
  if (!DBX) DBX = DB.filter(x => x.category === 'strength' && MG[x.primaryMuscles[0]] && x.equipment !== 'foam roll')
    .map(x => ({ n:x.name, g:MG[x.primaryMuscles[0]], q:x.name.toLowerCase(), raw:x.equipment, lv:x.level, mech:x.mechanic }));
  return DBX;
}
function pick(grp, c, p, taken, av) {
  const ok = e => !taken.has(e.n.toLowerCase()) && !av.some(a => e.n.toLowerCase().includes(a));
  const cur = EX.filter(e => e.g === grp && e.e.includes(p.eq) && ok(e));
  const dbp = dbEx().filter(e => e.g === grp && eqOK(e.raw, p.eq, e.n) && lvOK(e.lv, p.lvl) && ok(e));
  let a = (c === 0 && cur.length && (!dbp.length || Math.random() < 0.6)) ? cur : (dbp.length ? dbp : cur);
  if (c === 0 && ['chest','back','quad','post'].includes(grp)) {
    const m = a.filter(e => e.mech !== 'isolation');
    if (m.length) a = m;
  }
  return a.length ? a[Math.floor(Math.random() * a.length)] : null;
}
function genDay(t, p, di, split) {
  const g = GOALS[p.goal], av = (p.avoid||'').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const n = p.mins >= 60 ? 6 : p.mins >= 45 ? 5 : 4;
  const sets = p.lvl === 'beginner' ? Math.min(g.s, 3) : g.s;
  const ex = [], cnt = {}, taken = new Set();
  DAYS[t].slice(0, n).forEach(grp => {
    const c = cnt[grp] || 0; cnt[grp] = c + 1;
    const e = pick(grp, c, p, taken, av);
    if (!e) return;
    taken.add(e.n.toLowerCase());
    const iso = ['bi','tri','calf','core'].includes(grp);
    ex.push({
      n: e.n, g: e.g, q: e.q,
      sets: iso ? 3 : sets,
      reps: grp === 'core' ? '12-20' : (iso && p.goal === 'strength' ? '8-12' : g.r),
      targetWeight: p.unit === 'kg' ? 15 : 25
    });
  });
  const same = split.filter(x => x === t).length, idx = split.slice(0, di).filter(x => x === t).length;
  return { t, name: t === 'Full' ? `Full Body ${'ABC'[di]||''}`.trim() : `${t}${same > 1 ? ' ' + 'AB'[idx] : ''}`, ex };
}
const genPlan = p => {
  const sp = SPLITS[p.days] || SPLITS[4];
  return sp.map((t, i) => genDay(t, p, i, sp));
};

// Self-heal plan if user has profile
if (S.profile && (!Array.isArray(S.plan) || !S.plan.length)) {
  S.plan = genPlan(S.profile);
  save();
}

function render() {
  const a = $('#app');
  if (!a) return;
  if (!S.profile) { a.innerHTML = onboard(); return; }
  const v = { home, workout, library, exercises: exercisesTab, progress, settings }[UI.tab] || home;
  a.innerHTML = v() + tabs();
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));

function tabs() {
  const t = [
    ['home', '🏋️', 'Workout'],
    ['exercises', '🧍', 'Exercises'],
    ['library', '📖', 'Library'],
    ['progress', '📈', 'Progress'],
    ['settings', '⚙️', 'Settings']
  ];
  return `<div class="tabs">${t.map(([k, i, l]) =>
    `<button class="${UI.tab === k ? 'on' : ''}" onclick="go('${k}')">
      <span>${i}</span>${l}${k === 'workout' && S.active ? '<i class="pill"></i>' : ''}
    </button>`).join('')}</div>`;
}
function go(t) { UI.tab = t; render(); window.scrollTo(0, 0); }

// ---------- Onboarding Flow
function onboard() {
  const d = UI.draft, st = UI.step, N = 6;
  const opt = (k, v, t, s = '') => `<button class="opt ${d[k] === v ? 'sel' : ''}" onclick="UI.draft.${k}=${typeof v === 'string' ? `'${v}'` : v};render()">${t}${s ? `<small>${s}</small>` : ''}</button>`;
  const S_ = [
    ["What's your primary goal?", `<div class="opts">${Object.entries(GOALS).map(([k, g]) => opt('goal', k, g.t)).join('')}</div>`],
    ['How many days a week?', `<div class="opts two">${[2,3,4,5,6].map(n => opt('days', n, n + ' days', { 2:'Full body', 3:'Full body', 4:'Upper / Lower', 5:'PPL + U/L', 6:'Push Pull Legs x2' }[n])).join('')}</div>`],
    ['Session duration?', `<div class="opts two">${[[30,'30 min'],[45,'45 min'],[60,'60 min'],[90,'75+ min']].map(([m, t]) => opt('mins', m, t)).join('')}</div>`],
    ['Equipment available?', `<div class="opts">${Object.entries(EQ).map(([k, [t, s]]) => opt('eq', k, t, s)).join('')}</div>`],
    ['Experience level & unit', `<div class="opts">${['beginner','intermediate','advanced'].map(l => opt('lvl', l, l[0].toUpperCase() + l.slice(1))).join('')}</div><div class="opts two" style="margin-top:20px">${opt('unit','lb','Pounds (lb)')}${opt('unit','kg','Kilograms (kg)')}</div>`],
    ['Any exercises to avoid?', `<p class="sub">Optional. Comma separated words, e.g. "squat, dips" for sore joints.</p><input class="s" placeholder="e.g. squat, lunge" value="${esc(d.avoid)}" oninput="UI.draft.avoid=this.value">`]
  ][st];

  return `<div style="padding-top:10px">
    <div class="sub">Step ${st + 1} of ${N}</div>
    <div class="prog"><i style="width:${(st + 1) / N * 100}%"></i></div>
    <h1>${S_[0]}</h1>${S_[1]}
    <button class="btn" onclick="nextStep()">${st === N - 1 ? 'Build my routine' : 'Continue'}</button>
    ${st ? `<button class="btn alt" onclick="UI.step--;render()">Back</button>` : ''}
  </div>`;
}
function nextStep() {
  if (UI.step < 5) { UI.step++; render(); return; }
  S.profile = { ...UI.draft };
  S.plan = genPlan(S.profile);
  S.logs = S.logs || [];
  save();
  UI.tab = 'home';
  render();
}

const BLOCKS = [
  {
    week: 1,
    name: 'Foundations',
    title: 'Week 1 - Foundations',
    color: '#3a86ff',
    mult: 1.00,
    desc: 'The goal of the first week of the block is to start easy, as this allows your body to get familiar with the workout, and will build the baseline for your progression over the next few weeks.'
  },
  {
    week: 2,
    name: 'Load',
    title: 'Week 2 - Load',
    color: '#ffd600',
    mult: 1.05,
    desc: 'Increase weight or add reps to establish progressive overload while keeping technical execution clean.'
  },
  {
    week: 3,
    name: 'Load+',
    title: 'Week 3 - Load+',
    color: '#ffa000',
    mult: 1.10,
    desc: 'Drive training intensity upward with challenging working sets to maximize mechanical tension.'
  },
  {
    week: 4,
    name: 'Pre-Peak',
    title: 'Week 4 - Pre-Peak',
    color: '#ff6b4a',
    mult: 1.15,
    desc: 'Approach top working loads and test strength thresholds ahead of your final peak testing week.'
  },
  {
    week: 5,
    name: 'Peak',
    title: 'Week 5 - Peak',
    color: '#ff3b5c',
    mult: 1.20,
    desc: 'Hit peak performance, test your progression limits, and set new personal records across primary lifts.'
  }
];

function getCurrentBlock() {
  const total = S.logs.length;
  const dpw = S.profile.days || 4;
  const idx = Math.min(BLOCKS.length - 1, Math.floor(total / dpw));
  return { ...BLOCKS[idx], idx, dayInBlock: total % dpw };
}

function showPlanOverviewModal() {
  const cur = getCurrentBlock();
  const dpw = S.profile.days || 4;
  const total = S.logs.length;
  const planName = S.profile.goal === 'muscle' ? 'Hypertrophy Split' : S.profile.goal === 'strength' ? 'Strength Foundations' : 'Athletic Split';

  const weeksHtml = BLOCKS.map((b, wi) => {
    const isCur = wi === cur.idx;
    const isPast = wi < cur.idx;
    const completedDaysInThisWeek = isPast ? dpw : isCur ? (total % dpw) : 0;

    const daysPills = Array.from({ length: dpw }, (_, di) => {
      const isDone = di < completedDaysInThisWeek;
      const isActiveDay = isCur && di === (total % dpw);
      return `
        <div class="week-day-pill ${isDone ? 'done' : isActiveDay ? 'active' : ''}" onclick="closeModal();UI.selDayOffset=${di};render()">
          ${isDone ? '✓' : `Day ${di + 1}`}
        </div>
      `;
    }).join('');

    return `
      <div class="week-card ${isCur ? 'active' : isPast ? 'done' : ''}">
        <div class="week-marker"></div>
        <div class="week-header">
          <div class="week-accent-bar" style="background:${b.color}"></div>
          <div class="week-title" style="color:${isCur ? b.color : 'var(--tx)'}">${b.title}</div>
        </div>
        ${isCur ? `<div class="week-desc">${b.desc}</div>` : ''}
        <div class="week-days-row">${daysPills}</div>
      </div>
    `;
  }).join('');

  modal(`
    <div style="padding-top:4px">
      <div class="sub" style="text-align:center;text-transform:uppercase;letter-spacing:1px;font-size:12px;font-weight:800">PLAN OVERVIEW</div>
      <div class="plan-ov-title">${planName}</div>

      <div class="plan-timeline">
        ${weeksHtml}
      </div>

      <div class="plan-footer-note">
        Once you complete your last workout on this plan we will generate your next plan based on your preferences, so you continue seeing results.
      </div>
    </div>
  `);
}

// ---------- Home: Calendar Strip & Routine Overview (Video 1)
function home() {
  const p = S.plan || [];
  const dow = (new Date().getDay() + 6) % 7; // Monday = 0
  const mon = new Date();
  mon.setHours(0, 0, 0, 0);
  mon.setDate(mon.getDate() - dow);

  const doneDates = new Set(S.logs.map(l => lk(new Date(l.date))));
  const daysShort = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  const calHtml = daysShort.map((c, i) => {
    const d = new Date(mon);
    d.setDate(mon.getDate() + i);
    const dateKey = lk(d);
    const isDone = doneDates.has(dateKey);
    const isSel = UI.selDayOffset === i;
    const isToday = i === dow;
    const isWorkoutDay = i < (S.profile.days || 4);

    return `
      <div class="cal-col ${isSel ? 'sel' : ''} ${isToday ? 'today' : ''} ${isDone ? 'done' : ''} ${isWorkoutDay ? 'has-wo' : ''}" onclick="UI.selDayOffset=${i};render()">
        <span class="cal-day">${c}</span>
        <div class="cal-num">${d.getDate()}</div>
        ${isDone ? '<span class="cal-check">✓</span>' : '<span class="cal-dot"></span>'}
      </div>
    `;
  }).join('');

  // Target date & check if completed
  const selDate = new Date(mon);
  selDate.setDate(mon.getDate() + UI.selDayOffset);
  const selDateKey = lk(selDate);
  const selLog = S.logs.slice().reverse().find(l => lk(new Date(l.date)) === selDateKey);

  const isRest = UI.selDayOffset >= (S.profile.days || 4);
  const planIdx = Math.min(UI.selDayOffset, p.length - 1);
  const cur = p[planIdx] || { name: 'Full Body', ex: [] };
  const estCals = Math.round((S.profile.mins || 50) * 5.2);

  return `
    <!-- Top Header -->
    <div class="top-nav">
      <div class="plan-select" onclick="editPlan()">
        <span>My Plan</span> <span>▾</span>
      </div>
      <div class="top-actions">
        <button class="icon-btn" onclick="showPlanOverviewModal()" title="Plan Overview">📅</button>
        <button class="icon-btn" onclick="editPlan()" title="Regenerate Plan">✏️</button>
      </div>
    </div>

    <!-- 7-Day Calendar Strip -->
    <div class="cal-strip">${calHtml}</div>

    ${selLog ? `
      <!-- Completed Workout: Direct Inline Highlights (Photo Match) -->
      <div class="summary-modal" style="padding:4px 0 20px">
        <div class="phase-label">WEEK 1/5 · FOUNDATIONS</div>
        <h1 style="margin:6px 0 4px">Workout Highlights 🏆</h1>
        <div class="sub" style="margin-bottom:14px">${selLog.name} · ${new Date(selLog.date).toLocaleDateString(undefined, { weekday:'long', month:'short', day:'numeric' })}</div>

        <div class="metric-pills" style="margin-bottom:18px">
          <span class="pill-badge">⚡ ${selLog.ex.length} Exercises</span>
          <span class="pill-badge">⏱ ${selLog.dur || 45} Min</span>
          <span class="pill-badge">🔥 ${Math.round((selLog.dur || 45) * 5.5)} Cal</span>
          <span class="pill-badge">🏋️ ${Math.round(vol(selLog)).toLocaleString()} ${S.profile.unit}</span>
        </div>

        ${selLog.prs && selLog.prs.length ? `
          <div class="card" style="background:rgba(255,214,0,0.1);border-color:var(--yellow);margin:12px 0;text-align:left">
            <b style="color:var(--yellow);font-size:14px">🏆 Personal Records Smashed!</b>
            <div class="sub" style="margin-top:4px;color:var(--tx)">${selLog.prs.join(' • ')}</div>
          </div>
        ` : ''}

        <div class="card" style="text-align:left;padding:18px">
          <h3 style="font-size:16px;font-weight:800;margin-bottom:12px">Exercise Breakdown</h3>
          ${selLog.ex.map(e => `
            <div class="summary-ex-row" style="padding:12px 0">
              <div>
                <b style="font-size:14px">${e.n}</b>
                <div class="sub" style="margin-top:3px">${e.sets.map(s => `${s.w}${S.profile.unit} × ${s.r}`).join(' | ')}</div>
              </div>
              <span style="font-size:18px">${ICON[e.g] || '🏋️'}</span>
            </div>
          `).join('')}
        </div>

        <button class="btn alt" style="margin-top:16px" onclick="startWorkout(${planIdx})">
          Redo This Workout
        </button>
      </div>
    ` : isRest ? `
      <!-- Rest Day Screen (Video 1) -->
      <div class="card rest-hero">
        <div class="rest-icon">🧘‍♂️</div>
        <h1>Rest Day</h1>
        <p class="sub" style="line-height:1.6;margin-top:12px">
          We recommend you spend 5–10 minutes stretching today to aid recovery and improve flexibility.
        </p>
      </div>
    ` : `
      <!-- Routine Hero Header for Upcoming / In-Progress Workout -->
      <div class="phase-label">${getCurrentBlock().title.toUpperCase()}</div>
      <div class="routine-hero">
        <h1>${cur.name}</h1>
        <div class="metric-pills">
          <span class="pill-badge">⚡ ${cur.ex.length} Exercises</span>
          <span class="pill-badge">⏱ ${S.profile.mins} Min</span>
          <span class="pill-badge">🔥 ${estCals} Cal</span>
        </div>
      </div>

      <!-- Exercise Cards in Routine -->
      ${cur.ex.map((e, idx) => {
        const u = img(e.q);
        return `
          <div class="ex-preview-card">
            <div class="ex-preview-overlay">
              <span class="ex-badge">${ICON[e.g] || '🏋️'} ${e.n}</span>
              <button class="ex-swap-btn" onclick="swapPlanEx(${planIdx}, ${idx})">⇆</button>
            </div>
            ${u ? `<img class="ex-preview-img" src="${u}" alt="${e.n}">` : `<div style="height:140px;background:#11141c;display:grid;place-items:center;font-size:36px">${ICON[e.g] || '🏋️'}</div>`}
            <div class="ex-preview-foot">
              <span class="ex-presc">${e.sets} sets × ${e.reps} reps × ${Math.round(((e.targetWeight || 25) * getCurrentBlock().mult) / 2.5) * 2.5} ${S.profile.unit}</span>
              <button class="btn sm alt" onclick="dt(${rg(e)})">Guide</button>
            </div>
          </div>
        `;
      }).join('')}

      <!-- Sticky Start Workout Button -->
      <div class="sticky-cta">
        <button class="btn" onclick="startWorkout(${planIdx})">
          ${S.active && S.active.day === planIdx ? 'RESUME WORKOUT' : 'START WORKOUT'}
        </button>
      </div>
    `}
  `;
}

function swapPlanEx(dayI, exI) {
  SW = { i: exI, q: '', dayI };
  modal(`
    <h1>Swap Routine Exercise</h1>
    <input class="s" placeholder="Search replacement" oninput="SW.q=this.value;$('#swl').innerHTML=swapPlanItems()">
    <div id="swl" style="margin-top:12px">${swapPlanItems()}</div>
    <button class="btn alt" onclick="closeModal()">Cancel</button>
  `);
}
function swapPlanItems() {
  const e = S.plan[SW.dayI].ex[SW.i];
  const q = SW.q.toLowerCase();
  const seen = new Set();
  const l = [...EX.filter(x => x.g === e.g), ...dbEx().filter(x => x.g === e.g)]
    .filter(x => {
      const k = x.n.toLowerCase();
      if (seen.has(k) || !k.includes(q)) return false;
      seen.add(k);
      return true;
    }).slice(0, 30);
  return l.map(x => `
    <div class="card row" onclick="doSwapPlan(${rg(x)})">
      ${thumb(x)}
      <div><h3>${x.n}</h3><div class="sub">${GN[x.g]}</div></div>
    </div>
  `).join('') || '<p class="sub">No matches.</p>';
}
function doSwapPlan(k) {
  const x = REG[k];
  const e = S.plan[SW.dayI].ex[SW.i];
  S.plan[SW.dayI].ex[SW.i] = { ...e, n: x.n, g: x.g, q: x.q };
  save();
  closeModal(true);
  render();
}

// ---------- Exercises Tab: 3D Anatomy & Filter Hotspots (Video 1)
let ANAT_VIEW = 'front';
function exercisesTab() {
  return `
    <div class="top-nav">
      <h1>Exercises</h1>
      <div class="top-actions">
        <button class="icon-btn" onclick="toast('Favorited')">⭐</button>
        <button class="icon-btn" onclick="toast('Premium filters')">👑</button>
      </div>
    </div>

    <!-- Filter Dropdowns -->
    <div class="row" style="gap:8px;margin-bottom:12px">
      <select onchange="LG=this.value;go('library')" style="flex:1">
        <option value="">Muscles (All)</option>
        ${Object.keys(GN).map(g => `<option value="${g}">${GN[g]}</option>`).join('')}
      </select>
      <select onchange="toast('Filtered by duration')" style="flex:1">
        <option>45–60 Min</option>
        <option>30–45 Min</option>
        <option>60+ Min</option>
      </select>
    </div>

    <input class="s" placeholder="Search exercises, techniques" oninput="LQ=this.value;go('library')">

    <!-- Anatomical Hotspot Model Stage -->
    ${anatomicalView(ANAT_VIEW, 'pickG')}

    <!-- 180° Flip Switch -->
    <button class="btn alt" style="border-radius:9999px;margin-top:10px" onclick="ANAT_VIEW = (ANAT_VIEW==='front'?'back':'front');render()">
      ⇄ Swipe 180° (${ANAT_VIEW === 'front' ? 'View Back' : 'View Front'})
    </button>
  `;
}

// ---------- Library Tab: Curated Split Programs (Video 1)
function library() {
  const q = LQ.trim();
  if (LG || q) {
    // Show filtered list
    return `
      <div class="top-nav">
        <button class="back" onclick="LG=null;LQ='';render()">‹ All Categories</button>
        <h3>${LG ? GN[LG] : 'Search: ' + esc(q)}</h3>
      </div>
      <input class="s" placeholder="Search all exercises" value="${esc(LQ)}" oninput="libSearch(this.value)">
      <div id="ll" style="margin-top:12px">${libItems()}</div>
    `;
  }

  const CURATED = [
    { title: 'Push / Pull / Legs Split', tag: 'Get In Shape · 5 Days', img: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80' },
    { title: 'Bro Split - Hypertrophy', tag: 'Get In Shape · 5 Days', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80' },
    { title: 'Full Body Foundations', tag: 'Beginner / Intermediate · 3 Days', img: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80' }
  ];

  return `
    <div class="top-nav">
      <h1>Library</h1>
      <button class="icon-btn" onclick="toast('Gifts & Perks')">🎁</button>
    </div>

    <div class="sub" style="margin-bottom:12px">Curated Training Programs</div>
    ${CURATED.map((c, i) => `
      <div class="prog-banner" onclick="applyCurated(${i})">
        <img src="${c.img}" alt="${c.title}">
        <div class="prog-banner-content">
          <div class="prog-tag">${c.tag}</div>
          <h2>${c.title}</h2>
        </div>
      </div>
    `).join('')}

    <h2>Browse by Target Muscle</h2>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">
      ${Object.keys(GN).map(g => `
        <button class="btn alt sm" style="width:100%;padding:14px;border-radius:14px;text-align:left" onclick="pickG('${g}')">
          ${ICON[g] || '🎯'} ${GN[g]}
        </button>
      `).join('')}
    </div>
  `;
}

function applyCurated(idx) {
  if (confirm('Adopt this routine into your plan?')) {
    S.profile.days = idx === 2 ? 3 : 5;
    S.plan = genPlan(S.profile);
    save();
    toast('Routine adopted ✓');
    go('home');
  }
}

// ---------- Active Workout View (Video 2 + Polish)
let curExIdx = 0;
function mkEx(e) {
  const block = getCurrentBlock();
  const baseProgW = Math.round(((e.targetWeight || (S.profile.unit === 'kg' ? 15 : 25)) * block.mult) / 2.5) * 2.5;
  const l = last(e.n), top = parseInt(String(e.reps).split('-').pop()) || 10, inc = S.profile.unit === 'kg' ? 2.5 : 5;
  const up = !!(l && l.every(s => s.r >= top && s.w > 0)), nw = up ? +(Math.max(...l.map(s => s.w)) + inc).toFixed(1) : 0;
  return {
    ...e, up: up ? nw : 0,
    sets: Array.from({ length: e.sets }, (_, i) => ({
      w: up ? nw : (l && l[i] ? l[i].w : (l ? l[l.length - 1].w : baseProgW)),
      r: up ? '' : (l && l[i] ? l[i].r : (parseInt(e.reps) || 10)),
      done: false
    }))
  };
}

function startWorkout(di) {
  if (S.active && S.active.day !== di && !confirm('Start a different day? Your current workout progress will be replaced.')) return;
  if (!S.active || S.active.day !== di) {
    curExIdx = 0;
    S.active = { day: di, start: Date.now(), ex: S.plan[di].ex.map(mkEx) };
    save();
  }
  closeModal(true);
  go('workout');
  wake(true);
}

function workout() {
  const a = S.active;
  if (!a) return `
    <h1>Workout</h1>
    <div class="card">
      <p class="sub">No active workout session. Select a day to begin.</p>
      ${(S.plan || []).map((d, i) => `<button class="btn alt" onclick="startWorkout(${i})">Day ${i + 1} · ${d.name}</button>`).join('')}
    </div>`;

  const totalReps = a.ex.reduce((s, e) => s + e.sets.reduce((r, set) => r + (set.done ? (+set.r || 0) : 0), 0), 0);
  const totalVol = a.ex.reduce((s, e) => s + e.sets.reduce((v, set) => v + (set.done ? ((+set.w || 0) * (+set.r || 0)) : 0), 0), 0);

  if (curExIdx >= a.ex.length) curExIdx = a.ex.length - 1;
  if (curExIdx < 0) curExIdx = 0;
  const e = a.ex[curExIdx], nextE = a.ex[curExIdx + 1], exImg = img(e.q) || '';

  return `
    <div class="wk-hud">
      <button class="wk-hud-exit" onclick="confirmExit()">Exit</button>
      <div class="wk-hud-stats">
        <div class="wk-hud-stat"><b id="el">0:00</b><span>Time</span></div>
        <div class="wk-hud-stat"><b>${totalVol.toLocaleString()} ${S.profile.unit}</b><span>Volume</span></div>
        <div class="wk-hud-stat"><b>${totalReps}</b><span>Reps</span></div>
      </div>
      <div class="wk-hud-badge">Exercise ${curExIdx + 1}/${a.ex.length}</div>
    </div>

    <div class="ex-hero">
      <div class="ex-hero-header">
        <div class="ex-hero-title"><span>${ICON[e.g] || '🏋️'}</span><span>${e.n}</span></div>
        <button class="ex-hero-edit" onclick="swap(${curExIdx})">Edit</button>
      </div>
      <div class="ex-hero-media" onclick="dt(${rg(e)})">
        ${exImg ? `<img src="${exImg}" alt="${esc(e.n)}">` : `<div style="font-size:48px">${ICON[e.g] || '🏋️'}</div>`}
      </div>
      <div class="ex-hero-dots">
        <span class="ex-hero-dot active"></span>
        <span class="ex-hero-dot"></span>
      </div>
    </div>

    <div class="sets-container">
      ${e.sets.map((s, j) => {
        const isDone = s.done, isNextUp = !isDone && e.sets.slice(0, j).every(prev => prev.done);
        const cardClass = isDone ? 'set-card done' : isNextUp ? 'set-card' : 'set-card upcoming';
        return `
          <div class="${cardClass}">
            <div class="set-info" onclick="editSetPrompt(${curExIdx}, ${j})">
              <div class="set-tag">${isDone ? 'Logged' : 'Suggested'}</div>
              <div class="set-vals">
                <div class="set-val"><b>${s.w !== '' ? s.w : 0}</b><span>${S.profile.unit}</span></div>
                <div class="set-val"><b>${s.r || e.reps}</b><span>reps</span></div>
              </div>
              <div class="set-note">${e.up ? `↑ Progressive overload target: try ${e.up}${S.profile.unit}` : 'Plates only, without machine weight'}</div>
            </div>
            <button class="set-action" onclick="toggleSet(${curExIdx}, ${j})">
              ${isDone ? '✓ Redo' : isNextUp ? 'Did It' : '▶'}
            </button>
          </div>
        `;
      }).join('')}
    </div>

    <button class="wk-foot-btn" onclick="logAllSets(${curExIdx})">Log All Sets</button>
    <button class="wk-foot-btn" onclick="dt(${rg(e)})">Exercise Instructions & Guide</button>

    ${nextE ? `
      <div class="next-card" onclick="curExIdx++; render();">
        <div class="next-card-label">Next Exercise</div>
        <div class="card row" style="margin:0">
          ${thumb(nextE)}
          <div>
            <h3>${nextE.n}</h3>
            <div class="sub">${nextE.sets.length} sets × ${nextE.reps} reps</div>
          </div>
        </div>
      </div>
    ` : ''}

    <div style="margin-top:24px;display:flex;gap:10px">
      ${curExIdx > 0 ? `<button class="btn alt" style="flex:1" onclick="curExIdx--;render()">‹ Previous</button>` : ''}
      <button class="btn" style="flex:2;background:var(--yellow);color:#0c0d12" onclick="finish()">Finish Workout 🎉</button>
    </div>

    <div id="rest-mount"></div>
  `;
}

function toggleSet(exI, setI) {
  const s = S.active.ex[exI].sets[setI];
  s.done = !s.done;
  if (s.done && !s.r) s.r = parseInt(S.active.ex[exI].reps) || 10;
  save();
  render();
  if (s.done) showRestTimer(S.profile.rest || 90);
}

let restInterval = null;
function showRestTimer(seconds) {
  clearInterval(restInterval);
  let timeLeft = seconds;
  const mount = $('#rest-mount');
  if (!mount) return;

  const fmtTime = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // Mount overlay ONCE: eliminates screen flashing and keeps DOM intact
  mount.innerHTML = `
    <div class="rest-overlay" onclick="dismissRest()">
      <div class="rest-dial" onclick="dismissRest()" title="Tap to skip">
        <div class="rest-skip-hint">TAP TO SKIP</div>
        <div class="sub" style="margin:2px 0">Rest: ${fmtTime(seconds)}</div>
        <div class="rest-time" id="rest-num">${fmtTime(timeLeft)}</div>
        <div class="rest-adjust" onclick="event.stopPropagation()">
          <button onclick="adjustRest(-15)">-15</button>
          <button onclick="adjustRest(15)">+15</button>
        </div>
      </div>
    </div>
  `;

  window.adjustRest = delta => {
    timeLeft = Math.max(5, timeLeft + delta);
    const numEl = $('#rest-num');
    if (numEl) numEl.textContent = fmtTime(timeLeft);
  };

  window.dismissRest = () => {
    clearInterval(restInterval);
    if (mount) mount.innerHTML = '';
  };

  restInterval = setInterval(() => {
    timeLeft--;
    if (timeLeft <= 0) {
      dismissRest();
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    } else {
      const numEl = $('#rest-num');
      if (numEl) numEl.textContent = fmtTime(timeLeft);
    }
  }, 1000);
}

function editSetPrompt(exI, setI) {
  const s = S.active.ex[exI].sets[setI];
  modal(`
    <h1>Edit Set ${setI + 1}</h1>
    <div style="display:flex;gap:12px;margin:20px 0">
      <div style="flex:1">
        <label class="sub">Weight (${S.profile.unit})</label>
        <input class="s" type="number" id="edit-w" value="${s.w}">
      </div>
      <div style="flex:1">
        <label class="sub">Reps</label>
        <input class="s" type="number" id="edit-r" value="${s.r || 10}">
      </div>
    </div>
    <button class="btn" style="background:var(--yellow);color:#000" onclick="
      S.active.ex[${exI}].sets[${setI}].w = +$('#edit-w').value;
      S.active.ex[${exI}].sets[${setI}].r = +$('#edit-r').value;
      save(); closeModal(); render();
    ">Save Set</button>
  `);
}

function logAllSets(exI) {
  S.active.ex[exI].sets.forEach(s => {
    s.done = true;
    if (!s.r) s.r = parseInt(S.active.ex[exI].reps) || 10;
  });
  save();
  render();
  showRestTimer(S.profile.rest || 90);
}

// ---------- Option 3: Workout Completion & Highlights Summary Screen (Video 1)
function finish() {
  const a = S.active;
  if (!a) { go('home'); return; }

  // Collect completed sets or confirm logging
  let ex = a.ex.map(e => ({
    n: e.n, g: e.g,
    sets: e.sets.filter(s => s.done && +s.r > 0).map(s => ({ w: +s.w || 0, r: +s.r }))
  })).filter(e => e.sets.length);

  if (!ex.length) {
    if (!confirm('Finish and log all planned sets for this workout?')) return;
    ex = a.ex.map(e => ({
      n: e.n, g: e.g,
      sets: e.sets.map(s => ({ w: +s.w || (e.targetWeight || 25), r: +(s.r || parseInt(e.reps) || 10) }))
    }));
  }

  const prs = [];
  ex.forEach(e => {
    const prev = Math.max(0, ...S.logs.flatMap(l => l.ex.filter(x => x.n === e.n).flatMap(x => x.sets.map(s => s.w))));
    const m = Math.max(...e.sets.map(s => s.w));
    if (m > prev && prev > 0) prs.push(`${e.n} ${m} ${S.profile.unit}`);
  });

  const dur = Math.max(1, Math.round((Date.now() - a.start) / 60000));
  const newLog = {
    date: new Date().toISOString(),
    day: a.day,
    name: S.plan[a.day] ? S.plan[a.day].name : 'Workout',
    dur,
    ex,
    prs
  };

  S.logs.push(newLog);
  S.active = null;
  save();
  wake(false);

  // Navigate to home and open full highlights
  go('home');
  showLogHighlights(newLog);
}

function showLogHighlights(logOrKey) {
  let l = null;
  if (typeof logOrKey === 'object' && logOrKey) {
    l = logOrKey;
  } else if (typeof logOrKey === 'string') {
    l = S.logs.slice().reverse().find(x => lk(new Date(x.date)) === logOrKey) || S.logs[S.logs.length - 1];
  } else {
    l = S.logs[S.logs.length - 1];
  }

  if (!l) {
    toast('No completed workout found.');
    return;
  }

  const dur = l.dur || 45;
  const cals = Math.round(dur * 5.5);
  const totalV = Math.round(vol(l));
  const prs = l.prs || [];

  modal(`
    <div class="summary-modal">
      <div class="phase-label">WEEK 1/5 · FOUNDATIONS</div>
      <h1 style="margin:4px 0 6px">Workout Highlights 🏆</h1>
      <div class="sub" style="margin-bottom:14px">${l.name} · ${new Date(l.date).toLocaleDateString(undefined, { weekday:'long', month:'short', day:'numeric' })}</div>

      <div class="metric-pills" style="margin-bottom:18px">
        <span class="pill-badge">⚡ ${l.ex.length} Exercises</span>
        <span class="pill-badge">⏱ ${dur} Min</span>
        <span class="pill-badge">🔥 ${cals} Cal</span>
        <span class="pill-badge">🏋️ ${totalV.toLocaleString()} ${S.profile.unit}</span>
      </div>

      ${prs.length ? `
        <div class="card" style="background:rgba(255,214,0,0.1);border-color:var(--yellow);margin:12px 0;text-align:left">
          <b style="color:var(--yellow);font-size:14px">🏆 Personal Records Smashed!</b>
          <div class="sub" style="margin-top:4px;color:var(--tx)">${prs.join(' • ')}</div>
        </div>
      ` : ''}

      <div class="card" style="text-align:left;margin-top:12px">
        <h3 style="margin-bottom:8px">Exercise Breakdown</h3>
        ${l.ex.map(e => `
          <div class="summary-ex-row">
            <div>
              <b>${e.n}</b>
              <div class="sub">${e.sets.map(s => `${s.w}${S.profile.unit} × ${s.r}`).join(' | ')}</div>
            </div>
            <span>${ICON[e.g] || '🏋️'}</span>
          </div>
        `).join('')}
      </div>

      <button class="btn" style="background:var(--yellow);color:#0c0d12;margin-top:16px" onclick="closeModal(true);go('home')">
        DONE
      </button>
      <button class="btn alt sm" style="margin-top:10px" onclick="closeModal(true);startWorkout(${l.day || 0})">
        Redo This Workout
      </button>
    </div>
  `);
}

function confirmExit() {
  if (confirm('Pause and return home? Your current session remains saved.')) go('home');
}
const vol = l => l.ex.reduce((s, e) => s + e.sets.reduce((a, b) => a + b.w * b.r, 0), 0);
function last(name) {
  for (let i = S.logs.length - 1; i >= 0; i--) {
    const e = S.logs[i].ex.find(x => x.n === name);
    if (e && e.sets.length) return e.sets;
  }
  return null;
}
const fmt = (w, r) => `${w}${S.profile.unit}×${r}`;

// Helper routines for exercises library search
let LQ = '', LG = null, LN = 40;
function libAll() {
  const seen = new Set(), out = [];
  [...EX, ...dbEx()].forEach(e => {
    const k = e.n.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k); out.push(e);
  });
  return out;
}
function libFilter() {
  const q = LQ.trim().toLowerCase();
  return libAll().filter(e => (!LG || e.g === LG) && e.n.toLowerCase().includes(q));
}
function pickG(g) { LG = g; LN = 40; LQ = ''; go('library'); }
function libSearch(v) { LQ = v; const el = $('#ll'); if (el) el.innerHTML = libItems(); }
function libItems() {
  const l = libFilter();
  return l.slice(0, LN).map(e => `
    <div class="card row" onclick="dt(${rg(e)})">
      ${thumb(e)}
      <div><h3>${e.n}</h3><div class="sub">${GN[e.g]}</div></div>
    </div>
  `).join('') + (l.length > LN ? `<button class="btn alt" onclick="LN+=40;libSearch(LQ)">Show more</button>` : '') || '<p class="sub">No matches.</p>';
}

function detail(q, n, g) {
  const x = find(q), l = last(n);
  modal(`
    <h1>${n}</h1>
    ${x && x.images && x.images.length ? `
      <div style="width:100%;aspect-ratio:16/9;border-radius:18px;overflow:hidden;background:#000;margin:12px 0">
        <img src="${IMG + x.images[0]}" style="width:100%;height:100%;object-fit:cover">
      </div>
    ` : ''}
    <div class="metric-pills">
      <span class="pill-badge">${GN[g] || 'Strength'}</span>
      <span class="pill-badge">${(x && x.equipment) || S.profile.eq}</span>
    </div>
    ${l ? `<h2>Previous Performance</h2><div class="card sub">Last time: ${l.map(s => fmt(s.w, s.r)).join(', ')}</div>` : ''}
    ${x && x.instructions ? `<h2>Instructions</h2>${x.instructions.map((s, i) => `<p class="sub"><b>${i + 1}.</b> ${s}</p>`).join('')}` : ''}
    <button class="btn alt" onclick="closeModal()">Close</button>
  `);
}

// Modal handling
let lockY = 0, MS = [];
const locked = () => document.body.classList.contains('lk');
function lock() { if (locked()) return; lockY = window.scrollY; document.body.style.top = -lockY + 'px'; document.body.classList.add('lk'); }
function unlock() { if (!locked()) return; document.body.classList.remove('lk'); document.body.style.top = ''; window.scrollTo(0, lockY); }

window.addEventListener('popstate', () => {
  const m = $('#md');
  if (m && m.querySelector('.sheet')) {
    closeModal(true, true);
  }
});

function modal(h) {
  const m = $('#md'), sh = m ? m.querySelector('.sheet') : null;
  const body = `<div class="grab"></div><button class="x" onclick="closeModal()">✕</button>${h}`;
  if (sh) {
    MS.push(sh.innerHTML);
    sh.innerHTML = body;
    sh.scrollTop = 0;
  } else if (m) {
    lock();
    try { history.pushState({ m: 1 }, ''); } catch (e) {}
    m.innerHTML = `<div class="modal" onclick="if(event.target===this)closeModal()"><div class="sheet">${body}</div></div>`;
  }
}

function closeModal(all, fromPop) {
  const m = $('#md'), sh = m ? m.querySelector('.sheet') : null;
  if (!sh) return;
  if (!all && MS.length) {
    sh.innerHTML = MS.pop();
    return;
  }
  MS = [];
  m.innerHTML = '';
  unlock();
  if (!fromPop) {
    if (history.state && history.state.m) {
      try { history.back(); } catch (e) {}
    }
  }
}

// Progress Tab
function progress() {
  const ls = S.logs.slice().reverse();
  const totV = S.logs.reduce((s, l) => s + vol(l), 0);
  const totT = S.logs.reduce((s, l) => s + (l.dur || 0), 0);
  return `
    <h1>Progress</h1>
    <div class="card row">
      <div style="flex:1;text-align:center"><b>${S.logs.length}</b><span class="sub" style="display:block">workouts</span></div>
      <div style="flex:1;text-align:center"><b>${Math.round(totV / 1000)}k</b><span class="sub" style="display:block">${S.profile.unit}</span></div>
      <div style="flex:1;text-align:center"><b>${Math.round(totT / 60)}h</b><span class="sub" style="display:block">time</span></div>
    </div>
    <h2>History</h2>
    ${ls.map((l, i) => `
      <div class="card">
        <div class="row sp">
          <div>
            <h3>${l.name}</h3>
            <div class="sub">${new Date(l.date).toLocaleDateString(undefined, { weekday:'short', month:'short', day:'numeric' })} · ${l.dur} min</div>
          </div>
          <button class="btn sm alt" onclick="delLog(${S.logs.length - 1 - i})">✕</button>
        </div>
        <div style="margin-top:8px">${l.ex.map(e => `<div class="sub" style="margin:2px 0"><b>${e.n}:</b> ${e.sets.map(s => fmt(s.w, s.r)).join(', ')}</div>`).join('')}</div>
      </div>
    `).join('') || '<p class="sub">No workouts logged yet. Start your first session!</p>'}
  `;
}
function delLog(i) {
  if (confirm('Delete workout from history?')) { S.logs.splice(i, 1); save(); render(); }
}

// Settings Tab
function settings() {
  const p = S.profile;
  return `
    <h1>Settings</h1>
    <div class="card">
      <h3>${GOALS[p.goal].t} · ${p.days} days/week</h3>
      <div class="sub" style="margin:4px 0 12px">${EQ[p.eq][0]} · ${p.lvl} · ${p.unit.toUpperCase()}</div>
      <button class="btn alt" onclick="editPlan()">Regenerate Routine Plan</button>
      <button class="btn alt" onclick="resetAll()">Reset All App Data</button>
    </div>
  `;
}
function editPlan() {
  if (confirm('Regenerate your routine?')) {
    S.plan = genPlan(S.profile);
    save();
    toast('Plan regenerated ✓');
    go('home');
  }
}
function resetAll() {
  if (confirm('Reset everything back to setup?')) {
    localStorage.removeItem('ironlog');
    S = { profile: null, plan: null, logs: [], active: null };
    UI.step = 0;
    render();
  }
}

// WakeLock & Session Timer
let WLk = null;
async function wake(on) {
  try {
    if (on && 'wakeLock' in navigator && !WLk) {
      WLk = await navigator.wakeLock.request('screen');
      WLk.addEventListener('release', () => { WLk = null; });
    } else if (!on && WLk) {
      await WLk.release(); WLk = null;
    }
  } catch (e) {}
}
setInterval(() => {
  const el = $('#el');
  if (el && S.active) {
    const s = Math.floor((Date.now() - S.active.start) / 1000);
    el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
}, 1000);

// Global Error Boundary - prevents any white screen
window.addEventListener('error', e => {
  console.error("IronLog Runtime Catch:", e);
});

render();
