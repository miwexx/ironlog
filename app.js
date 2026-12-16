const $=s=>document.querySelector(s);
const lk=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
const IMG='https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const DBURL='https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
// e: G=full gym, D=dumbbells, B=bodyweight, R=bands/pull-up bar
const EX=[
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
['Romanian Deadlift','post','GD','romanian deadlift'],['Lying Leg Curl','post','G','lying leg curls'],['Glute Bridge','post','GDBR','glute bridge'],['Hip Thrust','post','G','barbell hip thrust'],['Single-Leg Deadlift','post','BR','kettlebell one-legged deadlift'],
['Standing Calf Raise','calf','GDBR','standing calf raises'],['Seated Calf Raise','calf','G','seated calf raise'],
['Plank','core','GDBR','plank'],['Crunch','core','GDBR','crunches'],['Hanging Leg Raise','core','GR','hanging leg raise'],['Russian Twist','core','GDBR','russian twist']
].map(([n,g,e,q])=>({n,g,e,q}));
const ICON={chest:'🫁',shoulder:'🏋️',tri:'💪',back:'🦅',bi:'💪',quad:'🦵',post:'🍑',calf:'🦶',core:'🎯'};
const GN={chest:'Chest',shoulder:'Shoulders',tri:'Triceps',back:'Back',bi:'Biceps',quad:'Quads',post:'Glutes/Hams',calf:'Calves',core:'Core'};
const MG={chest:'chest',shoulders:'shoulder',triceps:'tri',lats:'back','middle back':'back','lower back':'back',traps:'back',biceps:'bi',quadriceps:'quad',hamstrings:'post',glutes:'post',calves:'calf',abdominals:'core'};
const DAYS={
 Push:['chest','chest','shoulder','shoulder','tri','tri'],Pull:['back','back','back','bi','bi','core'],Legs:['quad','post','quad','post','calf','core'],
 Upper:['chest','back','shoulder','back','bi','tri'],Lower:['quad','post','quad','post','calf','core'],Full:['quad','chest','back','shoulder','post','core']};
const SPLITS={2:['Full','Full'],3:['Full','Full','Full'],4:['Upper','Lower','Upper','Lower'],5:['Push','Pull','Legs','Upper','Lower'],6:['Push','Pull','Legs','Push','Pull','Legs']};
const GOALS={muscle:{t:'Build muscle',s:3,r:'8-12'},strength:{t:'Gain strength',s:4,r:'4-6'},fat:{t:'Lose fat',s:3,r:'12-15'},general:{t:'General fitness',s:3,r:'10-12'}};
const EQ={G:['Full gym','Barbells, machines, cables'],D:['Home - dumbbells','Dumbbells (+ bench optional)'],B:['Home - bodyweight','No equipment'],R:['Home - bands + pull-up bar','Resistance bands & bar']};
let S=JSON.parse(localStorage.getItem('ironlog')||'null')||{profile:null,plan:null,logs:[],active:null};
let UI={tab:'home',step:0,draft:{goal:'muscle',days:4,mins:60,eq:'G',lvl:'intermediate',unit:'kg',avoid:''}};
let DB=null,DBI={},DBX=null,FC={};
const REG=[],REGK={};const rg=x=>{let k=REGK[x.q];if(k===undefined){k=REG.push(x)-1;REGK[x.q]=k}return k};
const dt=k=>detail(REG[k].q,REG[k].n,REG[k].g);
const save=()=>localStorage.setItem('ironlog',JSON.stringify(S));
fetch(DBURL).then(r=>r.json()).then(j=>{DB=j;j.forEach(x=>DBI[x.name.toLowerCase()]=x);render()}).catch(()=>{});
function find(q){if(!DB)return null;q=q.toLowerCase();if(DBI[q])return DBI[q];if(q in FC)return FC[q];
 const w=q.split(/\s+/);let best=null;for(const x of DB){const n=x.name.toLowerCase();if(w.every(t=>n.includes(t))&&(!best||n.length<best.name.length))best=x}return FC[q]=best}
function img(q,i=0){const x=find(q);return x&&x.images[i]?IMG+x.images[i]:null}
function thumb(e){const u=img(e.q);return `<div class="thumb">${u?`<img loading="lazy" src="${u}" onerror="this.replaceWith('${ICON[e.g]}')">`:ICON[e.g]}</div>`}

// ---------- exercise pool (curated + full database)
function eqOK(raw,m,n){raw=raw||'';if(m==='G')return true;
 if(m==='D')return raw==='dumbbell'||raw==='body only'||raw==='kettlebells';
 if(m==='B')return raw==='body only'&&!/pull-?up|chin|hanging|inverted|muscle-up|rope|ring/i.test(n);
 return raw==='bands'||raw==='body only'}
