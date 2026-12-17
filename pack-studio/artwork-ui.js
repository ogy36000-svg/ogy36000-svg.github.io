"use strict";

const artControls = {"art-x":"x","art-y":"y","art-scale":"scale","art-angle":"angle"};
const artList = element("art-list");
const proofCanvas = element("flat-model");
const proofContext = proofCanvas.getContext("2d");
let editMap;
let gesture;
let pendingTexture = 0;
let alternateProof = false;
let listSignature = "";

function selectArtworkFace(face) {
  mode.value = "face";
  faceChoice.value = face;
  state.flatView = "face";
  faceChoice.dispatchEvent(new Event("change"));
  element("face-editor").open = true;
}

function syncArtNumbers() {
  const art = activeArt();
  for (const [id,key] of Object.entries(artControls)) {
    const control = element(id);
    if (document.activeElement !== control) control.value = art ? Math.round(art.transform[key]*10)/10 : "";
  }
}

function syncArtworkUI() {
  const face = faceChoice.value;
  const editingFace = state.flatView === "face";
  const editingObjects = mode.value === "face";
  const art = activeArt();
  element("edit-face-view").setAttribute("aria-pressed",String(editingFace));
  element("edit-net-view").setAttribute("aria-pressed",String(!editingFace));
  element("edit-face-label").hidden = !editingFace;
  element("edit-face-select").value = face;
  element("flat-guide").textContent = editingFace
    ? art ? "拖图移动 · 四角缩放 · 上方手柄旋转" : "选择盒面后导入设计稿。也可将文件拖到画布。"
    : "点击盒面，放大编辑该面。";
  const selected = activeArtIndex();
  const stack = artStack();
  artList.hidden = !stack.length || !editingObjects;
  element("art-fields").hidden = !art || !editingObjects;
  element("art-order").hidden = stack.length < 2 || !editingObjects;
  element("art-up").disabled = selected >= stack.length-1;
  element("art-down").disabled = selected <= 0;
  element("flat-transform").hidden = !editingFace || !art;
  const signature = JSON.stringify([face,selected,stack.map(item=>item.filename)]);
  if (signature!==listSignature) {
    listSignature = signature;
    artList.replaceChildren(...stack.map((item,index) => {
    const button=document.createElement("button");
    button.type="button";
    button.className="art-layer";
    button.textContent=item.filename;
    button.title=item.filename;
    button.setAttribute("aria-pressed",String(index===selected));
    button.addEventListener("click",()=>selectLayer(index,true));
    return button;
    }).reverse());
  }
  syncArtNumbers();
}

function selectLayer(index, openEditor = false) {
  state.artSelection[faceChoice.value] = index;
  if (openEditor) {
    state.flatView = "face";
    state.work = "2d";
    stopSpin();
  }
  sync();
  if (openEditor) {
    element("face-editor").open = true;
    flat.focus({preventScroll:true});
  }
  schedule();
}

function adjustArt(face, art, updates, commit = false) {
  if (!artStack(face).includes(art)) return;
  art.transform = PackArtwork.transform({...art.transform,...updates});
  syncArtNumbers();
  if (commit) {
    rebuildTextures(face);
    queueSave();
    return;
  }
  if (!pendingTexture) pendingTexture = requestAnimationFrame(() => {
    pendingTexture = 0;
    rebuildTextures(face);
  });
}

for (const [id,key] of Object.entries(artControls)) {
  const control=element(id);
  control.addEventListener("change",() => {
    const art = activeArt();
    if (!art) return;
    const next = numberField(control,art.transform[key]);
    control.value = next;
    adjustArt(faceChoice.value,art,{[key]:next},true);
  });
}

for (const [id,walk] of [["art-up",1],["art-down",-1]]) {
  element(id).addEventListener("click",() => {
    const stack=artStack(), index=activeArtIndex(), next=index+walk;
    if (next<0 || next>=stack.length) return;
    [stack[index],stack[next]]=[stack[next],stack[index]];
    selectLayer(next);
    rebuildTextures(faceChoice.value);
    queueSave();
  });
}

