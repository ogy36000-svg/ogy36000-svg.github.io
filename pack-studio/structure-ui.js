"use strict";

const structureNames = {
  thickness:"实测板厚", bleed:"外围出血", allowanceW:"宽向补偿", allowanceD:"深向补偿", allowanceH:"高向补偿",
  glue:"胶舌宽", tuck:"插舌长", slot:"开槽宽", clearance:"闭合间隙", lidHeight:"盖壁高",
  lidFit:"套盖单边余量", windowW:"窗口宽", windowH:"窗口高"
};
const modelAliases = {
  carton:"双插盒 反插 反向直插 折叠纸盒", straight:"双插盒 正插 同向插", window:"双插盒 开窗 反向",
  sleeve:"抽屉外套 纸套 腰封", shipping:"0201 RSC 对口箱 快递箱", overlap:"0203 FOL 搭口箱",
  mailer:"飞机盒 邮寄箱 连盖", tray:"托盘 内托 浅盘", rigid:"天地盖 礼品盒 盖底"
};
const dieStage = element("die-stage");
const diePreview = element("die-preview");
const cfgFields = element("structure-fields");
const basisControl = element("structure-basis");
const dieTitle = element("die-title");
const dieSize = element("die-size");
const structureStatus = element("structure-status");
let structureCache = {key:"",sheet:null,error:""};
let activeStructureFields = "";
let structureZoom = 1;

function getStructure(shape = currentShape()) {
  const key = JSON.stringify([shape.kind, shape.inputSize, shape.spec]);
  if (structureCache.key === key) return structureCache;
  try {
    structureCache = {key,sheet:PackStructures.sheet(shape.kind,shape.inputSize,shape.spec),error:""};
  } catch (error) {
    structureCache = {key,sheet:null,error:error.message};
  }
  return structureCache;
}

function updateStructureField(name,value) {
  const key = state.shape;
  state.structure[key] = {...state.structure[key],[name]:value};
  revision++;
  sync();
  rebuildTextures();
  queueSave();
}

function addStructureControl(name) {
  const label = document.createElement("label");
  label.textContent = structureNames[name] + " mm";
  const input = document.createElement("input");
  const [min,max] = PackStructures.limits[name];
  input.type = "number";
  input.min = min;
  input.max = max;
  input.step = ".001";
  input.dataset.structure = name;
  input.inputMode = "decimal";
  input.addEventListener("change", ()=>{
    const value = input.valueAsNumber;
    if (!Number.isFinite(value)) {
      input.value = currentShape().spec[name];
      return;
    }
    input.value = clamp(value,min,max);
    updateStructureField(name,input.valueAsNumber);
  });
  label.append(input);
  return label;
}

function syncStructure(shape = currentShape()) {
  dieStage.hidden = state.work !== "die";
  syncOpening(shape);
  element("shape-name").textContent = shape.name;
  element("shape-note").textContent = shape.note;
  basisControl.value = shape.spec.basis;
  const useAllowance = shape.spec.basis !== "score";
  const fields = [...PackStructures.inputKeys.filter(name=>useAllowance || !name.startsWith("allowance")), ...PackStructures.extraKeys[shape.kind]];
  const layout = fields.join("|");
  if (activeStructureFields !== layout) {
    activeStructureFields=layout;
    cfgFields.replaceChildren(...fields.map(addStructureControl));
  }
  for (const input of cfgFields.querySelectorAll("input")) {
    if (document.activeElement !== input) input.value = shape.spec[input.dataset.structure];
  }
  element("structure-calibration").textContent = useAllowance
    ? (shape.spec.basis === "inner" ? "制造尺寸 = 内尺寸 + 工厂补偿。" : "制造尺寸 = 外尺寸 − 工厂补偿。") + "补偿填每轴总值；板厚用于校验和套盖配合。"
    : "按压线中心距直接制图。板厚用于校验和套盖配合。";
  const {sheet,error} = getStructure(shape);
  const errors = error || sheet?.errors.join(" ");
  const messages = errors || sheet?.warnings.join(" ") || "";
  structureStatus.textContent = messages;
  structureStatus.classList.toggle("invalid",Boolean(errors));
  if (dieStage.hidden) return;
  dieTitle.textContent = shape.name;
  dieSize.textContent = sheet ? "压线中心距 " + sheet.score.join(" × ") + " mm · " + sheet.pieces.length + " 片" : "";
  if (diePreview.dataset.version === structureCache.key) return;
  diePreview.dataset.version = structureCache.key;
  if (sheet && !errors) {
    diePreview.innerHTML = PackDieline.svg(sheet,true);
  } else {
    diePreview.textContent = errors || "请检查刀线参数。";
  }
}