const lvOK=(l,v)=>v==='beginner'?l==='beginner':v==='intermediate'?l!=='expert':true;
function dbEx(){if(!DB)return[];if(!DBX)DBX=DB.filter(x=>x.category==='strength'&&MG[x.primaryMuscles[0]]&&x.equipment!=='foam roll').map(x=>({n:x.name,g:MG[x.primaryMuscles[0]],q:x.name.toLowerCase(),raw:x.equipment,lv:x.level,mech:x.mechanic}));return DBX}
function pick(grp,c,p,taken,av){
 const ok=e=>!taken.has(e.n.toLowerCase())&&!av.some(a=>e.n.toLowerCase().includes(a));
 const cur=EX.filter(e=>e.g===grp&&e.e.includes(p.eq)&&ok(e));
 const dbp=dbEx().filter(e=>e.g===grp&&eqOK(e.raw,p.eq,e.n)&&lvOK(e.lv,p.lvl)&&ok(e));
 let a=(c===0&&cur.length&&(!dbp.length||Math.random()<.6))?cur:(dbp.length?dbp:cur);
 if(c===0&&['chest','back','quad','post'].includes(grp)){const m=a.filter(e=>e.mech!=='isolation');if(m.length)a=m}
 return a.length?a[Math.floor(Math.random()*a.length)]:null}
function genDay(t,p,di,split){const g=GOALS[p.goal],av=p.avoid.toLowerCase().split(',').map(s=>s.trim()).filter(Boolean);
 const n=p.mins>=60?6:p.mins>=45?5:4,sets=p.lvl==='beginner'?Math.min(g.s,3):g.s,ex=[],cnt={},taken=new Set();
 DAYS[t].slice(0,n).forEach(grp=>{const c=cnt[grp]||0;cnt[grp]=c+1;const e=pick(grp,c,p,taken,av);if(!e)return;taken.add(e.n.toLowerCase());
  const iso=['bi','tri','calf','core'].includes(grp);
  ex.push({n:e.n,g:e.g,q:e.q,sets:iso?3:sets,reps:grp==='core'?'12-20':iso&&p.goal==='strength'?'8-12':g.r})});
 const same=split.filter(x=>x===t).length,idx=split.slice(0,di).filter(x=>x===t).length;
 return {t,name:t==='Full'?`Full Body ${'ABC'[di]||''}`.trim():`${t}${same>1?' '+'AB'[idx]:''}`,ex}}
const genPlan=p=>{const sp=SPLITS[p.days];return sp.map((t,i)=>genDay(t,p,i,sp))};
function regenDay(i){const sp=SPLITS[S.profile.days];S.plan[i]=genDay(S.plan[i].t||sp[i],S.profile,i,sp);save();render()}
function last(name){for(let i=S.logs.length-1;i>=0;i--){const e=S.logs[i].ex.find(x=>x.n===name);if(e&&e.sets.length)return e.sets}return null}
const fmt=(w,r)=>`${w}${S.profile.unit}×${r}`;

