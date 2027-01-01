const pr=(n,c,x)=>({id:n,name:n,color:c,type:'list',items:['Fard (on time)',x||'Sunnah','Dhikr after']});
const ct=(id,name,color,goal,step,unit)=>({id,name,color,type:'count',goal,step,unit,items:[]});
const defaults=[pr('Fajr','#6c7cff'),pr('Dhuhr','#17a8e0'),pr('Asr','#f0a020'),pr('Maghrib','#f2617a'),pr('Isha','#8b4fd6','Witr'),
ct('walk','Walking','#22a86b',30,5,'min'),ct('water','Water','#17a8e0',8,1,'glasses'),ct('sleep','Sleep','#8b4fd6',7,.5,'hours'),ct('quran','Quran','#e08a10',1,1,'pages')];
let S={habits:defaults,days:{}},tab='day',date=new Date(),range=7;
try{S=JSON.parse(localStorage.habitApp)||S}catch(e){}
const save=()=>{try{localStorage.habitApp=JSON.stringify(S)}catch(e){alert('Could not save. Phone storage may be full.')}};
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=k=>S.days[k]||{};
const done=(h,d)=>h.type==='count'?(d[h.id]||0)>=h.goal:h.items.length?h.items.every(i=>d[h.id]?.[i]):!!d[h.id];
const score=k=>S.habits.length?Math.round(100*S.habits.filter(h=>done(h,day(k))).length/S.habits.length):0;
const graph=(v,max,c)=>`<div class="graph" style="--c:${esc(c)}">${v.map(x=>`<i style="height:${Math.min(100,100*x/max)}%"></i>`).join('')}</div>`;
const box=(h,attr,on,text)=>`<label class="row"><input type="checkbox" data-h="${esc(h.id)}" ${attr} ${on?'checked':''}>${esc(text)}</label>`;

