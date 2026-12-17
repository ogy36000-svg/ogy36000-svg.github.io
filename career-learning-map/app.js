import {stations,stationFor,createState,decide,restore} from './state.js';
const $=id=>document.getElementById(id), key='career-crossroads-v1';
let state;try{state=restore(localStorage.getItem(key));}catch{state=createState();}
const map=$('map'),ctx=map.getContext('2d'),dialog=$('conversation');
const hero=new Image();hero.src='assets/explorer.png';
let actor={x:210,y:375},target={...actor},pending=null,active='campus',last=0,keys=new Set();
let toastTimer;function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3500);}
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{toast('浏览器未允许本机存档，你仍可以导出旅程。');}}
function render(){
 $('track').value=state.track;const count=Object.keys(state.decisions).length;
 $('week').textContent=count===6?'六站已走完 · 你可以重看或重新选择':`第 ${state.week} 周 · 六站小旅行`;
 $('progress').textContent=`已探索 ${count} / 6`;
 $('station-list').replaceChildren();
 for(const [i,s]of stations.entries()){
  const data=stationFor(s.id,state.track),b=document.createElement('button');
  b.className=`station ${Object.hasOwn(state.decisions,s.id)?'done':''} ${active===s.id?'active':''}`;b.dataset.station=s.id;
  const n=document.createElement('span');n.className='number';n.textContent=Object.hasOwn(state.decisions,s.id)?'✓':String(i+1).padStart(2,'0');
  const name=document.createElement('span');name.textContent=data.name;const small=document.createElement('small');small.textContent=data.tag;name.append(small);b.append(n,name);
  b.onclick=()=>travel(s.id);$('station-list').append(b);
 }
 $('stats').replaceChildren();const labels={time:'时间余量',energy:'精力',craft:'实践积累',perspective:'视野'};
 for(const[k,label]of Object.entries(labels)){
  const row=document.createElement('div');row.className='stat';const h=document.createElement('div');h.className='stat-head';h.textContent=label;
  const value=document.createElement('span');value.textContent=state.stats[k];h.append(value);const bar=document.createElement('div');bar.className='bar';const fill=document.createElement('i');fill.style.width=`${state.stats[k]}%`;bar.append(fill);row.append(h,bar);$('stats').append(row);
 }
 $('log').replaceChildren();if(!count){const p=document.createElement('p');p.className='muted';p.textContent='旅程还没开始。先去校园码头，或自由选择一个感兴趣的地点。';$('log').append(p);}
 for(const[id,index]of Object.entries(state.decisions)){
  const s=stationFor(id,state.track),row=document.createElement('article');row.className='entry';const h=document.createElement('strong');h.textContent=`✓ ${s.name}`;const p=document.createElement('p');p.textContent=s.options[index].label;row.append(h,p);$('log').append(row);
 }
 $('ending').hidden=count<6;$('ending').textContent='旅程完成。你不需要在今天选定一生。下一步：选一个真实岗位，问清班次与带教，再用一个小项目验证自己的兴趣。';
}
function travel(id){const s=stationFor(id,state.track);active=id;pending=id;target={x:s.x,y:s.y+80};render();map.focus({preventScroll:true});}
function openConversation(id){
 const s=stationFor(id,state.track);if(!s)return;
 active=id;$('dialog-tag').textContent=`${s.tag} / 与${s.npc}交谈`;$('dialog-name').textContent=s.name;$('dialog-intro').textContent=s.intro;$('dialog-question').textContent=s.question;
 $('options').replaceChildren();const chosen=state.decisions[id];$('lesson').hidden=chosen===undefined;$('continue').hidden=chosen===undefined;
 if(chosen!==undefined)$('lesson').textContent=s.options[chosen].lesson;
 for(const[o,index]of s.options.map((o,i)=>[o,i])){
  const b=document.createElement('button');b.className=`option ${chosen===index?'selected':''}`;b.textContent=o.label;b.disabled=chosen!==undefined;
  b.onclick=()=>{state=decide(state,id,index);save();render();openConversation(id);};$('options').append(b);
 }
 if(!dialog.open)dialog.showModal();render();
}
function closeDialog(){dialog.close();map.focus({preventScroll:true});}
$('close').onclick=closeDialog;$('continue').onclick=closeDialog;
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}});
function nearest(){let best=null,d=Infinity;for(const s of stations){const n=Math.hypot(actor.x-s.x,actor.y-(s.y+80));if(n<d){d=n;best=s;}}if(d<135)openConversation(best.id);else toast('走到一座建筑附近，或直接点击左侧的地点。');}
$('nearest').onclick=nearest;
$('track').onchange=()=>{if(Object.keys(state.decisions).length&&!confirm('切换方向会重新开始当前旅程。需要先导出吗？取消可保留当前存档。')){$('track').value=state.track;return;}state=createState($('track').value);save();active='campus';render();toast('已换好通行证，开始新的探索。');};
$('reset').onclick=()=>{if(confirm('重新开始会替换本机存档。确定重新走一条路吗？')){state=createState(state.track);actor={x:210,y:375};target={...actor};pending=null;save();render();}};
$('save').onclick=()=>{const data={...state,notice:'教育模拟，非现实评估',notes:Object.entries(state.decisions).map(([id,index])=>({place:stationFor(id,state.track).name,lesson:stationFor(id,state.track).options[index].lesson}))};const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='岔路小镇-我的旅程.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);toast('旅程已导出。');};
map.addEventListener('pointerdown',e=>{const r=map.getBoundingClientRect(),p={x:(e.clientX-r.left)/r.width*960,y:(e.clientY-r.top)/r.height*650};map.focus({preventScroll:true});const s=stations.find(s=>Math.abs(p.x-s.x)<90&&p.y>s.y-55&&p.y<s.y+105);if(s)travel(s.id);else{pending=null;target={x:Math.max(50,Math.min(910,p.x)),y:Math.max(130,Math.min(600,p.y))};}});
document.addEventListener('keydown',e=>{if(dialog.open||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','w','a','s','d','W','A','S','D'].includes(e.key)){e.preventDefault();keys.add(e.key.toLowerCase());pending=null;}if(e.key.toLowerCase()==='e')nearest();});document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function rect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function tree(x,y,size=1){ellipse(x,y+5,17*size,7*size,'#6c8e6630');rect(x-3*size,y-15*size,6*size,22*size,2,'#9a8560');ellipse(x,y-25*size,23*size,29*size,'#7caa79');ellipse(x-8*size,y-32*size,14*size,19*size,'#96ba83');}
function building(s,i){
 const {x,y}=s,colors=['#b97855','#688c83','#c39059','#66879a','#b17b6a','#9b9e68'],roof=colors[i];
 ellipse(x+4,y+60,78,22,'#4f72522b');rect(x-58,y-4,116,71,4,'#f7e8c9');poly([[x+58,y-4],[x+75,y-17],[x+75,y+51],[x+58,y+67]],'#d6c6a3');
 poly([[x-73,y-5],[x,y-57],[x+74,y-5]],roof);poly([[x+74,y-5],[x+88,y-21],[x+15,y-70],[x,y-57]],'#566e5b');
 ctx.strokeStyle='#ffffff30';ctx.lineWidth=2;for(let n=-45;n<60;n+=18){ctx.beginPath();ctx.moveTo(x+n,y-8);ctx.lineTo(x+n+25,y-31);ctx.stroke();}
 rect(x-13,y+25,25,42,2,'#6b7560');rect(x-43,y+18,20,24,2,'#86b5af');rect(x+24,y+18,20,24,2,'#86b5af');
 ctx.strokeStyle='#f3efd6';ctx.lineWidth=2;for(const wx of [-33,34]){ctx.beginPath();ctx.moveTo(x+wx,y+18);ctx.lineTo(x+wx,y+42);ctx.moveTo(x+wx-10,y+30);ctx.lineTo(x+wx+10,y+30);ctx.stroke();}
 if(i===1){rect(x+30,y-67,13,26,1,'#9eaa9d');ellipse(x+37,y-76,10,6,'#fcf9eb90');ellipse(x+40,y-86,13,7,'#fcf9eb70');}
 if(i===2){poly([[x-25,y-10],[x,y-31],[x+25,y-10]],'#e8bc79');}
 const visited=Object.hasOwn(state.decisions,s.id);rect(x-63,y+72,126,27,7,visited?'#347668':'#fff9e9');ctx.fillStyle=visited?'#fff6df':'#4d6555';ctx.font='13px "Microsoft YaHei"';ctx.textAlign='center';ctx.fillText((visited?'✓ ':'')+stationFor(s.id,state.track).name,x,y+90);
 if(active===s.id){const t=performance.now()/500;poly([[x-7,y-93+Math.sin(t)*3],[x+7,y-93+Math.sin(t)*3],[x,y-82+Math.sin(t)*3]],'#d8a14f');}
}
function draw(t){
 const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(!dialog.open){let dx=(keys.has('arrowright')||keys.has('d')?1:0)-(keys.has('arrowleft')||keys.has('a')?1:0),dy=(keys.has('arrowdown')||keys.has('s')?1:0)-(keys.has('arrowup')||keys.has('w')?1:0);if(dx||dy){const n=Math.hypot(dx,dy);actor.x=Math.max(45,Math.min(915,actor.x+dx/n*180*dt));actor.y=Math.max(120,Math.min(610,actor.y+dy/n*180*dt));target={...actor};}else{const dist=Math.hypot(target.x-actor.x,target.y-actor.y);if(dist>3){actor.x+=(target.x-actor.x)/dist*Math.min(dist,220*dt);actor.y+=(target.y-actor.y)/dist*Math.min(dist,220*dt);}else if(pending){const id=pending;pending=null;openConversation(id);}}}
 ctx.clearRect(0,0,960,650);ctx.fillStyle='#dce9d8';ctx.fillRect(0,0,960,650);
 poly([[0,460],[110,470],[230,550],[390,580],[610,580],[810,560],[960,490],[960,650],[0,650]],'#b2d3cc');ctx.strokeStyle='#e8f3df80';ctx.lineWidth=2;for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(30+i*145,595+i%2*18);ctx.lineTo(90+i*145,595+i%2*18);ctx.stroke();}
 ellipse(485,336,440,250,'#c6d5ac');ellipse(480,315,430,240,'#e0e2b8');
 ctx.lineCap='round';ctx.strokeStyle='#f5e8c8';ctx.lineWidth=32;
 ctx.beginPath();ctx.moveTo(160,380);ctx.bezierCurveTo(260,390,290,310,375,260);ctx.bezierCurveTo(490,245,575,270,660,290);ctx.bezierCurveTo(760,325,720,445,775,510);ctx.stroke();
 ctx.beginPath();ctx.moveTo(215,575);ctx.bezierCurveTo(300,535,380,530,480,525);ctx.bezierCurveTo(560,470,470,410,440,335);ctx.stroke();
 ctx.strokeStyle='#ddcba3';ctx.lineWidth=2;ctx.setLineDash([3,12]);ctx.beginPath();ctx.moveTo(215,575);ctx.lineTo(480,525);ctx.lineTo(440,335);ctx.stroke();ctx.setLineDash([]);
 for(const[x,y,z]of [[95,245,1.2],[248,183,1],[280,455,.9],[548,135,1.2],[842,299,1.1],[842,397,.8],[365,590,.8],[120,460,.8],[610,388,.8],[580,575,.9],[730,155,.9]])tree(x,y,z);
 // Paper gardens and courtyard details deliberately use native geometry.
 for(let i=0;i<36;i++){const x=90+(i*73)%790,y=155+(i*91)%370;ellipse(x,y,2,2,i%3?'#b3c288':'#d9a977');}
 rect(340,382,92,40,13,'#acc2a2');ellipse(388,395,26,10,'#bdd7cf');rect(383,369,8,29,3,'#9eab83');ellipse(387,370,19,7,'#e3d4ae');
 const sorted=[...stations.map((s,i)=>({y:s.y+66,run:()=>building(s,i)})),{y:actor.y,run:()=>{ellipse(actor.x,actor.y+2,20,7,'#456d5440');const bob=Math.hypot(target.x-actor.x,target.y-actor.y)>3?Math.sin(t/90)*2:Math.sin(t/650);if(hero.complete&&hero.naturalWidth){ctx.drawImage(hero,actor.x-38,actor.y-104+bob,76,114);}else{ellipse(actor.x,actor.y-46,13,15,'#deb58c');rect(actor.x-13,actor.y-34,26,35,8,'#be754b');}}}].sort((a,b)=>a.y-b.y);for(const o of sorted)o.run();
 requestAnimationFrame(draw);
}
render();requestAnimationFrame(draw);