function render(){const a=$('#app'),y=locked()?lockY:scrollY;
 if(!S.profile){a.innerHTML=onboard();return}
 const v={home,workout,library,progress,settings}[UI.tab]();a.innerHTML=v+tabs();if(!locked())scrollTo(0,y);
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function tabs(){const t=[['home','🏠','Home'],['workout','🏋️','Workout'],['library','📖','Exercises'],['progress','📈','Progress'],['settings','⚙️','Plan']];
 return `<div class="tabs">${t.map(([k,i,l])=>`<button class="${UI.tab===k?'on':''}" onclick="go('${k}')"><span>${i}</span>${l}${k==='workout'&&S.active?'<i class="pill"></i>':''}</button>`).join('')}</div>`}
function go(t){UI.tab=t;render();scrollTo(0,0)}

// ---------- onboarding
function onboard(){const d=UI.draft,st=UI.step,N=6;
 const opt=(k,v,t,s='')=>`<button class="opt ${d[k]===v?'sel':''}" onclick="UI.draft.${k}=${typeof v==='string'?`'${v}'`:v};render()">${t}${s?`<small>${s}</small>`:''}</button>`;
 const S_=[
 ['What\'s your goal?',`<div class="opts">${Object.entries(GOALS).map(([k,g])=>opt('goal',k,g.t)).join('')}</div>`],
 ['How many days a week?',`<div class="opts two">${[2,3,4,5,6].map(n=>opt('days',n,n+' days',{2:'Full body',3:'Full body',4:'Upper / Lower',5:'Push Pull Legs + U/L',6:'Push Pull Legs x2'}[n])).join('')}</div>`],
 ['How long per session?',`<div class="opts two">${[[30,'30 min'],[45,'45 min'],[60,'60 min'],[90,'75+ min']].map(([m,t])=>opt('mins',m,t)).join('')}</div>`],
 ['What equipment do you have?',`<div class="opts">${Object.entries(EQ).map(([k,[t,s]])=>opt('eq',k,t,s)).join('')}</div>`],
 ['Experience level?',`<div class="opts">${['beginner','intermediate','advanced'].map(l=>opt('lvl',l,l[0].toUpperCase()+l.slice(1))).join('')}</div><div class="opts two" style="margin-top:20px">${opt('unit','kg','Kilograms')}${opt('unit','lb','Pounds')}</div>`],
 ['Any exercises to avoid?',`<p class="sub">Optional. Comma separated words, e.g. "squat, dips, overhead" for sore knees or shoulders.</p><input class="s" placeholder="e.g. squat, lunge" value="${esc(d.avoid)}" oninput="UI.draft.avoid=this.value">`]][st];
 return `<div style="padding-top:10px"><div class="sub">Step ${st+1} of ${N}</div><div class="prog"><i style="width:${(st+1)/N*100}%"></i></div>
 <h1>${S_[0]}</h1>${S_[1]}<button class="btn" onclick="nextStep()">${st===N-1?'Build my plan':'Continue'}</button>
 ${st?`<button class="btn alt" onclick="UI.step--;render()">Back</button>`:''}</div>`}
function nextStep(){if(UI.step<5){UI.step++;render();return}
 S.profile={...UI.draft};S.plan=genPlan(S.profile);S.logs=S.logs||[];save();UI.tab='home';render()}

// ---------- home
function nextDay(){const n=S.plan.length;const ls=S.logs.filter(l=>!l.quick);const c=ls.length?ls[ls.length-1].day+1:0;return c%n}
function recovery(){const t={};S.logs.forEach(l=>l.ex.forEach(e=>{const g=e.g||(EX.find(x=>x.n===e.n)||{}).g;if(g)t[g]=Math.max(t[g]||0,new Date(l.date).getTime())}));
 return Object.keys(GN).map(g=>[g,t[g]?Math.min(100,Math.round((Date.now()-t[g])/36e5/72*100)):100])}
function goLib(g){LG=g;LN=40;LQ='';go('library')}
function home(){const p=S.plan,nd=nextDay(),a=S.active,cur=a?p[a.day]:p[nd],hr=new Date().getHours(),gr=hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
 const dow=(new Date().getDay()+6)%7,mon=new Date();mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-dow);const dn=new Set(S.logs.map(l=>lk(new Date(l.date))));
 const wk=[...'MTWTFSS'].map((c,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);return `<div class="${dn.has(lk(d))?'d':''} ${i===dow?'t':''}">${c}<b>${d.getDate()}</b></div>`}).join('');
 const tot=a?a.ex.reduce((s,e)=>s+e.sets.length,0):0,dd=a?a.ex.reduce((s,e)=>s+e.sets.filter(x=>x.done).length,0):0;
 const rec=Object.fromEntries(recovery()),col=g=>`hsl(${Math.round((rec[g]||0)*1.5)},70%,48%)`;
 return `<div class="sub">${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div><h1>${gr} 👋</h1>
 <div class="card"><div class="wk">${wk}</div></div>
 <div class="hero"><div class="sub">${a?'IN PROGRESS':'UP NEXT · DAY '+(nd+1)}</div><h1>${cur.name}</h1><div class="sub">${a?`${dd}/${tot} sets done`:`${cur.ex.length} exercises · ~${S.profile.mins} min`}</div>
 <div class="row" style="margin:14px 0 4px">${cur.ex.slice(0,4).map(thumb).join('')}</div>
 <div style="margin-top:8px">${[...new Set(cur.ex.map(e=>GN[e.g]))].map(m=>`<span class="chip" style="background:#0b1a1a33;color:#07080c">${m}</span>`).join('')}</div>
 <button class="btn" style="background:#07080c" onclick="startWorkout(${a?a.day:nd})">${a?'Resume workout':'Start workout'}</button></div>
 <div class="card row"><div class="stat"><b>${weekCount()}/${S.profile.days}</b><span>this week</span></div><div class="stat"><b>${S.logs.filter(l=>!l.quick).length}</b><span>workouts</span></div><div class="stat"><b>${streak()}</b><span>day streak</span></div></div>
 <h2>Muscle recovery</h2><div class="card"><div class="bm sm">${bodyMap('front',col,'goLib')}${bodyMap('back',col,'goLib')}</div><div class="sub" style="text-align:center">Red = just trained · Green = recovered. Tap a muscle to browse exercises.</div></div>
 <h2>Your ${S.profile.days}-day plan</h2>
 ${p.map((d,i)=>`<div class="card" onclick="showDay(${i})"><div class="row sp"><h3>Day ${i+1} · ${d.name}</h3><span><button class="btn sm alt" onclick="event.stopPropagation();regenDay(${i})">🔀</button> <button class="btn sm alt" onclick="event.stopPropagation();startWorkout(${i})">Start</button></span></div>
 <div style="margin-top:10px">${d.ex.map(e=>`<span class="chip">${e.n}</span>`).join('')}</div></div>`).join('')}`}
function showDay(i){const d=S.plan[i];modal(`<h1>${d.name}</h1>${d.ex.map(e=>`<div class="row" style="margin:12px 0" onclick="dt(${rg(e)})">${thumb(e)}<div><h3>${e.n}</h3><div class="sub">${e.sets} sets × ${e.reps}</div></div></div>`).join('')}<button class="btn alt" onclick="closeModal()">Close</button>`)}
function weekCount(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return S.logs.filter(l=>!l.quick&&new Date(l.date)>=d).length}
function streak(){const ds=new Set(S.logs.map(l=>lk(new Date(l.date))));let n=0,d=new Date();if(!ds.has(lk(d)))d.setDate(d.getDate()-1);
 while(ds.has(lk(d))){n++;d.setDate(d.getDate()-1)}return n}