for (const [id,changes] of [
  ["art-fit",()=>({...PackArtwork.defaults,fit:"contain"})],
  ["art-fill",()=>({...PackArtwork.defaults,fit:"cover"})],
  ["art-rotate",art=>({angle:PackArtwork.degrees(art.transform.angle+90)})],
  ["art-reset",()=>PackArtwork.defaults]
]) {
  element(id).addEventListener("click",() => {
    const art=activeArt();
    if (art) adjustArt(faceChoice.value,art,changes(art),true);
  });
}

for (const [id,view] of [["edit-face-view","face"],["edit-net-view","net"]]) {
  element(id).addEventListener("click",() => {
    state.flatView=view;
    if (view === "face") mode.value="face";
    sync();
    schedule();
  });
}

element("edit-face-select").addEventListener("change",event=>selectArtworkFace(event.target.value));
element("flat-import").addEventListener("click",()=>picker.click());
element("proof-angle").addEventListener("click",()=>{ alternateProof=!alternateProof; schedule(); });

function proofView(face) {
  const shift = alternateProof ? -.36 : .38;
  const yaw = {front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2,top:0,bottom:0}[face] + shift;
  const pitch = face==="bottom" ? -.84 : face==="top" ? .89 : .40;
  return {yaw,pitch,zoom:.86,grid:false,shadow:true};
}

function selectionGeometry(art, face, ratio) {
  const p=PackArtwork.placement(art,face.width,face.height);
  const pos=(x,y)=>PackArtwork.localToPage(x,y,p,face.left,face.top);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>pos(x*p.width/2,y*p.height/2));
  return {p,corners,anchor:pos(0,-p.height/2),rotate:pos(0,-p.height/2-24*ratio),
    center:pos(0,0)};
}

function drawSelection(context, art, face, ratio) {
  const {corners,anchor,rotate} = selectionGeometry(art,face,ratio);
  context.save();
  context.lineWidth=1.3*ratio;
  context.strokeStyle="#d9f4a1";
  context.fillStyle="#26321e";
  context.beginPath();
  context.moveTo(...corners[0]);
  for (const corner of corners.slice(1)) context.lineTo(...corner);
  context.closePath();
  context.moveTo(...anchor);
  context.lineTo(...rotate);
  context.stroke();
  for (const [x,y] of corners) {
    context.fillRect(x-4*ratio,y-4*ratio,8*ratio,8*ratio);
    context.strokeRect(x-4*ratio,y-4*ratio,8*ratio,8*ratio);
  }
  context.beginPath();
  context.arc(rotate[0],rotate[1],5*ratio,0,Math.PI*2);
  context.fill();
  context.stroke();
  context.restore();
}

function drawFlatPreview() {
  const box = flat.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const ratio = Math.min(2,window.devicePixelRatio||1);
  const width = Math.round(box.width*ratio), height=Math.round(box.height*ratio);
  if (flat.width!==width) flat.width=width;
  if (flat.height!==height) flat.height=height;
  const ctx=flat.getContext("2d");
  ctx.clearRect(0,0,width,height);
  const key=faceChoice.value;
  const shape=currentShape();
  if (state.flatView==="net") {
    const grid=template(shape);
    const scale=Math.min(width/grid.width,height/grid.height)*.94;
    const left=(width-grid.width*scale)/2, top=(height-grid.height*scale)/2;
    paintFlat(ctx,grid,scale,left,top,true);
    editMap={grid,scale,left,top,ratio};
  } else {
    const [faceW,faceH]=sizes(shape)[key];
    const scale=Math.min(width*.76/faceW,height*.68/faceH);
    const w=faceW*scale,h=faceH*scale;
    const left=(width-w)/2,top=(height-h)/2;
    editMap={key,left,top,width:w,height:h,ratio};
    const art=activeArt(key);
    if (art) {
      ctx.globalAlpha=.22;
      PackArtwork.draw(ctx,art,w,h,left,top);
      ctx.globalAlpha=1;
    }
    ctx.drawImage(textures[key],left,top,w,h);
    ctx.strokeStyle="#e1e8da";
    ctx.lineWidth=ratio;
    ctx.strokeRect(left,top,w,h);
    if (art) drawSelection(ctx,art,editMap,ratio);
  }
  if (proofContext && proofCanvas.getBoundingClientRect().width) {
    draw(proofCanvas,proofContext,shape,state.material,proofView(key),textures);
  }
}