function prepareStructureExport() {
  const {sheet,error} = getStructure();
  const invalid = error || sheet?.errors.join(" ");
  for (const format of ["svg","pdf","dxf"]) element("save-"+format).disabled=Boolean(invalid);
  element("dieline-note").textContent = invalid || "SVG/PDF 包含外围出血参考。DXF 为毫米制，只包含裁切与压痕。批量上机前用同批纸板试切、压线并复核成盒。";
}

basisControl.addEventListener("change",()=>updateStructureField("basis",basisControl.value));

for (const [format,mime] of [["svg","image/svg+xml"],["pdf","application/pdf"],["dxf","application/dxf"]]) {
  element("save-"+format).addEventListener("click",()=>{
    const {sheet,error} = getStructure();
    if (!sheet || error || sheet.errors.length) return;
    const blob = new Blob([PackDieline[format](sheet)],{type:mime});
    saveFile(blob,filename("-structure."+format));
    toast("已导出 1:1 "+format.toUpperCase());
  });
}

const catalogImages = new Map();

function catalogPreview(key,model) {
  if (catalogImages.has(key)) return catalogImages.get(key);
  const shape={...model,kind:key,spec:PackStructures.settings(key,model.size),opening:key==="mailer"?55:0};
  const facePaint = {
    carton:["#e9efe2","#839d76"],straight:["#eae5f6","#9a8ab1"],window:["#f0e1d8","#b97e6c"],
    sleeve:["#e7eddf","#7b9b76"],shipping:["#e4c6a4","#af8961"],overlap:["#ead8b9","#aa8165"],
    mailer:["#dbe8dd","#7caa92"],tray:["#f2e6d6","#b1806d"],rigid:["#e6e4f0","#8c85ae"]
  };
  const [paper,ink]=facePaint[key];
  const textures=Object.fromEntries(Object.entries(PackRender.sizes(shape)).map(([face,[w,h]])=>{
    const density=320/Math.max(w,h);
    const image=makeCanvas(Math.max(1,Math.round(w*density)),Math.max(1,Math.round(h*density)));
    const ctx=image.getContext("2d");
    const width=image.width,height=image.height;
    ctx.fillStyle=paper;
    ctx.fillRect(0,0,width,height);
    if (["front","top","right"].includes(face)) {
      ctx.fillStyle=ink;
      const line=Math.max(2,Math.min(width,height)*.035);
      if (face==="front") {
        for (const [y,length] of [[.18,.50],[.25,.31],[.82,.43]]) ctx.fillRect(width*.12,height*y,width*length,line);
        ctx.fillRect(width*.12,height*.49,width*.76,line);
      } else if (face==="top") {
        ctx.strokeStyle=ink;
        ctx.lineWidth=line;
        ctx.strokeRect(width*.30,height*.31,width*.40,height*.38);
      } else {
        ctx.fillRect(width*.19,height*.70,width*.44,line);
      }
    }
    return [face,image];
  }));
  const card=makeCanvas(320,190);
  card.setAttribute("aria-hidden","true");
  const pitch=key==="tray"||key==="sleeve" ? .62 : key==="mailer"?.56:.38;
  PackRender.draw(card,card.getContext("2d"),shape,"matte",{yaw:.58,pitch,zoom:key==="mailer"?1: .95,grid:false,shadow:true},textures,{width:320,height:190});
  catalogImages.set(key,card);
  return card;
}