// ---------- workout
function mkEx(e){const l=last(e.n),top=parseInt(String(e.reps).split('-').pop())||10,inc=S.profile.unit==='kg'?2.5:5;
 const up=!!(l&&l.every(s=>s.r>=top&&s.w>0)),nw=up?+(Math.max(...l.map(s=>s.w))+inc).toFixed(1):0;
 return{...e,up:up?nw:0,sets:Array.from({length:e.sets},(_,i)=>({w:up?nw:(l&&l[i]?l[i].w:(l?l[l.length-1].w:'')),r:up?'':(l&&l[i]?l[i].r:''),done:false}))}}
function startWorkout(di){if(S.active&&S.active.day!==di&&!confirm('Start a different day? Your current workout progress will be replaced.'))return;if(!S.active||S.active.day!==di){S.active={day:di,start:Date.now(),ex:S.plan[di].ex.map(mkEx)};save()}
 closeModal(true);go('workout');wake(true)}
function workout(){const a=S.active;if(!a)return `<h1>Workout</h1><div class="card"><p class="sub">No workout in progress. Pick a day to begin.</p>${S.plan.map((d,i)=>`<button class="btn alt" onclick="startWorkout(${i})">Day ${i+1} · ${d.name}</button>`).join('')}</div>`;
 const done=a.ex.reduce((s,e)=>s+e.sets.filter(x=>x.done).length,0),tot=a.ex.reduce((s,e)=>s+e.sets.length,0);
 return `<button class="back" onclick="goBack()">‹ Home</button><h1>${S.plan[a.day].name}</h1><div class="sub">${done}/${tot} sets done · <span id="el"></span></div><div class="prog"><i style="width:${tot?done/tot*100:0}%"></i></div>
 ${a.ex.map((e,i)=>{const l=last(e.n);return `<div class="card"><div class="row" onclick="dt(${rg(e)})">${thumb(e)}<div style="flex:1"><h3>${e.n}</h3><div class="sub">Target ${e.sets} × ${e.reps}</div><div class="sub">${l?'Last: '+l.map(s=>fmt(s.w,s.r)).join(', '):'First time — pick a light weight'}</div>${e.up?`<div class="up">↑ Time to go up: try ${e.up}${S.profile.unit}</div>`:''}</div></div>
 <div class="hd"><span>SET</span><span>${S.profile.unit.toUpperCase()}</span><span>REPS</span><span></span></div>
 ${e.sets.map((s,j)=>`<div class="set"><span class="n">${j+1}</span><input type="number" inputmode="decimal" value="${s.w}" onfocus="this.select()" onchange="upd(${i},${j},'w',this.value)"><input type="number" inputmode="numeric" value="${s.r}" placeholder="${String(e.reps).split('-')[0]}" onfocus="this.select()" onchange="upd(${i},${j},'r',this.value)"><button class="ck ${s.done?'on':''}" onclick="chk(${i},${j})">✓</button></div>`).join('')}
 <div class="row" style="margin-top:10px"><button class="btn sm alt" onclick="addSet(${i})">+ Set</button><button class="btn sm alt" onclick="remSet(${i})">− Set</button><button class="btn sm alt" onclick="swap(${i})">Swap exercise</button></div></div>`}).join('')}
 <button class="btn alt" onclick="addEx()">+ Add exercise</button><button class="btn" onclick="finish()">Finish workout</button><p class="sub" style="text-align:center;margin-top:16px">Your workout is saved automatically. Swipe right from the left edge to go back and resume anytime.</p>`}
function upd(i,j,k,v){S.active.ex[i].sets[j][k]=v;save()}
function chk(i,j){const s=S.active.ex[i].sets[j];if(!s.r){s.r=parseInt(S.active.ex[i].reps)||8}s.done=!s.done;save();render();if(s.done)rest(S.profile.rest||90)}
function addSet(i){const s=S.active.ex[i].sets;const l=s[s.length-1]||{w:'',r:''};s.push({w:l.w,r:l.r,done:false});save();render()}
let SW={i:0,q:''};
function swap(i){SW={i,q:''};modal(`<h1>Swap exercise</h1><input class="s" placeholder="Search" oninput="SW.q=this.value;$('#swl').innerHTML=swapItems()"><div id="swl">${swapItems()}</div><button class="btn alt" onclick="closeModal()">Cancel</button>`)}
function swapItems(){const e=S.active.ex[SW.i],have=new Set(S.active.ex.map(x=>x.n)),seen=new Set(),q=SW.q.toLowerCase();
 const l=[...EX.filter(x=>x.g===e.g&&x.e.includes(S.profile.eq)),...dbEx().filter(x=>x.g===e.g&&eqOK(x.raw,S.profile.eq,x.n))].filter(x=>{const k=x.n.toLowerCase();if(seen.has(k)||have.has(x.n)||!k.includes(q))return false;seen.add(k);return true}).slice(0,40);
 return l.map(x=>`<div class="row" style="margin:12px 0" onclick="doSwap(${rg(x)})">${thumb(x)}<div><h3>${x.n}</h3><div class="sub">${GN[x.g]}</div></div></div>`).join('')||'<p class="sub">No matches.</p>'}
