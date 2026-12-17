import {title,labels,statuses,categories,stages,seeds} from './data.js';
import {getRecords,getVersions,saveRecord,stageImage,loadMedia} from './storage.js';
const $=selector=>document.querySelector(selector);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nav={
 overview:['研究总览','grid'],tech:['技术库','file'],case:['全球案例','globe'],compare:['技术对比','compare'],
 road:['学习路线','road'],lab:['实验与打样','lab'],todo:['建议与补充清单','light'],source:['资料来源','source'],versions:['版本记录','clock'],
};
const shapes={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',file:'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5',
 globe:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M3 12h18m-9-9c-5 4-5 14 0 18m0-18c5 4 5 14 0 18',compare:'M3 4h18v16H3zM12 4v16m-6-9h3m6 0h3',
 road:'M6 6h9a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h9M4 4h3v3H4zm13 13h3v3h-3z',
 lab:'M8 3h8m-6 0v7l-6 8q-1 3 2 3h12q3 0 2-3l-6-8V3M7 15h10',light:'M9 19h6m-5 3h4M8 14a6 6 0 1 1 8 0l-1 2H9z',
 source:'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-2 15h15M8 8h7m-7 4h7',clock:'M3 12a9 9 0 1 0 3-7M3 4v5h5m4-2v5l3 2',
 menu:'M4 6h16M4 12h16M4 18h16',
 box:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5m-10 5v10m-5-7 10-5',shield:'M12 22s7-4 7-10V5l-7-3-7 3v7c0 6 7 10 7 10zm-3-10 2 2 4-4',
 paper:'m3 8 9-5 9 5-9 5zm0 5 9 5 9-5m-18 5 9 5 9-5',bank:'M2 6h20v12H2zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 9h1m12 6h1',
};
const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+shapes[name]+'"/></svg>';
const desc={
 name:['名称'],status:['研究状态',statuses],category:['分类',categories],country:['国家或地区'],brand:['品牌或机构'],
 packaging:['包装类型',['纸币','烟盒','酒盒','酒瓶与瓶盖','礼盒','标签与封签','通用纸样','其他']],
 maturity:['技术成熟度',['已商用','试点验证','研究阶段']],cost:['成本档位',['低','中','高']],costRange:['成本区间与报价口径'],
 feasible:['可实施性',['可自行评估','需供应商打样','需专业机构评估']],stage:['学习阶段',stages],
 scenario:['应用场景或案例说明','area'],principle:['技术原理','area'],material:['材料特性','area'],process:['印刷或加工工艺','area'],
 equipment:['设备要求','area'],pros:['优点','area'],cons:['缺点','area'],usage:['适用包装与使用限制','area'],compliance:['合法合规备注','area'],
 verification:['验证状态',['未验证','已对照公开资料','已核对实物','已完成试验']],notes:['研究笔记','area'],
 image:['样品或实物图片','image'],detailImage:['细节图','image'],detailLink:['官方图解链接','links'],video:['教程视频链接','links'],refs:['参考资料链接','links'],
 goal:['研究目标','area'],steps:['执行步骤','area'],result:['结果或交付物','area'],sample:['样品与材料','area'],variables:['变量与对照组','area'],
 criteria:['验收标准','area'],owner:['执行人'],due:['计划日期','date'],accessed:['核验日期','date'],published:['发布日期','date'],
 sourceType:['来源类别',['发行机构','监管机构','标准组织','供应商','教程／课程','行业协会','论文','其他']],
};
const technical=['category','country','brand','packaging','maturity','cost','costRange','feasible','stage','scenario','principle','material','process','equipment','pros','cons','usage','compliance','verification','notes','image','detailImage','detailLink','video','refs'];
const fields={tech:technical,case:technical,road:['stage','goal','steps','result','due','notes'],lab:['stage','goal','sample','variables','steps','criteria','owner','due','result','notes'],source:['sourceType','category','country','brand','published','accessed','refs','notes']};
const compFields=['country','packaging','maturity','cost','costRange','feasible','stage','category','brand','status','verification','scenario','principle','material','process','equipment','pros','cons','compliance'];
const phone=matchMedia('(max-width: 700px)');
const dimensions=['category','country','packaging','maturity','cost','feasible','stage','status'];
const filtersBy={tech:dimensions,case:dimensions,compare:dimensions,source:['category','country','sourceType','status'],road:['stage','status'],lab:['stage','status']};
const state={page:'overview',records:seeds,loaded:false,online:false,filters:{},picks:new Set(),compareKind:'tech',todo:'all',versions:[],versionStatus:'',filterPanels:{},compareField:'scenario'};
const all=kind=>state.records.filter(r=>r.kind===kind);
const find=id=>state.records.find(r=>r.id===id);
const value=x=>typeof x==='string'&&x.trim()?x:'待确认';
const badge=s=>'<span class="status '+({'待核验':'verify','进行中':'progress','待补充':'more','待试验':'test','已完成':'done'}[s]||'')+'">'+esc(s)+'</span>';
const pill=x=>'<span class="pill">'+esc(x)+'</span>';
const button=(label,act,arg='',cls='')=>'<button type="button" class="button '+cls+'" data-act="'+act+'" data-arg="'+esc(arg)+'">'+esc(label)+'</button>';
const link=(r,label=r.name)=>'<button type="button" class="record-link" data-act="view" data-arg="'+esc(r.id)+'">'+esc(label)+'</button>';
const empty=(a,b)=>'<div class="empty"><strong>'+esc(a)+'</strong><p>'+esc(b)+'</p></div>';
const date=x=>x?new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Shanghai'}).format(new Date(x)):'预置条目';
const lines=x=>String(x??'').split('\n').map(v=>v.trim()).filter(Boolean);
function safeUrl(input) {
 try {const u=new URL(input);return ['https:','http:'].includes(u.protocol)?u.href:'';} catch {return '';}
}
function imageUrl(x) {return /^\/api\/media\/[a-z0-9-]+$/.test(x)||x.startsWith('https://')&&safeUrl(x)?x:'';}
const imageAttrs=x=>x.startsWith('/api/media/')?'data-media="'+esc(x)+'"':'src="'+esc(x)+'"';
function showImageFallback(img){
 const fallback=Object.assign(document.createElement('span'),{textContent:'图片暂不可预览',className:'meta image-fallback'});
 const container=img.closest('a');
 if(container?.hasAttribute('href')){
  fallback.textContent='图片暂不可预览 · 打开图片链接';
  img.replaceWith(fallback);
 }else (container||img).replaceWith(fallback);
}
function hydrateImages(scope) {
 scope.querySelectorAll('img[data-media]').forEach(async img=>{
  try {
   const url=await loadMedia(img.dataset.media);
   if(img.isConnected){img.src=url;if(img.parentElement.tagName==='A')img.parentElement.href=url;}
  } catch {showImageFallback(img);}
 });
}
const links=(x,label)=>lines(x).map(safeUrl).filter(Boolean).map((href,i)=>'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+esc(label+(i?' '+(i+1):''))+'</a>').join('');
const matches=(r,q)=>Object.values(r).join(' ').toLowerCase().includes((q||'').trim().toLowerCase());
const isActive=page=>page===state.page?' aria-current="page"':'';
async function load(){
 try {
  const saved=await getRecords();
  state.records=[...new Map([...seeds,...saved].map(r=>[r.id,r])).values()];
  state.online=true;
 } catch(error) {state.error=error.message;}
 state.loaded=true;
 $('#sync').textContent=state.online?'仅保存在此浏览器':'预置资料可阅读 · 本机存储不可用';
 render();
 if(state.page==='versions')loadVersions();
}
function mobileNav(){
 const items=[['overview','首页'],['tech','技术'],['case','案例'],['compare','对比']];
 return items.map(([page,label])=>'<a href="#'+page+'" data-act="nav" data-arg="'+page+'"'+isActive(page)+'>'+icon(nav[page][1])+'<span>'+label+'</span></a>').join('')+
 '<button type="button" id="menu" aria-label="更多研究目录" aria-expanded="false" aria-controls="sidebar">'+icon('menu')+'<span>更多</span></button>';
}
function navHtml() {
 const groups=[['研究资料',['overview','tech','case','compare']],['研究进度',['road','lab','todo']],['资料管理',['source','versions']]];
 return '<div class="brand"><span class="brand-mark">'+icon('box')+'</span><span><strong>纸材与防伪研究</strong><small>材料 · 工艺 · 样品</small></span></div><nav>'+
 groups.map(([label,pages])=>'<div class="nav-head">'+label+'</div>'+pages.map(page=>'<a href="#'+page+'" class="nav-link" data-act="nav" data-arg="'+page+'"'+isActive(page)+'>'+icon(nav[page][1])+nav[page][0]+'</a>').join('')).join('')+
 '</nav><div class="scope">'+icon('shield')+'编辑保存在此浏览器</div>';
}
const descriptions=['核对版别、鉴别特征和观察方法','比较纸基、纤维、涂层与纹理','整理烟盒、酒盒、瓶口与封签方案','记录数字印刷与印后加工表现','归档基材、标签、读写器与产线条件','记录设备、验收指标与试验结果','按国家、地区和品牌核对证据'];
const glyphs=['bank','paper','box','file','lab','shield','globe'];
const evidence={
 tech:['refs','material','costRange','image','detailImage','video','compliance','verification'],
 case:['refs','country','image','detailImage','video','verification'],
 road:['steps','result'],lab:['sample','criteria','result','due'],source:['refs','accessed'],
};
function recommendations() {
 const rank=['待试验','进行中','待补充','待核验','未开始','已完成'];
 return state.records.map(r=>{
  const gaps=evidence[r.kind].filter(f=>value(r[f])==='待确认'||/未验证|待确认|待补齐/.test(r[f]||''));
  const step=r.status==='待试验'?'先约定对照样、验收指标和记录方式，再安排打样。':
   r.status==='待核验'?(r.refs?'对照原始资料，核实版别、批次和证据范围。':'先找到可复核的发行机构、品牌或供应商资料。'):
   gaps.length?'补充'+gaps.slice(0,3).map(f=>desc[f][0]).join('、')+(gaps.length>3?'等资料。':'。'):
   r.status==='未开始'?'确认目标和执行顺序。':'复查研究笔记并整理阶段证据。';
  return {r,gaps,step};
 }).filter(x=>x.r.status!=='已完成'||x.gaps.length).sort((a,b)=>rank.indexOf(a.r.status)-rank.indexOf(b.r.status)||b.gaps.length-a.gaps.length);
}
const head=(name,sub,action='')=>'<div class="head"><div><h1>'+name+'</h1><p class="sub">'+sub+'</p></div>'+action+'</div>';
const panelHead=(name,sub,action='')=>'<div class="panel-head"><div><h2>'+name+'</h2><p class="meta">'+sub+'</p></div>'+action+'</div>';
function metric(label,count,note,glyph,page,act='nav'){
 return '<button class="kpi" type="button" data-act="'+act+'" data-arg="'+page+'"><span><i class="kpi-icon">'+icon(glyph)+'</i>'+label+'</span><strong>'+count+'</strong><span class="minor">'+note+'</span></button>';
}
function overview() {
 const cases=all('case'),regions=new Set(cases.map(r=>r.country).filter(v=>v&&v!=='待确认'));
 const recent=state.records.filter(r=>r.date).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
 return '<section class="hero"><canvas id="linework" aria-hidden="true"></canvas><div><div class="hero-tag">'+icon('paper')+'特种纸与安全印刷</div><h1>'+title+'</h1><p>从全球纸币案例到烟酒盒打样，集中整理技术、实物与验证进度。</p><div class="actions">'+
 button('浏览全球案例','nav','case','primary')+button('查阅技术库','nav','tech','ghost')+'</div></div></section>'+guide()+'<section class="kpis" aria-label="研究指标">'+
 metric('技术条目',all('tech').length,'材料与工艺','file','tech')+
 metric('国家与地区',regions.size,cases.length+' 条案例','globe','case')+
 metric('待核验',state.records.filter(r=>r.status==='待核验').length,'含案例与参考资料','shield','待核验','todo')+
 metric('打样计划',all('lab').length,all('lab').filter(r=>r.status==='待试验').length+' 项待试验','lab','lab')+
 '</section><div class="columns"><section class="panel">'+panelHead('研究主题','按方向浏览技术与案例')+'<div class="panel-body">'+categories.map((c,i)=>{
  const num=state.records.filter(r=>(r.kind==='tech'||r.kind==='case')&&(r.category===c||i===6&&r.kind==='case')).length;
  return '<button type="button" class="topic" data-act="topic" data-arg="'+i+'"><span class="topic-icon">'+icon(glyphs[i])+'</span><span><strong>'+c+'</strong><small class="minor">'+descriptions[i]+'</small></span><span class="minor">'+num+' 条</span></button>';
 }).join('')+'</div></section><section class="panel hint-panel">'+panelHead('下一步研究','随状态和资料缺口更新',icon('light'))+
 '<div class="panel-body">'+recommendations().slice(0,4).map(({r,step})=>'<button class="task" type="button" data-act="view" data-arg="'+esc(r.id)+'"><strong>'+esc(r.name)+'</strong>'+badge(r.status)+'<span class="minor">'+esc(step)+'</span></button>').join('')+
 button('查看完整清单','todo','all','small')+'</div></section></div><section class="panel recent">'+panelHead('最近更新','实际保存的编辑记录',button('查看版本','nav','versions','small'))+
 '<div class="panel-body">'+(recent.length?recent.map(r=>'<div class="results">'+link(r)+'<span class="minor">'+date(r.date)+'</span></div>').join(''):'<p class="meta">新增或更新条目后，这里会显示保存时间与版本。</p>')+'</div></section>';
}
function guide(){
 const routes=[['case','看案例','从国家、品牌或包装类型切入，先看原始资料。'],['compare','做对比','在案例或技术库勾选 2–4 条，比较材料、限制与核验状态。'],['lab','记打样','记录对照样、验收指标和结果，后续可查看编辑版本。']];
 return '<section class="panel reading-guide">'+panelHead('第一次使用？从这里开始','')+'<div class="guide-links">'+routes.map(([page,label,summary])=>
 '<a href="#'+page+'" data-act="nav" data-arg="'+page+'"><strong>'+label+' <span aria-hidden="true">→</span></strong><span>'+summary+'</span></a>').join('')+'</div></section>';
}
let art;
function draw(){
 art?.disconnect();
 const canvas=$('#linework');
 if(!canvas)return;
 function paint(){
  const {width,height}=canvas.getBoundingClientRect();
  if(!width||!height)return;
  const d=Math.min(devicePixelRatio||1,2);
  canvas.width=width*d;canvas.height=height*d;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.scale(d,d);
  const x=width*(width>655?.83:.92),y=height*.54,r=Math.min(width*.34,238);
  const g=ctx.createLinearGradient(x-r,y-r,x+r,y+r);
  g.addColorStop(0,'#b3c98658');g.addColorStop(.5,'#88bbaaca');g.addColorStop(1,'#d4e9a26d');
  ctx.strokeStyle=g;ctx.lineWidth=.7;
  for(let i=0;i<27;i++){
   ctx.beginPath();
   for(let n=0;n<=520;n++){
    const t=n*Math.PI/260,rad=r*(.55+.15*Math.cos(8*t+i*.09)+.08*Math.sin(16*t)+i*.012);
    const xx=x+Math.cos(t+i*.01)*rad*1.12,yy=y+Math.sin(t+i*.01)*rad*.64;
    if(n)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy);
   }
   ctx.stroke();
  }
 }
 paint();art=new ResizeObserver(paint);art.observe(canvas);
}
function options(list,current,placeholder='全部'){
 return '<option value="">'+placeholder+'</option>'+[...new Set(list)].map(v=>'<option value="'+esc(v)+'"'+(v===current?' selected':'')+'>'+esc(v)+'</option>').join('');
}
function filterBox(page,kind=page){
 const f=state.filters[page]||{};
 return '<section class="panel filters" aria-label="搜索与筛选"><div class="search-line"><input id="query" type="search" aria-label="搜索当前视图" placeholder="搜索名称、品牌、国家或研究笔记" value="'+esc(f.q)+'">'+button('重置','reset')+
 '</div><details class="filter-panel"'+((state.filterPanels[page]??(filtersBy[page].some(key=>f[key])||!phone.matches))?' open':'')+'><summary>筛选条件 <span id="filter-count" class="minor"></span></summary><div class="filter-grid">'+filtersBy[page].map(key=>{
  const values=key==='country'?[...new Set(all(kind).map(r=>value(r.country)))].sort((a,b)=>a.localeCompare(b,'zh-CN')):[...desc[key][1],...(key==='status'?[]:['待确认'])];
  return '<label>'+desc[key][0]+'<select data-filter="'+key+'">'+options(values,f[key])+'</select></label>';
 }).join('')+'</div></details></section>';
}
function updateFilterCount(){
 const node=$('#filter-count');
 if(!node)return;
 const selected=filtersBy[state.page].filter(key=>state.filters[state.page]?.[key]).length;
 node.textContent=selected?'已选 '+selected+' 项':'';
}
function filtered(page,kind=page){
 const f=state.filters[page]||{};
 return all(kind).filter(r=>matches(r,f.q)&&Object.entries(f).every(([k,v])=>k==='q'||!v||value(r[k])===v));
}
const compareBox=r=>'<input type="checkbox" data-pick="'+esc(r.id)+'" aria-label="对比 '+esc(r.name)+'"'+(state.picks.has(r.id)?' checked':'')+'>';
const names={tech:'整理材料、工艺和验证条件，勾选条目后并排比较。',case:'按国家、地区、品牌或包装类型浏览原始来源与案例。',road:'按学习阶段安排研究目标、任务和交付物。',lab:'记录纸样、对照组、验收条件与实际结果。',source:'整理发行机构、监管资料、标准、供应商数据与课程。'};
const results=(n,what,action='')=>'<div class="results"><span class="meta" role="status">'+n+' 条'+what+'</span>'+action+'</div>';
const table=(label,heads,rows,cls='')=>'<div class="panel table-scroll" tabindex="0" aria-label="'+label+'"><table class="'+cls+'"><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
const cells=(...xs)=>'<tr>'+xs.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
function cardPage(r,kind){
 const image=lines(r.image||r.detailImage).map(imageUrl).find(Boolean);
 const visual=kind==='case'?'<div class="card-visual"><strong>'+esc(r.code||value(r.country))+'</strong>'+
   (image?'<img '+imageAttrs(image)+' loading="lazy" alt="'+esc(r.name+'的资料图')+'">':icon(r.packaging==='纸币'?'bank':'box'))+'</div>':'';
 const top=kind==='case'?esc(value(r.country)+' · '+value(r.brand)):kind==='tech'?esc(value(r.category)):esc(value(r.sourceType||r.stage));
 const details=kind==='lab'?'<p><strong>验收标准</strong>　'+esc(value(r.criteria))+'</p><p><strong>试验结果</strong>　'+esc(value(r.result))+'</p>':'';
 return '<article class="card panel">'+visual+'<div class="card-top"><span class="meta">'+top+'</span>'+badge(r.status)+'</div><h3>'+link(r)+'</h3>'+
 '<p>'+esc(value(r.scenario||r.goal||r.notes))+'</p>'+details+
 (kind==='tech'?'<p class="minor">成本 '+esc(value(r.cost))+' · '+esc(value(r.feasible))+'</p>':'')+
 (kind==='lab'?'<p class="minor">计划日期 '+esc(value(r.due))+' · '+esc(value(r.owner))+'</p>':'<div class="pills">'+pill(value(r.category))+(kind==='case'?pill(value(r.packaging)):'')+'</div>')+
 '<footer>'+(['tech','case'].includes(kind)?'<label class="check">'+compareBox(r)+'加入对比</label>':'')+links(lines(r.refs)[0],'原始资料')+
 (kind==='source'?'<span class="minor">核验日期 '+esc(value(r.accessed))+'</span>':'')+'</footer></article>';
}
function listContent(kind){
 const rows=filtered(kind);
 const bar=results(rows.length,labels[kind],['tech','case'].includes(kind)?button('查看对比（'+state.picks.size+'）','open-compare',kind,'small'):'');
 if(!rows.length)return bar+empty('未找到匹配记录','可调整筛选条件或新增条目。');
 if(kind==='tech'&&!phone.matches)return bar+table('技术库，可横向滚动',['对比','技术名称','分类／国家','成本','可实施性','研究状态'],rows.map(r=>cells(compareBox(r),link(r)+'<div class="minor">'+esc(value(r.packaging))+'</div>',esc(value(r.category))+'<div class="minor">'+esc(value(r.country))+'</div>',esc(value(r.cost)),esc(value(r.feasible)),badge(r.status))),'tech-table');
 if(kind==='road')return bar+[...stages,'待确认'].map(stage=>{
  const group=rows.filter(r=>value(r.stage)===stage);
  return group.length?'<section class="panel road-block"><h2>'+stage+'</h2><div>'+group.map(r=>'<div class="results"><div>'+link(r)+'<p class="meta">'+esc(value(r.goal||r.steps))+'</p></div>'+badge(r.status)+'</div>').join('')+'</div></section>':'';
 }).join('');
 return bar+'<div class="cards">'+rows.map(r=>cardPage(r,kind)).join('')+'</div>';
}
function compareContent(){
 const rows=filtered('compare',state.compareKind),picked=[...state.picks].map(find).filter(Boolean);
 return '<section class="panel controls">'+results(rows.length,'候选 · 已选 '+picked.length+'/4',button('清空选择','clear','','small'))+
 (rows.length?'<div class="choices">'+rows.map(r=>'<label class="check">'+compareBox(r)+esc(r.name)+'</label>').join('')+'</div>':'<p class="meta">当前筛选没有候选条目。</p>')+
 '<div class="actions picked">'+picked.map(r=>button(r.name+' ×','remove',r.id,'small')).join('')+'</div></section>'+
 (picked.length<2?empty('还需选择 '+(2-picked.length)+' 条','可从本页、技术库或全球案例加入对比。'):comparison(picked));
}
function comparison(picked){
 if(phone.matches){
  const field=state.compareField;
  return '<section class="panel controls"><label class="field">对比维度<select id="compare-field">'+compFields.map(k=>
   '<option value="'+k+'"'+(k===field?' selected':'')+'>'+desc[k][0]+'</option>').join('')+'</select></label></section>'+
   '<div class="cards">'+picked.map(r=>'<article class="card panel"><h3>'+link(r)+'</h3><p>'+
   (field==='status'?badge(r.status):esc(value(r[field])))+'</p></article>').join('')+'</div>';
 }
 return table('并排技术对比，可横向滚动',['对比维度',...picked.map(r=>link(r))],compFields.map(field=>
  '<tr><th scope="row">'+desc[field][0]+'</th>'+picked.map(r=>'<td>'+(field==='status'?badge(r.status):esc(value(r[field])))+'</td>').join('')+'</tr>'), 'comparison');
}
function todoPage(){
 const items=recommendations().filter(({r,gaps})=>state.todo==='all'||state.todo==='gaps'&&gaps.length||state.todo===r.status);
 const choices=[['all','全部待办'],['gaps','有资料缺口'],['待核验','待核验'],['待试验','待试验']];
 return head(nav.todo[0],'按研究状态与资料缺口自动重算。')+'<div class="panel controls"><label class="field">待办范围<select id="todo-select">'+choices.map(([k,l])=>'<option value="'+k+'"'+(state.todo===k?' selected':'')+'>'+l+'</option>').join('')+'</select></label></div>'+
 results(items.length,'待办')+(items.length?'<div class="cards">'+items.map(({r,step,gaps})=>'<article class="panel card"><div class="card-top">'+pill(labels[r.kind])+badge(r.status)+'</div><h3>'+link(r)+'</h3><p>'+esc(step)+'</p><div class="pills">'+(gaps.length?gaps.map(k=>pill(desc[k][0])).join(''):pill('关键字段已填写'))+'</div><footer>'+button('补充记录','edit',r.id,'small')+'</footer></article>').join('')+'</div>':empty('目前没有匹配的待办','可更改待办范围。'));
}
async function loadVersions(){
 state.versionStatus='正在读取版本…';render();
 try{state.versions=await getVersions();state.versionStatus='';}
 catch(error){state.versionStatus=error.message;}
 if(state.page==='versions')render();
}
function versionsPage(){
 return head('版本记录','查看此浏览器保存的记录、变更说明和历史版本。',button('刷新','versions'))+
 (state.versionStatus?'<p class="notice">'+esc(state.versionStatus)+'</p>':state.versions.length?table('版本记录',['条目','版本','保存时间','变更说明'],state.versions.map(r=>cells(
 '<button type="button" class="record-link" data-act="snapshot" data-arg="'+r.id+':'+r.version+'">'+esc(r.name)+'</button><div class="minor">'+labels[r.kind]+'</div>',
 'v'+r.version,date(r.date),esc(r.summary)))):empty('暂无编辑记录','保存一次实际编辑后即可查看版本。'));
}
function render(){
 const menuOpen=$('#sidebar').classList.contains('open');
 $('#sidebar').innerHTML=navHtml();
 $('#mobile-nav').innerHTML=mobileNav();
 $('#menu').setAttribute('aria-expanded',menuOpen);
 $('#crumb').textContent=nav[state.page][0];
 if(!state.loaded)return;
 const page=state.page;
 let content;
 if(page==='overview')content=overview();
 else if(page==='compare')content=head('技术对比','并排查看 2–4 条技术或案例。')+'<section class="panel controls"><label class="field">候选数据类型<select id="compare-kind">'+options(['技术','案例'],labels[state.compareKind],'请选择').replace('<option value="">请选择</option>','')+'</select></label></section>'+filterBox('compare',state.compareKind)+'<div id="results">'+compareContent()+'</div>';
 else if(page==='todo')content=todoPage();
 else if(page==='versions')content=versionsPage();
 else content=head(nav[page][0],names[page],button('＋ 新增'+labels[page],'new',page))+filterBox(page)+'<div id="results">'+listContent(page)+'</div>';
 $('#main').innerHTML=(state.online?'':'<p class="notice" role="alert">'+esc(state.error)+' 可先浏览预置资料。</p>')+content;
 updateFilterCount();
 hydrateImages($('#main'));
 draw();
}
function redraw(){
 const node=$('#results');
 if(!node)return;
 const focused=document.activeElement?.dataset.pick;
 const scroll=node.querySelector('.choices')?.scrollTop;
 node.innerHTML=state.page==='compare'?compareContent():listContent(state.page);
 if(scroll&&node.querySelector('.choices'))node.querySelector('.choices').scrollTop=scroll;
 updateFilterCount();
 hydrateImages(node);
 if(focused)node.querySelector('[data-pick="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true});
}
function menu(open){
 $('#sidebar').classList.toggle('open',open);$('#overlay').hidden=!open;
 $('#menu').setAttribute('aria-expanded',open);
 $('.workspace').inert=open;
 document.body.classList.toggle('menu-open',open);
 if(open)$('#sidebar a[aria-current]')?.focus();
}
function pageFromHash(){const hash=location.hash.slice(1);return Object.hasOwn(nav,hash)?hash:'overview';}
function go(page,filters){
 if(filters)state.filters[page]=filters;
 state.page=page;
 const hash=page==='overview'?'':'#'+page;
 if(location.hash!==hash)history.pushState(null,'',location.pathname+location.search+hash);
 menu(false);render();window.scrollTo(0,0);$('#main').focus({preventScroll:true});
 if(page==='versions')loadVersions();
}
let toastReset;
function toast(message){
 const node=$('#toast');node.textContent=message;node.hidden=false;
 clearTimeout(toastReset);toastReset=setTimeout(()=>node.hidden=true,4000);
}
function togglePick(id){
 if(state.picks.has(id))state.picks.delete(id);
 else if(state.picks.size>=4){toast('最多可对比 4 条记录。');return false;}
 else state.picks.add(id);
 redraw();return true;
}
function modal(id,title,content){
 const dialog=$('#'+id);
 dialog.innerHTML='<header class="dialog-head"><h2>'+esc(title)+'</h2><button type="button" class="button icon" data-act="close" aria-label="关闭窗口">×</button></header>'+content;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 return dialog;
}
function formField(id,v='',required=false){
 const [label,type]=desc[id];
 const name=' name="'+id+'"';
 let input;
 if(Array.isArray(type))input='<select'+name+(required?' required':'')+'>'+options(type,v,'待确认')+'</select>';
 else if(['area','image','links'].includes(type))input='<textarea'+name+' maxlength="5000" rows="2"'+(type==='area'?'':' placeholder="每行一个链接"')+'>'+esc(v)+'</textarea>';
 else input='<input'+name+' type="'+(type==='date'?'date':'text')+'" maxlength="180" value="'+esc(v)+'"'+(required?' required':'')+'>';
 return '<label class="field'+(['area','image','links'].includes(type)?' wide':'')+'">'+label+(required?'（必填）':'')+input+'</label>'+
 (type==='image'?'<label class="field wide">上传'+label+'<input type="file" name="file-'+id+'" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/avif"><small class="minor">每张不超过 5 MB。也可在上方添加 HTTPS 图片链接。</small></label>':'');
}
let editState;
function edit(kind,r){
 if(!state.online){toast('请启用浏览器存储，再刷新后编辑。');return;}
 editState={kind,r,id:r?.id||crypto.randomUUID()};
 const choices=Object.entries(labels).map(([k,v])=>'<option value="'+k+'"'+(k===kind?' selected':'')+'>'+v+'</option>').join('');
 const dialog=modal('editor',(r?'编辑':'新增')+labels[kind],'<form id="record-form"><div class="dialog-body form-grid"><p class="save-note meta">记录与上传的图片保存在此浏览器。</p>'+
 (!r?'<label class="field">记录类型<select id="editor-kind">'+choices+'</select></label>':'')+
 formField('name',r?.name,true)+formField('status',r?.status||'未开始',true)+fields[kind].map(f=>formField(f,r?.[f])).join('')+
 '<label class="field wide">变更说明<input name="summary" maxlength="240" placeholder="可记录更新了哪些材料或状态"></label></div><footer class="dialog-foot"><span class="form-error" role="alert"></span>'+
 button('取消','close')+'<button type="submit" class="button primary">保存条目</button></footer></form>');
 dialog.querySelector('form').addEventListener('submit',save);
 dialog.querySelector('[name=name]').focus({preventScroll:true});
}
const uploadTypes=['image/png','image/jpeg','image/webp','image/gif','image/avif'];
async function save(event){
 event.preventDefault();
 const form=event.currentTarget,{kind,r,id}=editState,f=new FormData(form);
 const images=new Map();
 const data=Object.fromEntries(['name','status',...fields[kind]].map(k=>[k,String(f.get(k)||'').trim()]));
 data.kind=kind;
 if(r?.code)data.code=r.code;
 const errorNode=form.querySelector('.form-error'),submit=form.querySelector('[type=submit]');
 errorNode.textContent='';
 submit.disabled=true;submit.textContent='正在保存…';form.dataset.saving='1';
 try{
  if(!data.name)throw new Error('请输入记录名称。');
  for(const key of ['refs','video','detailLink','image','detailImage']){
   const type=desc[key][1],parser=type==='image'?imageUrl:safeUrl;
   if(lines(data[key]).some(x=>!parser(x)))throw new Error('请检查'+desc[key][0]+'中的链接。');
   if(type!=='image'||!(key in data))continue;
   const files=f.getAll('file-'+key).filter(x=>x instanceof File&&x.name);
   if(files.length+lines(data[key]).length>12)throw new Error('每类图片最多 12 张。');
   for(const file of files){
    if(file.size>5*1024*1024||!uploadTypes.includes(file.type))throw new Error('图片需使用支持的格式，并且每张不超过 5 MB。');
    data[key]=[...lines(data[key]),stageImage(file,images)].join('\n');
   }
  }
  const saved=await saveRecord(id,data,r?.version||0,String(f.get('summary')||'').trim()||(r?'更新条目':'新增条目'),images);
  const index=state.records.findIndex(x=>x.id===id);
  if(index===-1)state.records.push(saved);else state.records[index]=saved;
  $('#editor').close();render();view(saved);toast('已保存并生成版本记录。');
  if(state.page==='versions')loadVersions();
 }catch(error){errorNode.textContent=error.message;}
 finally{delete form.dataset.saving;submit.disabled=false;submit.textContent='保存条目';}
}
function view(r,snapshot=false){
 if(!r)return;
 const recordFields=fields[r.kind],media=recordFields.filter(k=>desc[k][1]==='image');
 const mediaView=media.map(k=>{
  const urls=lines(r[k]).map(imageUrl).filter(Boolean);
  return '<section><h3>'+desc[k][0]+'</h3>'+ (urls.length?urls.map((x,i)=>'<a '+(x.startsWith('https:')?'href="'+esc(x)+'"':'')+' target="_blank" rel="noopener noreferrer"><img loading="lazy" '+imageAttrs(x)+' alt="'+esc(r.name+' '+desc[k][0]+' '+(i+1))+'"></a>').join(''):'<p class="meta">待确认</p>')+'</section>';
 }).join('');
 const introField=['scenario','goal','notes'].find(k=>r[k]);
 const intro=r[introField];
 const references=['refs','detailLink','video'].filter(k=>recordFields.includes(k));
 const referenceLinks=references.map(k=>links(r[k],k==='refs'?'查看原始资料':desc[k][0])).join('');
 const detail=recordFields.filter(k=>!media.includes(k)&&!references.includes(k)&&k!==introField).map(k=>
  '<div><dt>'+desc[k][0]+'</dt><dd>'+esc(value(r[k]))+'</dd></div>').join('');
 const dialog=modal('detail',r.name+(snapshot?' · v'+r.version:''),'<div class="dialog-body"><div class="pills">'+pill(labels[r.kind])+badge(r.status)+pill(r.version?'v'+r.version:'预置条目')+'</div>'+
 '<p class="meta detail-date">'+date(r.date)+(snapshot?' · '+esc(r.summary):'')+'</p>'+
 (intro?'<section class="detail-intro"><h3>研究摘要</h3><p>'+esc(intro)+'</p></section>':'')+
 (recordFields.includes('verification')?'<p class="verification">核验状态：'+esc(value(r.verification))+'</p>':'')+
 (references.length?'<section class="detail-sources"><h3>来源与图解</h3>'+ (referenceLinks||'<p class="meta">待确认</p>')+'</section>':'')+
 (media.length?'<details class="detail-section"'+(media.some(k=>r[k])?' open':'')+'><summary>样品图与细节图</summary><div class="media-grid">'+mediaView+'</div></details>':'')+
 '<details class="detail-section"'+(phone.matches?'':' open')+'><summary>完整记录</summary><dl class="detail-grid">'+detail+'</dl></details></div><footer class="dialog-foot">'+
 (!snapshot&&['tech','case'].includes(r.kind)?button(state.picks.has(r.id)?'移出对比':'加入对比','detail-pick',r.id):'')+
 (!snapshot&&state.online?button('编辑记录','edit',r.id,'primary'):'')+button('关闭','close')+'</footer>');
 hydrateImages(dialog);
}
function openSearch(){
 const dialog=modal('search','全局搜索','<div class="dialog-body"><input id="global-query" type="search" aria-label="搜索所有研究资料" placeholder="搜索所有研究资料"><div class="search-out" id="search-out"><p class="meta">搜索技术、案例、学习任务、实验和资料。</p></div></div>');
 dialog.querySelector('input').focus();
}
document.addEventListener('error',event=>{
 if(event.target instanceof HTMLImageElement)showImageFallback(event.target);
},true);
document.addEventListener('click',event=>{
 const target=event.target.closest('[data-act]');
 if(!target)return;
 const {act,arg}=target.dataset;
 if(act==='nav'){
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();go(arg);
 }else if(act==='topic'){
  const n=Number(arg);
  if(n===6)go('case',{});else go([0,2].includes(n)?'case':'tech',{category:categories[n]});
 }else if(act==='todo'){state.todo=arg;go('todo');}
 else if(act==='new')edit(arg||(Object.hasOwn(labels,state.page)?state.page:'tech'));
 else if(act==='edit'){const r=find(arg);if(r){if($('#detail').open)$('#detail').close();edit(r.kind,r);}}
 else if(act==='view'){if($('#search').open)$('#search').close();view(find(arg));}
 else if(act==='close'){const dialog=target.closest('dialog');if(!dialog.querySelector('[data-saving]'))dialog.close();}
 else if(act==='search')openSearch();
 else if(act==='reset'){state.filters[state.page]={};render();$('#query')?.focus();}
 else if(act==='open-compare'){state.compareKind=arg;go('compare',{});}
 else if(act==='remove')togglePick(arg);
 else if(act==='clear'){state.picks.clear();redraw();}
 else if(act==='detail-pick'){if(togglePick(arg))target.textContent=state.picks.has(arg)?'移出对比':'加入对比';}
 else if(act==='versions')loadVersions();
 else if(act==='snapshot')view(state.versions.find(r=>r.id+':'+r.version===arg),true);
});
document.addEventListener('input',event=>{
 const input=event.target;
 if(input.id==='query'){(state.filters[state.page]??={}).q=input.value;redraw();}
 if(input.id==='global-query'){
  const q=input.value.trim(),rows=q?state.records.filter(r=>matches(r,q)):[];
  $('#search-out').innerHTML=q?'<p class="meta" role="status">'+rows.length+' 条结果'+(rows.length>30?'，显示前 30 条':'')+'</p>'+rows.slice(0,30).map(r=>link(r,r.name+' · '+labels[r.kind])).join(''):'<p class="meta">搜索技术、案例、学习任务、实验和资料。</p>';
 }
});
document.addEventListener('toggle',event=>{
 if(event.target.matches('.filter-panel')&&event.target.isConnected)state.filterPanels[state.page]=event.target.open;
},true);
document.addEventListener('change',event=>{
 const input=event.target;
 if(input.dataset.filter){(state.filters[state.page]??={})[input.dataset.filter]=input.value;redraw();}
 if(input.dataset.pick&&!togglePick(input.dataset.pick))input.checked=false;
 if(input.id==='todo-select'){state.todo=input.value;render();$('#todo-select').focus();}
 if(input.id==='compare-field'){state.compareField=input.value;redraw();$('#compare-field').focus();}
 if(input.id==='compare-kind'){state.compareKind=input.value==='案例'?'case':'tech';state.filters.compare={};render();$('#compare-kind').focus();}
 if(input.id==='editor-kind')edit(input.value);
});
window.addEventListener('popstate',()=>{state.page=pageFromHash();menu(false);render();if(state.page==='versions')loadVersions();});
$('#mobile-nav').addEventListener('click',event=>{
 if(event.target.closest('#menu'))menu(!$('#sidebar').classList.contains('open'));
});
phone.addEventListener('change',render);
matchMedia('(max-width: 880px)').addEventListener('change',event=>{if(!event.matches)menu(false);});
$('.skip-link').addEventListener('click',event=>{event.preventDefault();$('#main').focus();});
$('#overlay').addEventListener('click',()=>{menu(false);$('#menu').focus();});
$('#editor').addEventListener('cancel',event=>{if($('#record-form')?.dataset.saving)event.preventDefault();});
document.addEventListener('keydown',event=>{
 if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!$('dialog[open]')){event.preventDefault();openSearch();}
 if(event.key==='Escape'&&$('#sidebar').classList.contains('open')){menu(false);$('#menu').focus();}
});
state.page=pageFromHash();render();load();