function cursorPosition(event) {
  const bounds=flat.getBoundingClientRect();
  return [(event.clientX-bounds.left)*flat.width/bounds.width,(event.clientY-bounds.top)*flat.height/bounds.height];
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

function actionAt(point, map) {
  if (!map || !map.key) return null;
  const selected=activeArt(map.key);
  const inside = [point[0]-map.left,point[1]-map.top];
  if (selected) {
    const geometry=selectionGeometry(selected,map,map.ratio);
    if (distance(point,geometry.rotate)<15*map.ratio) return {type:"rotate",art:selected};
    if (geometry.corners.some(p=>distance(point,p)<13*map.ratio)) return {type:"scale",art:selected};
  }
  const stack=artStack(map.key);
  for (let index=stack.length-1;index>=0;index--) {
    const art=stack[index];
    if (PackArtwork.hit(...inside,PackArtwork.placement(art,map.width,map.height))) return {type:"move",art,index};
  }
  return null;
}

flat.addEventListener("pointerdown",event=>{
  if (event.button!==0 || !event.isPrimary || !editMap) return;
  const position=cursorPosition(event);
  if (editMap.grid) {
    const {grid,scale,left,top}=editMap;
    const x=(position[0]-left)/scale,y=(position[1]-top)/scale;
    for (const [face,[px,py,w,h]] of Object.entries(grid.faces)) {
      if (x>=px && x<px+w && y>=py && y<py+h) {
        selectArtworkFace(face);
        break;
      }
    }
    return;
  }
  const action=actionAt(position,editMap);
  if (!action) return;
  if (Number.isInteger(action.index) && action.index!==activeArtIndex()) selectLayer(action.index);
  const {center}=selectionGeometry(action.art,editMap,editMap.ratio);
  gesture={id:event.pointerId,map:editMap,position,center,action,start:{...action.art.transform},moved:false};
  flat.setPointerCapture(event.pointerId);
  flat.focus({preventScroll:true});
  event.preventDefault();
});

flat.addEventListener("pointermove",event=>{
  const position=cursorPosition(event);
  if (!gesture || gesture.id!==event.pointerId) {
    flat.dataset.cursor=actionAt(position,editMap)?.type || "";
    return;
  }
  const {start,center,position:origin,map,action}=gesture;
  let updates;
  if (action.type==="move") {
    updates={x:start.x+(position[0]-origin[0])*100/map.width,
      y:start.y+(position[1]-origin[1])*100/map.height};
  } else if (action.type==="scale") {
    updates={scale:start.scale*distance(position,center)/Math.max(1,distance(origin,center))};
  } else {
    const angle = p => Math.atan2(p[1]-center[1],p[0]-center[0]);
    updates={angle:PackArtwork.degrees(start.angle+(angle(position)-angle(origin))*180/Math.PI)};
  }
  gesture.moved=true;
  adjustArt(map.key,action.art,updates);
});

function finishGesture(event) {
  if (gesture?.id!==event.pointerId) return;
  const {map,action,moved}=gesture;
  gesture=null;
  if (moved) adjustArt(map.key,action.art,{},true);
}

flat.addEventListener("pointerup",finishGesture);
flat.addEventListener("pointercancel",finishGesture);
flat.addEventListener("lostpointercapture",finishGesture);

flat.addEventListener("keydown",event=>{
  if (state.flatView!=="face" || !activeArt()) return;
  const art=activeArt();
  const {x,y,scale,angle}=art.transform;
  const step=event.shiftKey ? 5 : .5;
  const changes={
    ArrowLeft:{x:x-step},ArrowRight:{x:x+step},ArrowUp:{y:y-step},ArrowDown:{y:y+step},
    "+":{scale:scale*1.1},"=":{scale:scale*1.1},"-":{scale:scale/1.1},
    r:{angle:PackArtwork.degrees(angle+90)}
  }[event.key];
  if (!changes) return;
  event.preventDefault();
  adjustArt(faceChoice.value,art,changes,true);
});

for (const event of ["dragover","drop"]) flat.addEventListener(event, e=>{
  if (!e.dataTransfer.types.includes("Files")) return;
  e.preventDefault();
  if (event==="drop") importArtwork(e.dataTransfer.files[0]);
});

syncArtworkUI();