function doSwap(k){const x=REG[k],e=S.active.ex[SW.i];const n=mkEx({n:x.n,g:x.g,q:x.q,sets:e.sets.length,reps:e.reps});S.active.ex[SW.i]=n;save();closeModal(true);render()}
function finish(){const a=S.active,ex=a.ex.map(e=>({n:e.n,g:e.g,sets:e.sets.filter(s=>s.done&&+s.r>0).map(s=>({w:+s.w||0,r:+s.r}))})).filter(e=>e.sets.length);
 if(!ex.length){alert('Complete at least one set first.');return}
 const prs=[];ex.forEach(e=>{const prev=Math.max(0,...S.logs.flatMap(l=>l.ex.filter(x=>x.n===e.n).flatMap(x=>x.sets.map(s=>s.w))));const m=Math.max(...e.sets.map(s=>s.w));if(m>prev&&prev>0)prs.push(e.n+' '+m+S.profile.unit)});
 S.logs.push({date:new Date().toISOString(),day:a.day,name:S.plan[a.day].name,dur:Math.round((Date.now()-a.start)/60000),ex});S.active=null;save();stopRest();wake(false);
 modal(`<h1>Workout complete 🎉</h1><p class="sub">${ex.length} exercises · ${Math.round(vol(S.logs[S.logs.length-1]))} ${S.profile.unit} total volume</p>${prs.length?`<h2>New PRs 🏆</h2>${prs.map(p=>`<div class="card">${p}</div>`).join('')}`:''}<button class="btn" onclick="closeModal(true);go('home')">Done</button>`)}
const vol=l=>l.ex.reduce((s,e)=>s+e.sets.reduce((a,b)=>a+b.w*b.r,0),0);
let rt=null;function rest(sec){stopRest();let t=sec;const draw=()=>$('#tm').innerHTML=`<div class="timer"><span>Rest ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}</span><span><button onclick="t_add()">+15s</button> <button onclick="stopRest()">Skip</button></span></div>`;
 window.t_add=()=>{t+=15;draw()};draw();rt=setInterval(()=>{t--;if(t<=0){stopRest();navigator.vibrate&&navigator.vibrate(300)}else draw()},1000)}
function stopRest(){clearInterval(rt);$('#tm').innerHTML=''}

// ---------- library (body map + full database)
let LQ='',LG=null,LE=true,LN=40,LV='front';
function libAll(){const seen=new Set(),out=[];[...EX,...dbEx()].forEach(e=>{const k=e.n.toLowerCase();if(seen.has(k))return;seen.add(k);out.push(e)});return out}
function libFilter(){const q=LQ.trim().toLowerCase();return libAll().filter(e=>(!LG||e.g===LG)&&e.n.toLowerCase().includes(q)&&(!LE||(e.e?e.e.includes(S.profile.eq):eqOK(e.raw,S.profile.eq,e.n))))}
function pickG(g){LG=g;LN=40;LQ='';render();scrollTo(0,0)}
function libSearch(v){const was=!!(LG||LQ.trim());LQ=v;LN=40;const now=!!(LG||LQ.trim());if(was&&now&&$('#ll'))libList();else{render();const e=$('#lq');if(e){e.focus();e.setSelectionRange(v.length,v.length)}}}
function library(){const q=LQ.trim(),srch=`<input class="s" id="lq" placeholder="Search all exercises" value="${esc(LQ)}" oninput="libSearch(this.value)">`;
 if(!LG&&!q)return `<h1>Exercises</h1><div class="sub">${DB?'Tap a muscle to see its exercises':'Loading full library…'}</div><div style="margin-top:12px">${srch}</div>
 <div class="seg"><button class="${LV==='front'?'on':''}" onclick="LV='front';render()">Front</button><button class="${LV==='back'?'on':''}" onclick="LV='back';render()">Back</button></div>
 <div class="bm">${bodyMap(LV,g=>GC[g],'pickG')}</div>
 <div style="text-align:center;margin-top:10px">${Object.keys(GN).map(g=>`<button class="chip" style="border:0" onclick="pickG('${g}')">${GN[g]}</button>`).join('')}</div>`;
 return `${LG&&!q?`<button class="back" onclick="LG=null;render()">‹ Body map</button><h1 style="margin-top:4px">${GN[LG]}</h1>`:'<button class="back" onclick="LG=null;LQ=\'\';render()">‹ Body map</button><h1 style="margin-top:4px">Search</h1>'}<div style="margin-top:8px">${srch}</div>
 <div style="margin:12px 0"><button class="chip" style="border:0;${LE?'background:var(--ok);color:#06150f':''}" onclick="LE=!LE;LN=40;render()">My equipment only</button>${LG&&q?`<button class="chip" style="border:0;background:var(--ac);color:#fff" onclick="LG=null;render()">${GN[LG]} ✕</button>`:''}</div><div id="ll">${libItems()}</div>`}