function catalogRender() {
  const query = element("catalog-search").value.trim().toLowerCase();
  const family = element("catalog-family").value;
  const cards = [];
  for (const [key,model] of Object.entries(shapes)) {
    if ((family && family!==model.family) || ![model.name,model.family,modelAliases[key]].join(" ").toLowerCase().includes(query)) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "catalog-card";
    button.setAttribute("aria-pressed",String(state.shape===key));
    const thumb = document.createElement("span");
    thumb.className = "catalog-thumb";
    thumb.ariaHidden = "true";
    thumb.append(catalogPreview(key,model));
    const title = document.createElement("strong");
    title.textContent = model.name;
    const detail = document.createElement("small");
    detail.textContent = model.family+" · "+model.size.join(" × ")+" mm";
    button.append(thumb,title,detail);
    button.addEventListener("click",()=>{
      selectShape(key);
      element("catalog-dialog").close();
      if (window.matchMedia("(max-width:760px)").matches && state.work==="die") dieStage.scrollIntoView({block:"nearest"});
    });
    cards.push(button);
  }
  element("catalog-list").replaceChildren(...(cards.length ? cards : ["没有匹配的盒型。"]));
}

for (const id of ["catalog-search","catalog-family"]) element(id).addEventListener("input",catalogRender);
element("open-catalog").addEventListener("click",()=>{
  catalogRender();
  element("catalog-dialog").showModal();
});
element("die-fit").addEventListener("click",()=>{
  structureZoom=1;
  diePreview.style.removeProperty("--zoom");
  element("die-scroll").scrollTo(0,0);
});
element("die-zoom").addEventListener("click",()=>{
  structureZoom=structureZoom>=4 ? 1 : structureZoom*1.5;
  diePreview.style.setProperty("--zoom",structureZoom);
});

const lidControl=element("lid-opening");
const openingControl=element("opening-control");
function syncOpening(shape) {
  openingControl.hidden=shape.kind!=="mailer";
  lidControl.value=state.opening;
  element("opening-value").textContent=state.opening+"°";
}
lidControl.addEventListener("input",()=>{
  state.opening=Number(lidControl.value);
  element("opening-value").textContent=state.opening+"°";
  schedule();
});

const factoryInput=element("factory-file");
const factoryPreview=element("factory-preview");
const factoryInfo=element("factory-info");
const factoryDownload=element("download-factory");
let factoryFile;
let factoryRevision=0;
element("open-factory").addEventListener("click",()=>element("factory-dialog").showModal());
element("pick-factory").addEventListener("click",()=>factoryInput.click());
factoryDownload.addEventListener("click",()=>{
  if (factoryFile) saveFile(factoryFile,factoryFile.name);
});
factoryInput.addEventListener("change",async()=>{
  const file=factoryInput.files[0];
  factoryInput.value="";
  if (!file) return;
  const request=++factoryRevision;
  factoryFile=file;
  factoryDownload.disabled=false;
  factoryPreview.hidden=true;
  factoryInfo.textContent="正在读取 DXF…";
  try {
    if (file.size>3*1024*1024) throw new Error("浏览器预览支持 3 MB 以内的文件。");
    const result=PackFactory.parse(await file.text());
    if (request!==factoryRevision) return;
    const [x,y,right,top]=result.bounds;
    const extent=result.unit ? "范围 "+PackStructures.n((right-x)*result.unit[1])+" × "+PackStructures.n((top-y)*result.unit[1])+" mm，原始单位 "+result.unit[0] : "文件未声明可识别的单位";
    const layers=new Set(result.shapes.map(shape=>shape.layer)).size;
    const skipped=[...result.skipped].map(([type,count])=>type+" "+count).join("、");
    factoryInfo.textContent=file.name+" · "+extent+" · "+layers+" 个图层"+(skipped ? "。预览略过 "+skipped+"。" : "。")+
      "蓝色为裁切层，红色为压痕层，灰色为其他图层。";
    factoryPreview.innerHTML=PackFactory.preview(result);
    factoryPreview.hidden=false;
  } catch (error) {
    if (request===factoryRevision) factoryInfo.textContent=error.message+" 原文件仍可下载。";
  }
});
syncStructure();