function render(){
 document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
 const k=key(date),d=day(k);let o='';
 if(tab==='day'){
  o=`<div class="row"><button data-move="-1">‹</button><b class="grow">${date.toDateString()}</b><button data-move="1" ${k>=key(new Date())?'disabled':''}>›</button></div>
  <div class="card"><b>${score(k)}% complete</b><div class="bar"><i style="width:${score(k)}%"></i></div><div class="row">Rate your day ${[1,2,3,4,5].map(n=>`<button class="star ${n<=d.rate?'lit':''}" data-rate="${n}">★</button>`).join('')}</div></div>`;
  o+=S.habits.map(h=>{let body;
   if(h.type==='count')body=`<div class="row"><span class="grow">${d[h.id]||0} / ${h.goal} ${esc(h.unit)}</span><button data-add="${-h.step}" data-h="${esc(h.id)}">−</button><button data-add="${h.step}" data-h="${esc(h.id)}">+</button></div><div class="bar"><i style="width:${Math.min(100,100*(d[h.id]||0)/h.goal)}%"></i></div>`;
   else body=h.items.length?h.items.map(i=>box(h,`data-item="${esc(i)}"`,d[h.id]?.[i],i)).join(''):box(h,'',d[h.id],'Done');
   return `<div class="card" style="--c:${esc(h.color)}"><b>${esc(h.name)}</b>${body}</div>`}).join('');
  o+=`<h3>Journal</h3><textarea id="journal" rows="5">${esc(d.journal)}</textarea>`;
 }else if(tab==='month'){
  const y=date.getFullYear(),m=date.getMonth(),n=new Date(y,m+1,0).getDate(),rates=[];
  let cells='<span></span>'.repeat((new Date(y,m,1).getDay()+6)%7);
  for(let i=1;i<=n;i++){const x=key(new Date(y,m,i)),r=day(x).rate;if(r)rates.push(r);
   cells+=`<button data-open="${x}" ${x>key(new Date())?'disabled':''} ${r?`style="background:${['#f2617a','#f28a40','#f0b820','#8cc63f','#22a86b'][r-1]};color:#14152b"`:''}>${i}</button>`}
  o=`<div class="row"><button data-month="-1">‹</button><b class="grow">${date.toLocaleDateString('en',{month:'long',year:'numeric'})}</b><button data-month="1">›</button></div><p>Monday to Sunday</p><div class="cal">${cells}</div><p>Average rating: <b>${rates.length?(rates.reduce((a,b)=>a+b)/rates.length).toFixed(1):'not rated yet'}</b></p>`;
 }else if(tab==='stats'){
  const ks=[...Array(range)].map((_,i)=>{const t=new Date();t.setDate(t.getDate()-range+1+i);return key(t)});
  const card=(t,v,max,c)=>`<div class="card" style="--c:${esc(c)}"><b>${esc(t)}</b>${graph(v,max,c)}</div>`;
  o=`<div class="row">${[7,30].map(r=>`<button class="grow ${r===range?'on':''}" data-range="${r}">${r} days</button>`).join('')}</div>`
  +card('Completion',ks.map(score),100,'#5b4be0')+card('Day rating',ks.map(x=>day(x).rate||0),5,'#f5a800')
  +S.habits.map(h=>{const hit=ks.map(x=>+done(h,day(x)));return card(`${h.name}: ${hit.reduce((a,b)=>a+b)} of ${range} days`,hit,1,h.color)}).join('');
 }else{
  o='<h2>Customise</h2>'+S.habits.map((h,i)=>`<form class="card" data-i="${i}" style="--c:${esc(h.color)}"><div class="row"><input class="grow" name="name" value="${esc(h.name)}" required><input type="color" name="color" value="${esc(h.color)}"></div>
  <select name="type" class="wide"><option value="list">Checklist</option><option value="count" ${h.type==='count'?'selected':''}>Counter</option></select>
  ${h.type==='count'?`<div class="row">Goal <input name="goal" type="number" step="any" min="0.1" value="${h.goal}" style="width:90px">Unit <input name="unit" value="${esc(h.unit)}" style="width:100px"></div>`:`<textarea name="items" rows="3" placeholder="One checklist item per line">${esc(h.items.join('\n'))}</textarea>`}
  <div class="row"><button>Save</button><button type="button" data-up="${i}">Move up</button><button type="button" data-del="${i}">Delete</button></div></form>`).join('')
  +`<button class="wide" data-new="1">Add a habit</button><h3>Backup</h3><div class="row"><button data-export="1">Save backup file</button></div><label class="row">Restore <input type="file" id="restore" accept=".json"></label>`;
 }
 document.getElementById('view').innerHTML=o;
}
function change(f){const k=key(date);S.days[k]??={};f(S.days[k]);save()}
document.onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset,H=S.habits;
 if(s.tab){tab=s.tab;scrollTo(0,0)}
 else if(s.move)date.setDate(date.getDate()+ +s.move);
 else if(s.month)date=new Date(date.getFullYear(),date.getMonth()+ +s.month,1);
 else if(s.open){date=new Date(s.open+'T12:00');tab='day'}
 else if(s.range)range=+s.range;
 else if(s.rate)change(d=>d.rate=+s.rate);
 else if(s.add)change(d=>d[s.h]=Math.max(0,(d[s.h]||0)+ +s.add));
 else if(s.up){const i=+s.up;if(i)[H[i-1],H[i]]=[H[i],H[i-1]];save()}
 else if(s.del){if(!confirm('Delete this habit?'))return;H.splice(+s.del,1);save()}
 else if(s.new){H.push({id:'h'+Date.now(),name:'New habit',color:'#22a86b',type:'list',items:[],goal:1,step:1,unit:'times'});save()}
 else if(s.export){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='habits-backup.json';a.click();return}
 else return;
 render()};
document.onchange=e=>{const t=e.target,s=t.dataset;
 if(t.id==='restore'){t.files[0]?.text().then(x=>{try{const n=JSON.parse(x);if(!Array.isArray(n.habits)||!n.days)throw 0;if(confirm('Replace current data?')){S=n;save();render()}}catch(e){alert('That is not a habits backup.')}});return}
 if(!s.h)return;
 change(d=>{if(s.item===undefined)d[s.h]=t.checked;else(d[s.h]??={})[s.item]=t.checked});render()};
document.oninput=e=>{if(e.target.id==='journal')change(d=>d.journal=e.target.value)};
document.onsubmit=e=>{e.preventDefault();const f=e.target,h=S.habits[f.dataset.i],v=Object.fromEntries(new FormData(f));
 h.name=v.name;h.color=v.color;h.type=v.type;
 if('goal'in v){h.goal=+v.goal||1;h.unit=v.unit}
 if('items'in v)h.items=[...new Set(v.items.split('\n').map(x=>x.trim()).filter(Boolean))];
 h.goal||=1;h.step||=1;h.unit??='times';save();render()};
render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