function libItems(){const l=libFilter();return l.slice(0,LN).map(e=>`<div class="card row" onclick="dt(${rg(e)})">${thumb(e)}<div><h3>${e.n}</h3><div class="sub">${GN[e.g]}</div></div></div>`).join('')+(l.length>LN?`<button class="btn alt" onclick="LN+=40;libList()">Show more (${l.length-LN} left)</button>`:'')||'<p class="sub">No matches.</p>'}
function libList(){$('#ll').innerHTML=libItems()}
let QL={n:'',g:'',q:'',sets:[]};
function qlRender(){$('#ql').innerHTML=`<div class="hd"><span>SET</span><span>${S.profile.unit.toUpperCase()}</span><span>REPS</span><span></span></div>${QL.sets.map((s,j)=>`<div class="set"><span class="n">${j+1}</span><input type="number" inputmode="decimal" placeholder="${S.profile.unit}" value="${s.w}" onfocus="this.select()" oninput="QL.sets[${j}].w=this.value"><input type="number" inputmode="numeric" placeholder="reps" value="${s.r}" onfocus="this.select()" oninput="QL.sets[${j}].r=this.value"><button class="ck" onclick="qlDel(${j})">✕</button></div>`).join('')}<button class="btn sm alt" style="margin-top:10px" onclick="qlAdd1()">+ Set</button>`}
function qlAdd1(){const l=QL.sets[QL.sets.length-1]||{w:'',r:''};QL.sets.push({w:l.w,r:l.r});qlRender()}
function qlDel(j){if(QL.sets.length>1){QL.sets.splice(j,1);qlRender()}}
function qlSave(){const sets=QL.sets.filter(s=>+s.r>0).map(s=>({w:+s.w||0,r:+s.r}));if(!sets.length){toast('Enter reps first');return}
 S.logs.push({date:new Date().toISOString(),day:-1,quick:true,name:'Quick log',dur:0,ex:[{n:QL.n,g:QL.g,sets}]});save();closeModal(true);toast('Saved to log ✓');render()}
function qlToWorkout(){const sets=QL.sets.map(s=>({w:s.w,r:s.r,done:false})),e=mkEx({n:QL.n,g:QL.g,q:QL.q,sets:sets.length,reps:GOALS[S.profile.goal].r});e.sets=sets;S.active.ex.push(e);save();closeModal(true);toast('Added to workout ✓');render()}
function detail(q,n,g){const x=find(q),l=last(n);QL={n,g:g||(EX.find(e=>e.n===n)||{}).g||'',q,sets:Array.from({length:3},(_,i)=>({w:l&&l[i]?l[i].w:(l?l[l.length-1].w:''),r:l&&l[i]?l[i].r:''}))};
 modal(`<h1>${n}</h1>${x?`<div class="anim ${x.images.length>1?'two':''}">${x.images.slice(0,2).map(i=>`<img src="${IMG+i}">`).join('')}</div>
 <div style="margin:12px 0">${[...x.primaryMuscles.map(m=>'🎯 '+m),...x.secondaryMuscles,x.equipment,x.level].filter(Boolean).map(m=>`<span class="chip">${m}</span>`).join('')}</div>`:`<p class="sub">Images load when you're online.</p>`}
 <h2>Log your sets</h2>${l?`<div class="sub">Last time: ${l.map(s=>fmt(s.w,s.r)).join(', ')}</div>`:''}<div class="card" id="ql"></div>
 <button class="btn" onclick="qlSave()">Save to log</button>${S.active?`<button class="btn alt" onclick="qlToWorkout()">Add to current workout</button>`:''}
 ${x?`<h2>How to</h2>${x.instructions.map((s,i)=>`<p class="sub"><b style="color:var(--tx)">${i+1}.</b> ${s}</p>`).join('')}`:''}<button class="btn alt" onclick="closeModal()">Close</button>`);qlRender()}
let lockY=0,MS=[];const locked=()=>document.body.classList.contains('lk');
function lock(){if(locked())return;lockY=scrollY;document.body.style.top=-lockY+'px';document.body.classList.add('lk')}
function unlock(){if(!locked())return;document.body.classList.remove('lk');document.body.style.top='';scrollTo(0,lockY)}
function modal(h){const m=$('#md'),sh=m.querySelector('.sheet'),body=`<div class="grab"></div><button class="x" onclick="closeModal()">✕</button>${h}`;
 if(sh){MS.push(sh.innerHTML);sh.innerHTML=body;sh.scrollTop=0}
 else{lock();history.pushState({m:1},'');m.innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="sheet">${body}</div></div>`}}
function closeModal(all,pop){const m=$('#md'),sh=m.querySelector('.sheet');if(!sh)return;
 if(!all&&MS.length){sh.innerHTML=MS.pop();if(pop)history.pushState({m:1},'');return}
 MS=[];m.innerHTML='';unlock();if(!pop&&history.state&&history.state.m)history.back()}
function goBack(){if($('#md .sheet'))closeModal();else if(UI.tab==='library'&&(LG||LQ)){LG=null;LQ='';render()}else if(UI.tab!=='home'&&S.profile)go('home')}
let TS=null;
document.addEventListener('touchstart',e=>{const t=e.touches[0],sh=e.target.closest&&e.target.closest('.sheet');TS={x:t.clientX,y:t.clientY,sh:!!sh&&sh.scrollTop===0}},{passive:true});
document.addEventListener('touchend',e=>{if(!TS)return;const t=e.changedTouches[0],dx=t.clientX-TS.x,dy=t.clientY-TS.y;
 if(TS.x<30&&dx>80&&Math.abs(dy)<70)goBack();else if(TS.sh&&dy>120&&Math.abs(dx)<60&&$('#md .sheet'))closeModal();TS=null},{passive:true});
window.addEventListener('popstate',()=>{if($('#md .sheet'))closeModal(false,true)});
let WLk=null;
async function wake(on){try{if(on&&'wakeLock' in navigator&&!WLk){WLk=await navigator.wakeLock.request('screen');WLk.addEventListener('release',()=>{WLk=null})}else if(!on&&WLk){await WLk.release();WLk=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&S.active)wake(true)});
setInterval(()=>{const el=$('#el');if(el&&S.active){const s=Math.floor((Date.now()-S.active.start)/1000);el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}},1000);
function remSet(i){const s=S.active.ex[i].sets;if(s.length>1){s.pop();save();render()}}
function delLog(i){if(confirm('Delete this workout from history?')){S.logs.splice(i,1);save();render()}}
function imp(inp){const f=inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.profile&&d.plan&&Array.isArray(d.logs)&&confirm('Replace current data with this backup?')){S=d;save();location.reload()}else alert('Not a valid IronLog backup.')}catch(e){alert('Could not read file.')}};r.readAsText(f)}
let AX={q:''};
function addEx(){AX.q='';modal(`<h1>Add exercise</h1><input class="s" placeholder="Search" oninput="AX.q=this.value;$('#axl').innerHTML=axItems()"><div id="axl">${axItems()}</div>`)}
function axItems(){const q=AX.q.toLowerCase(),have=new Set(S.active.ex.map(x=>x.n));return libAll().filter(e=>!have.has(e.n)&&e.n.toLowerCase().includes(q)&&(e.e?e.e.includes(S.profile.eq):eqOK(e.raw,S.profile.eq,e.n))).slice(0,40).map(x=>`<div class="row" style="margin:12px 0" onclick="doAdd(${rg(x)})">${thumb(x)}<div><h3>${x.n}</h3><div class="sub">${GN[x.g]}</div></div></div>`).join('')||'<p class="sub">No matches.</p>'}
function doAdd(k){const x=REG[k];S.active.ex.push(mkEx({n:x.n,g:x.g,q:x.q,sets:3,reps:GOALS[S.profile.goal].r}));save();closeModal(true);render()}

// ---------- progress
let PE='';
function progress(){const names=[...new Set(S.logs.flatMap(l=>l.ex.map(e=>e.n)))];if(!PE||!names.includes(PE))PE=names[0]||'';
 const tv=S.logs.reduce((s,l)=>s+vol(l),0);const days=new Set(S.logs.map(l=>lk(new Date(l.date))));
 const cal=Array.from({length:28},(_,i)=>{const d=new Date();d.setDate(d.getDate()-27+i);return `<i class="${days.has(lk(d))?'on':''}"></i>`}).join('');
 const pr={};S.logs.forEach(l=>l.ex.forEach(e=>e.sets.forEach(s=>{if(!pr[e.n]||s.w>pr[e.n].w)pr[e.n]=s})));
 setTimeout(drawChart,0);
 return `<h1>Progress</h1><div class="card row"><div class="stat"><b>${S.logs.length}</b><span>workouts</span></div><div class="stat"><b>${Math.round(tv/1000*10)/10}k</b><span>${S.profile.unit} lifted</span></div><div class="stat"><b>${Object.keys(pr).length}</b><span>exercises</span></div></div>
 <h2>Last 28 days</h2><div class="card"><div class="cal">${cal}</div></div>
 <h2>Estimated 1RM</h2>${names.length?`<select onchange="PE=this.value;drawChart()">${names.map(n=>`<option ${n===PE?'selected':''}>${n}</option>`).join('')}</select><div class="card"><canvas id="ch"></canvas></div>`:'<div class="card sub">Finish a workout to see charts.</div>'}
 <h2>Personal records 🏆</h2>${Object.entries(pr).sort((a,b)=>b[1].w-a[1].w).slice(0,12).map(([n,s])=>`<div class="card row sp"><span>${n}</span><b>${fmt(s.w,s.r)}</b></div>`).join('')||'<div class="card sub">Nothing yet.</div>'}
 <h2>History</h2>${S.logs.slice().reverse().slice(0,15).map(l=>`<div class="card"><div class="row sp"><h3>${l.name}</h3><span class="sub">${new Date(l.date).toLocaleDateString()} <button class="btn sm alt" onclick="delLog(${S.logs.indexOf(l)})">✕</button></span></div><div class="sub">${l.dur} min · ${Math.round(vol(l))} ${S.profile.unit} volume</div></div>`).join('')}`}
function drawChart(){const c=$('#ch');if(!c)return;const pts=S.logs.map(l=>{const e=l.ex.find(x=>x.n===PE);return e?{d:new Date(l.date),v:Math.max(...e.sets.map(s=>s.w*(1+s.r/30)))}:null}).filter(Boolean);
 const dpr=devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;const x=c.getContext('2d');x.scale(dpr,dpr);x.clearRect(0,0,W,H);if(!pts.length)return;
 const mn=Math.min(...pts.map(p=>p.v))*.95,mx=Math.max(...pts.map(p=>p.v))*1.05||1,X=i=>pts.length<2?W/2:20+i*(W-40)/(pts.length-1),Y=v=>H-24-(v-mn)/(mx-mn||1)*(H-48);
 const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#7c5cff');g.addColorStop(1,'#2ee6c5');x.strokeStyle=g;x.lineWidth=3;x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>i?x.lineTo(X(i),Y(p.v)):x.moveTo(X(i),Y(p.v)));x.stroke();
 x.fillStyle='#f2f4fa';x.font='11px sans-serif';pts.forEach((p,i)=>{x.beginPath();x.arc(X(i),Y(p.v),4,0,7);x.fill();if(i===pts.length-1||i===0)x.fillText(Math.round(p.v),X(i)-8,Y(p.v)-10)})}

// ---------- settings
function settings(){const p=S.profile;
 return `<h1>Your plan</h1><div class="card"><div class="sub">Goal</div><h3>${GOALS[p.goal].t}</h3><br><div class="sub">Schedule</div><h3>${p.days} days · ${p.mins} min · ${p.lvl}</h3><br><div class="sub">Equipment</div><h3>${EQ[p.eq][0]}</h3></div>
 <button class="btn" onclick="S.plan=genPlan(S.profile);S.active=null;save();go('home')">🔀 Shuffle whole plan</button>
 <h2>Quick switch equipment</h2><div class="opts two">${Object.entries(EQ).map(([k,[t]])=>`<button class="opt ${p.eq===k?'sel':''}" onclick="S.profile.eq='${k}';S.plan=genPlan(S.profile);S.active=null;save();render()">${t}</button>`).join('')}</div>
 <h2>Units</h2><div class="opts two">${['kg','lb'].map(u=>`<button class="opt ${p.unit===u?'sel':''}" onclick="S.profile.unit='${u}';save();render()">${u}</button>`).join('')}</div>
 <h2>Rest timer</h2><div class="opts two">${[60,90,120,180].map(s=>`<button class="opt ${(p.rest||90)===s?'sel':''}" onclick="S.profile.rest=${s};save();render()">${s}s</button>`).join('')}</div>
 <button class="btn alt" onclick="UI.draft={...S.profile};UI.step=0;S.profile=null;render()">Redo setup questions</button>
 <button class="btn alt" onclick="exp()">Export data (JSON)</button>
 <label class="btn alt" style="text-align:center">Import data (JSON)<input type="file" accept="application/json" hidden onchange="imp(this)"></label>
 ${S.active?`<button class="btn alt" onclick="discard()">Discard workout in progress</button>`:''}
 <button class="btn alt" style="color:var(--bad)" onclick="if(confirm('Erase everything?')){localStorage.removeItem('ironlog');location.reload()}">Reset app</button>
 <p class="sub" style="margin-top:20px">Exercise images from the open-source <a class="lnk" href="https://github.com/yuhonas/free-exercise-db">Free Exercise DB</a> (public domain). Data is stored only on this device.</p>`}
function discard(){if(confirm('Discard the workout in progress?')){S.active=null;save();wake(false);render()}}
function exp(){const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='ironlog.json';a.click()}
function drawIcon(sz){const c=document.createElement('canvas');c.width=c.height=sz;const x=c.getContext('2d'),u=sz/100;
 let g=x.createLinearGradient(0,0,sz,sz);g.addColorStop(0,'#2a1b6e');g.addColorStop(1,'#0b0d12');x.fillStyle=g;x.fillRect(0,0,sz,sz);
 let r=x.createRadialGradient(sz*.5,sz*.45,0,sz*.5,sz*.45,sz*.6);r.addColorStop(0,'rgba(46,230,197,.38)');r.addColorStop(1,'rgba(46,230,197,0)');x.fillStyle=r;x.fillRect(0,0,sz,sz);
 x.translate(sz/2,sz/2);x.rotate(-Math.PI/4);const gg=x.createLinearGradient(-42*u,0,42*u,0);gg.addColorStop(0,'#8b6dff');gg.addColorStop(1,'#2ee6c5');x.fillStyle=gg;x.shadowColor='rgba(124,92,255,.7)';x.shadowBlur=8*u;
 const rr=(a,b,w,h,d)=>{x.beginPath();x.roundRect?x.roundRect(a*u,b*u,w*u,h*u,d*u):x.rect(a*u,b*u,w*u,h*u);x.fill()};
 rr(-24,-4.5,48,9,3);rr(-35,-16,11,32,4);rr(24,-16,11,32,4);rr(-43,-10.5,7,21,3);rr(36,-10.5,7,21,3);return c.toDataURL('image/png')}
try{const l=document.querySelector('link[rel=apple-touch-icon]');if(l)l.href=drawIcon(180)}catch(e){}
if(S.active)wake(true);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
render();
