"use strict";

const {names, shapes, finishes, angles, sizes, template, draw, clamp} = PackRender;
const element = id => document.getElementById(id);
const canvas = element("model");
const context = canvas.getContext("2d");
const stage = element("stage");
const mode = element("art-mode");
const faceChoice = element("face");
const picker = element("file");
const dropZone = element("drop-zone");
const exportButton = element("export");
const flat = element("flat");
const flatStage = element("flat-stage");
const state = {shape: "carton", material: "matte", example: true, artwork: {}, artSelection:{}, flatView:"face", view: "perspective", yaw: angles.perspective[0], pitch: angles.perspective[1], zoom: 1, dimensions: {}, faceStyles: {}, structure: {}, opening: 0, work: "3d"};
const dimensionFields = ["dim-w", "dim-d", "dim-h"].map(element);
const styleDefaults = {color: "", text: "", textColor: "#202020", textX: 50, textY: 50, textSize: 14};
const fields = {"face-color": "color", "face-text": "text", "text-color": "textColor", "text-x": "textX", "text-y": "textY", "text-size": "textSize"};
const currentShape = () => {
  const model = shapes[state.shape];
  const inputSize = state.dimensions[state.shape] || model.size;
  const spec = PackStructures.settings(state.shape,inputSize,state.structure[state.shape]);
  const score = PackStructures.dimensions(inputSize,spec);
  return {...model, inputSize, size: score.map(value=>Math.max(8,value)), kind:state.shape, spec, opening:state.opening};
};
const faceStyle = key => ({...styleDefaults, ...state.faceStyles[key]});
let spin = 0;
let saveTimer;
let restoring = false;
let textures = {};
let frame = 0;
let revision = 0;
let toastTimer;
let drag;

function makeCanvas(w, h) {
  const result = document.createElement("canvas");
  result.width = w;
  result.height = h;
  return result;
}

function notice(text = "") {
  const node = element("art-message");
  node.textContent = text;
  node.hidden = !text;
}

function toast(text) {
  const node = document.querySelector("dialog[open] .dialog-status") || element("toast");
  clearTimeout(toastTimer);
  for (const previous of document.querySelectorAll(".dialog-status, #toast")) previous.hidden = true;
  node.textContent = text;
  node.hidden = false;
  toastTimer = setTimeout(() => { node.hidden = true; }, 2600);
}

function drawExample(ctx, face, w, h) {
  const front = face === "front";
  const top = face === "top";
  const wide = w > h * 1.3;
  const ink = "#23194f";
  const paper = "#dcebaf";
  const short = Math.min(w, h);
  const gradient = ctx.createLinearGradient(0, 0, w, h);
  gradient.addColorStop(0, front ? "#b0a1ff" : top ? "#aa9afa" : "#8173ed");
  gradient.addColorStop(1, front ? "#8776ea" : top ? "#7162dc" : "#5044ae");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  function text(word, x, y, scale, color = ink, weight = 800, mono = false, limit = .86) {
    ctx.fillStyle = color;
    ctx.font = weight + " " + Math.round(scale) + "px " + (mono ? "monospace" : "system-ui, sans-serif");
    ctx.fillText(word, w * x, h * y, Math.min(limit, .96 - x) * w);
  }
  function rule(y, color, x2 = .91) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, short * .003);
    ctx.beginPath();
    ctx.moveTo(.08 * w, y * h);
    ctx.lineTo(x2 * w, y * h);
    ctx.stroke();
  }
  function planet(x, y, radius) {
    ctx.save();
    ctx.translate(w * x, h * y);
    ctx.fillStyle = "#d1ee77";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = -13; i <= 13; i++) {
      const offset = i * radius * .092;
      ctx.strokeStyle = i % 3 === 0 ? "#2f225982" : "#51437c59";
      ctx.lineWidth = Math.max(.9, radius * .012);
      ctx.beginPath();
      ctx.moveTo(-1.32 * radius, offset + .48 * radius);
      ctx.bezierCurveTo(-.32 * radius, offset - .27 * radius, .32 * radius, offset + .27 * radius, 1.52 * radius, offset - .62 * radius);
      ctx.stroke();
    }
    ctx.restore();
    for (const [major, minor, tilt, color] of [[1.51,.30,-.49,"#21164f"],[1.66,.45,-.33,"#f1fdb6"],[1.78,.56,-.19,"#f1fdb696"]]) {
      ctx.lineWidth = Math.max(1, radius * .012);
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * major, radius * minor, tilt, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#342460";
    for (const [px, py, size] of [[1.27,-.55,.067],[-1.30,.40,.044],[.86,.69,.038]]) {
      ctx.beginPath();
      ctx.arc(radius * px, radius * py, radius * size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (front) {
    text("NIGHT SHIFT COFFEE", .08, .084, short * .060, ink, 700, true);
    rule(.102, "#2d246b6d");
    const title = Math.min(w * .194, h * .229);
    text("AFTER", .075, wide ? .41 : .274, title, ink, 900);
    text("HOURS.", .075, wide ? .66 : .423, title, ink, 900);
    planet(wide ? .74 : .51, wide ? .53 : .650, Math.min(w * .30, h * (wide ? .235 : .178)));
    rule(.864, "#2d246b77");
    text("01 / MIDNIGHT BLEND", .08, .932, short * .058, ink, 700, true, .64);
    text("250 G", .765, .932, short * .057, ink, 700, true);
  } else if (top) {
    text("AH.", .08, .65, short * .45, ink, 900);
    planet(.73, .49, short * .218);
    rule(.81, "#2d246b7a");
    text("ROASTED AFTER DARK", .08, .925, short * .091, ink, 700, true);
  } else if (face === "left" || face === "right") {
    text("AFTER HOURS", .105, .146, short * .099, paper, 800, true);
    rule(.184, "#e3efb774");
    text("ROAST / 01", .105, .278, short * .087, paper, 700, true);
    text("MIDNIGHT", .105, .347, short * .110, paper, 700, true);
    text("BLEND", .105, .413, short * .110, paper, 700, true);
    planet(.47, .575, short * .214);
    ctx.fillStyle = paper;
    ctx.fillRect(w * .105, h * .741, w * .77, h * .143);
    ctx.fillStyle = ink;
    for (let i = 0, x = .135; x < .814; i++) {
      const bar = .008 + ((i * 19) % 7) * .0027;
      ctx.fillRect(w * x, h * .76, w * bar, h * .063);
      x += bar + .011 + ((i * 5) % 4) * .003;
    }
    text("0 2411 0150", .137, .861, short * .070, ink, 700, true);
  } else {
    text("AFTER", .08, .31, short * .19, paper, 900);
    text("HOURS.", .08, .465, short * .19, paper, 900);
    for (let line = 0; line < 6; line++) rule(.55 + .039 * line, "#e3efb785", line % 3 === 0 ? .64 : .86);
    text("NIGHT SHIFT COFFEE", .08, .92, short * .071, paper, 700, true);
  }
}

function rebuildTextures(onlyFace) {
  if (!context) return;
  const finish = finishes[state.material];
  const next = onlyFace ? {...textures} : {};
  for (const [key, [width, height]] of Object.entries(sizes(currentShape()))) {
    if (onlyFace && key !== onlyFace) continue;
    const density = 1600 / Math.max(width, height);
    const face = makeCanvas(Math.round(width * density), Math.round(height * density));
    const {width: w, height: h} = face;
    const ctx = face.getContext("2d");
    const style = faceStyle(key);
    ctx.fillStyle = style.color || finish.stock;
    ctx.fillRect(0, 0, w, h);
    if (state.example && !style.color) drawExample(ctx, key, w, h);
    for (const object of state.artwork[key] || []) PackArtwork.draw(ctx,object,w,h);
    if (style.text) {
      ctx.fillStyle = style.textColor;
      ctx.font = "700 " + Math.max(1, Math.round(Math.min(w, h) * style.textSize / 100)) + "px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(style.text, w * style.textX / 100, h * style.textY / 100, w * .97);
    }
    if (finish.tint) {
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = finish.tint;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      let seed = w * h;
      for (let i = 0; i < 1250; i++) {
        seed = (1664525 * seed + 1013904223) >>> 0;
        const x = (seed / 4294967296) * w;
        seed = (1664525 * seed + 1013904223) >>> 0;
        const y = (seed / 4294967296) * h;
        ctx.fillStyle = i % 2 ? "#321c1240" : "#fff5d53f";
        ctx.fillRect(x, y, 2 + (i % 4), 1 + (i % 2));
      }
    }
    next[key] = face;
  }
  textures = next;
  schedule();
}

function renderNow() {
  if (!context || !textures.front) return;
  if (state.work === "die") return;
  if (state.work === "2d") {
    drawFlatPreview();
    return;
  }
  draw(canvas, context, currentShape(), state.material, state, textures);
}

function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    renderNow();
  });
}

const maxArtworkCount = 24;
const maxArtworkBytes = 100 * 1024 * 1024;

function artStack(face = faceChoice.value) {
  return state.artwork[face] || [];
}

function activeArtIndex(face = faceChoice.value) {
  const count = artStack(face).length;
  return count ? clamp(state.artSelection[face] ?? count - 1,0,count - 1) : -1;
}

function activeArt(face = faceChoice.value) {
  return artStack(face)[activeArtIndex(face)];
}

function allArtwork(artwork) {
  return Object.values(artwork).flat();
}

function currentArt() {
  const all = allArtwork(state.artwork);
  const isNet = mode.value === "net";
  return {isNet,current:isNet ? [...all].reverse().find(art=>art.net) : activeArt()};
}

function pressed(key, value) {
  for (const control of document.querySelectorAll("[data-" + key + "]")) {
    control.setAttribute("aria-pressed", String(control.dataset[key] === value));
  }
}

function sync() {
  const shape = currentShape();
  pressed("shape", state.shape);
  pressed("work", state.work);
  stage.hidden = state.work !== "3d";
  flatStage.hidden = state.work !== "2d";
  document.querySelector(".workbench").classList.toggle("editing-artwork",state.work==="2d");
  element("view-controls").hidden = state.work !== "3d";
  dimensionFields.forEach((field, index) => { if (document.activeElement !== field) field.value = shape.inputSize[index]; });
  syncFaceFields();
  if (typeof syncArtworkUI === "function") syncArtworkUI();
  pressed("material", state.material);
  pressed("view", state.view);
  element("dimensions").textContent = shape.inputSize.join(" × ") + " mm";
  if (typeof syncStructure === "function") syncStructure(shape);
  element("zoom-value").textContent = Math.round(state.zoom * 100) + "%";
  element("zoom-out").disabled = state.zoom === .5;
  element("zoom-in").disabled = state.zoom === 1.75;
  const {isNet, current} = currentArt();
  const grid = template(shape);
  element("face-select").hidden = isNet;
  element("net-size").hidden = !isNet;
  const scale = Math.min(1, 4400 / Math.max(grid.width, grid.height));
  element("net-size").textContent = Math.ceil(grid.width * scale) + " × " + Math.ceil(grid.height * scale) + " px";
  element("drop-title").textContent = isNet && current ? "添加一张六面图稿" : "选择或拖入设计稿";
  const filename = current?.filename || (state.example ? "AFTER HOURS · 示例图稿" : "此处尚未贴图");
  element("art-filename").textContent = filename;
  element("art-filename").title = filename;
  element("remove-art").hidden = !current;
  const faces = Object.values(state.artwork).filter(items=>items.length).length;
  element("project-label").textContent = state.example ? "示例图稿" : "已贴图 " + faces + " / 6 面";
}

function useView(view, resetZoom = false) {
  [state.yaw, state.pitch] = angles[view];
  state.view = view;
  if (resetZoom) state.zoom = 1;
  sync();
  queueSave();
  schedule();
}

function zoom(factor) {
  state.zoom = clamp(state.zoom * factor, .5, 1.75);
  sync();
  queueSave();
  schedule();
}

function rotate(horizontal, vertical) {
  state.yaw = (state.yaw + horizontal) % (2 * Math.PI);
  state.pitch = clamp(state.pitch + vertical, -Math.PI / 2, Math.PI / 2);
  state.view = "";
  sync();
  queueSave();
  schedule();
}

function selectShape(key) {
  if (state.shape === key) return;
  revision++;
  state.shape = key;
  state.opening = 0;
  notice();
  sync();
  rebuildTextures();
  queueSave();
}
for (const button of document.querySelectorAll("[data-material]")) {
  button.addEventListener("click", () => {
    if (state.material === button.dataset.material) return;
    state.material = button.dataset.material;
    sync();
    rebuildTextures();
    queueSave();
  });
}
for (const button of document.querySelectorAll("[data-view]")) button.addEventListener("click", () => useView(button.dataset.view));
element("zoom-out").addEventListener("click", () => zoom(1 / 1.14));
element("zoom-in").addEventListener("click", () => zoom(1.14));
element("reset-view").addEventListener("click", () => useView("perspective", true));
element("reset-project").addEventListener("click", () => {
  revision++;
  replaceArtwork({});
  Object.assign(state, {shape: "carton", material: "matte", example: true, dimensions: {}, faceStyles: {}, structure: {}, opening: 0, artSelection:{}, flatView:"face"});
  mode.value = "face";
  faceChoice.value = "front";
  notice();
  useView("perspective", true);
  rebuildTextures();
  toast("已恢复示例");
});

stage.addEventListener("pointerdown", event => {
  if (event.button !== 0 || !event.isPrimary || event.target.closest("button, input, label")) return;
  drag = {id: event.pointerId, x: event.clientX, y: event.clientY};
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener("pointermove", event => {
  if (event.pointerId !== drag?.id) return;
  rotate((drag.x - event.clientX) * .008, (event.clientY - drag.y) * .008);
  drag.x = event.clientX;
  drag.y = event.clientY;
});
stage.addEventListener("lostpointercapture", () => { drag = null; });
stage.addEventListener("wheel", event => {
  event.preventDefault();
  const unit = [1, 16, 350][event.deltaMode] || 1;
  zoom(Math.exp(-event.deltaY * unit * .0016));
}, {passive: false});
stage.addEventListener("keydown", event => {
  if (event.target !== stage) return;
  const actions = {
    ArrowLeft: () => rotate(-.16, 0), ArrowRight: () => rotate(.16, 0),
    ArrowUp: () => rotate(0, .14), ArrowDown: () => rotate(0, -.14),
    "=": () => zoom(1.14), "+": () => zoom(1.14), "-": () => zoom(1 / 1.14),
    Home: () => useView("perspective", true)
  };
  if (!Object.hasOwn(actions, event.key)) return;
  event.preventDefault();
  actions[event.key]();
});

function choosePDFPage(count) {
  const dialog = element("pdf-page-dialog");
  const page = element("pdf-page");
  page.value = "1";
  page.max = count;
  dialog.returnValue = "";
  element("pdf-page-count").textContent = "此文件共有 " + count + " 页。每次导入一个画板。";
  return new Promise(resolve => {
    dialog.addEventListener("close", () => {
      resolve(dialog.returnValue === "import" ? clamp(page.valueAsNumber,1,count) : null);
    },{once:true});
    dialog.showModal();
  });
}

function makeArtwork(image,file,rect=[0,0,image.width,image.height],net=false) {
  return {image,file,filename:file.name,rect,net,transform:PackArtwork.transform()};
}

async function netArtwork(image,file,shape) {
  const grid = template(shape);
  const ratioError = Math.abs(image.width*grid.height - image.height*grid.width);
  const exact = ratioError <= Math.max(image.width,image.height,grid.width,grid.height);
  if (!exact) {
    const fit = Math.min(4096 / Math.max(grid.width,grid.height),1);
    const sheet = makeCanvas(Math.max(1,Math.round(grid.width*fit)),Math.max(1,Math.round(grid.height*fit)));
    const factor = Math.min(sheet.width/image.width,sheet.height/image.height);
    const w = image.width*factor, h=image.height*factor;
    const context = sheet.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(image,(sheet.width-w)/2,(sheet.height-h)/2,w,h);
    file = await PackDesignFiles.encode(sheet,file.name);
    image = await PackDesignFiles.raster(file);
  }
  const entries = Object.fromEntries(Object.entries(grid.faces).map(([key,region]) => {
    const rect=region.map((value,index)=>value*(index%2 ? image.height/grid.height : image.width/grid.width));
    return [key,makeArtwork(image,file,rect,true)];
  }));
  return {entries,image,exact};
}

function replaceArtwork(next) {
  const keep = new Set(allArtwork(next).map(item=>item.image));
  const old = new Set(allArtwork(state.artwork).map(item=>item.image));
  for (const image of old) if (!keep.has(image)) image.close();
  state.artwork = next;
}

function ensureArtworkCapacity(next) {
  const files = new Set(allArtwork(next).map(item=>item.file));
  if (files.size > maxArtworkCount || [...files].reduce((sum,file)=>sum+file.size,0) > maxArtworkBytes) {
    throw new Error("此项目最多保存 24 个来源文件，总计 100 MB。请移除不用的图层，再尝试导入。");
  }
}

async function importArtwork(file) {
  if (!file || element("pdf-page-dialog").open) return;
  const request = ++revision;
  const useNet = mode.value === "net";
  const face = faceChoice.value;
  const shape = currentShape();
  const transient = new Set();
  notice("正在读取 " + file.name + "…");
  try {
    const decoded = await PackDesignFiles.open(file, count => request === revision ? choosePDFPage(count) : null);
    if (!decoded) {
      if (request === revision) notice();
      return;
    }
    transient.add(decoded.image);
    if (request !== revision) return;
    const net = useNet ? await netArtwork(decoded.image,decoded.file,shape) : null;
    if (net) transient.add(net.image);
    if (request !== revision) return;
    const incoming = net ? net.entries : {[face]:makeArtwork(decoded.image,decoded.file)};
    const next = {...state.artwork};
    for (const [key, art] of Object.entries(incoming)) next[key] = [...artStack(key),art];
    ensureArtworkCapacity(next);
    replaceArtwork(next);
    for (const [key, art] of Object.entries(incoming)) {
      transient.delete(art.image);
      state.artSelection[key] = next[key].length-1;
    }
    state.example = false;
    state.work = "2d";
    state.flatView = net ? "net" : "face";
    stopSpin();
    sync();
    if (!net) element("face-editor").open = true;
    rebuildTextures();
    queueSave();
    notice(net && !net.exact ? "已等比居中适配整版模板，可切换到各盒面继续调整。" : "");
    toast(net ? "已将图稿放入六个盒面" : "已添加到" + names[face]);
  } catch (error) {
    if (request === revision) notice(error.message || "无法读取这份设计稿。");
  } finally {
    for (const image of transient) image.close();
  }
}

for (const select of [mode, faceChoice]) {
  select.addEventListener("change", () => {
    revision++;
    notice();
    sync();
    schedule();
  });
}
dropZone.addEventListener("click", () => picker.click());
picker.addEventListener("change", () => {
  const file = picker.files[0];
  picker.value = "";
  importArtwork(file);
});
for (const type of ["dragenter", "dragover", "dragleave", "drop"]) {
  dropZone.addEventListener(type, event => {
    event.preventDefault();
    dropZone.classList.toggle("dragging", type === "dragenter" || type === "dragover");
    if (type === "drop") importArtwork(event.dataTransfer.files[0]);
  });
}
window.addEventListener("dragover", event => { if (event.dataTransfer.types.includes("Files")) event.preventDefault(); });
window.addEventListener("drop", event => { if (event.dataTransfer.types.includes("Files")) event.preventDefault(); });
element("remove-art").addEventListener("click", () => {
  const {isNet,current} = currentArt();
  if (!current) return;
  revision++;
  const selected = activeArt();
  const entries = Object.entries(state.artwork).map(([key, items])=>[key,
    items.filter(item=>isNet ? !item.net || item.file!==current.file : key!==faceChoice.value || item!==selected)]);
  replaceArtwork(Object.fromEntries(entries.filter(([,items])=>items.length)));
  notice();
  sync();
  rebuildTextures();
  queueSave();
  toast("已移除图层");
});

function saveFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function savePng(image, filename) {
  return new Promise((resolve, reject) => {
    image.toBlob(blob => {
      if (!blob) {
        reject(new Error("PNG 生成失败"));
        return;
      }
      saveFile(blob, filename);
      resolve();
    }, "image/png");
  });
}

element("download-template").addEventListener("click", async () => {
  const shape = state.shape;
  const grid = template(currentShape());
  const factor = Math.min(1, 4400 / Math.max(grid.width, grid.height));
  const output = makeCanvas(Math.ceil(grid.width * factor), Math.ceil(grid.height * factor));
  const ctx = output.getContext("2d");
  ctx.scale(factor, factor);
  const colors = ["#d7e0ff", "#e8dcf8", "#f7e2d7", "#faedc6", "#dbeeda", "#d4ebed"];
  for (const [index, [key, [x, y, w, h]]] of Object.entries(grid.faces).entries()) {
    ctx.fillStyle = colors[index];
    ctx.fillRect(x, y, w, h);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#56576b";
    ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    const size = Math.round(Math.min(w, h) * .12);
    ctx.fillStyle = "#31364d";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 " + size + "px system-ui";
    ctx.fillText(names[key], x + w / 2, y + h / 2 - size * .35);
    ctx.font = Math.round(size * .66) + "px system-ui";
    ctx.fillText(w / 6 + " × " + h / 6 + " mm", x + w / 2, y + h / 2 + size * .85);
  }
  try {
    await savePng(output, "pack-studio-" + shape + "-template.png");
    toast("已下载当前盒型的贴图模板");
  } catch {
    toast("模板下载失败，请重试");
  }
});
element("help").addEventListener("click", () => element("help-dialog").showModal());
element("close-help").addEventListener("click", () => element("help-dialog").close());
if (context) {
  const resize = new ResizeObserver(schedule);
  resize.observe(stage);
  resize.observe(flatStage);
  rebuildTextures();
} else {
  element("render-error").hidden = false;
  exportButton.disabled = true;
}
sync();

function syncFaceFields() {
  const style = faceStyle(faceChoice.value);
  for (const [id, key] of Object.entries(fields)) {
    const control = element(id);
    if (document.activeElement === control) continue;
    control.value = key === "color" ? style.color || finishes[state.material].stock : style[key];
  }
}

function numberField(field, fallback) {
  const value = field.valueAsNumber;
  return Number.isFinite(value) ? clamp(value, Number(field.min), Number(field.max)) : fallback;
}

for (const [index, field] of dimensionFields.entries()) {
  field.addEventListener("change", () => {
    const size = [...currentShape().inputSize];
    size[index] = Math.round(numberField(field, size[index]) * 10) / 10;
    field.value = size[index];
    state.dimensions[state.shape] = size;
    revision++;
    sync();
    rebuildTextures();
    queueSave();
  });
}

for (const [id, key] of Object.entries(fields)) {
  const control = element(id);
  control.addEventListener("change", () => {
    const face = faceChoice.value;
    const style = faceStyle(face);
    style[key] = control.type === "number" ? numberField(control, style[key]) : control.value;
    control.value = style[key];
    state.faceStyles[face] = style;
    rebuildTextures();
    queueSave();
  });
}

element("reset-face").addEventListener("click", () => {
  delete state.faceStyles[faceChoice.value];
  syncFaceFields();
  rebuildTextures();
  queueSave();
});

function paintFlat(ctx, grid, scale, left, top, selectable) {
  for (const [key, [x, y, w, h]] of Object.entries(grid.faces)) {
    const box = [left + x * scale, top + y * scale, w * scale, h * scale];
    ctx.drawImage(textures[key], ...box);
    if (!selectable) continue;
    ctx.setLineDash(key === faceChoice.value ? [] : [4, 3]);
    ctx.lineWidth = key === faceChoice.value ? 2.5 : 1;
    ctx.strokeStyle = key === faceChoice.value ? "#d9ff7b" : "#dfe3d7";
    ctx.strokeRect(...box);
    ctx.setLineDash([]);
  }
}

function stopSpin() {
  if (!spin) return;
  cancelAnimationFrame(spin);
  spin = 0;
  element("spin").setAttribute("aria-pressed", "false");
  queueSave();
}

element("spin").addEventListener("click", () => {
  if (spin) {
    stopSpin();
    return;
  }
  let previous = performance.now();
  element("spin").setAttribute("aria-pressed", "true");
  state.view = "";
  pressed("view", "");
  function tick(now) {
    state.yaw = (state.yaw + Math.min(50, now - previous) * .00075) % (2 * Math.PI);
    previous = now;
    renderNow();
    spin = requestAnimationFrame(tick);
  }
  spin = requestAnimationFrame(tick);
});

stage.addEventListener("pointerdown", event => {
  if (!event.target.closest("button, input, label")) stopSpin();
});
for (const button of document.querySelectorAll("[data-view], #reset-view, #reset-project")) button.addEventListener("click", stopSpin);
for (const button of document.querySelectorAll("[data-work]")) {
  button.addEventListener("click", () => {
    state.work = button.dataset.work;
    if (state.work !== "3d") stopSpin();
    sync();
    schedule();
  });
}

function paintRender(output, scene, background, composite, model) {
  const ctx = model.getContext("2d");
  const size = {width: output.width, height: output.height};
  draw(model, ctx, scene.shape, scene.material, {...scene.view, grid: false, shadow: background !== "transparent"}, scene.textures, size);
  const dest = composite;
  dest.clearRect(0, 0, size.width, size.height);
  if (background !== "transparent") {
    const {width: w, height: h} = size;
    const backdrop = dest.createRadialGradient(w * .49, h * .44, 0, w * .51, h * .46, w * .62);
    backdrop.addColorStop(0, background === "light" ? "#fbfaf7" : "#363c35");
    backdrop.addColorStop(1, background === "light" ? "#aeada7" : "#1b1f1c");
    dest.fillStyle = backdrop;
    dest.fillRect(0, 0, w, h);
  }
  dest.drawImage(model, 0, 0);
}

function captureScene() {
  return {
    shape: currentShape(),
    material: state.material,
    view: {yaw: state.yaw, pitch: state.pitch, zoom: state.zoom},
    textures
  };
}

function exportImage(width, background, scene = captureScene()) {
  const image = makeCanvas(width, Math.round(width * .5625));
  paintRender(image, scene, background, image.getContext("2d"), makeCanvas(image.width, image.height));
  return image;
}

function filename(suffix) {
  return "pack-studio-" + state.shape + suffix;
}

exportButton.addEventListener("click", () => {
  prepareStructureExport();
  element("save-film").disabled = !window.MediaRecorder?.isTypeSupported("video/webm") || !canvas.captureStream;
  element("export-dialog").showModal();
});
for (const button of document.querySelectorAll("[data-close]")) {
  button.addEventListener("click", () => element(button.dataset.close).close());
}

element("save-render").addEventListener("click", async () => {
  try {
    const width = Number(element("resolution").value);
    const image = exportImage(width, element("background").value);
    await savePng(image, filename("-" + width + ".png"));
    toast("已导出高清效果图");
  } catch {
    toast("效果图导出失败，请重试");
  }
});

element("save-flat").addEventListener("click", async () => {
  const grid = template(currentShape());
  const scale = Math.min(1, 4400 / Math.max(grid.width, grid.height));
  const image = makeCanvas(Math.ceil(grid.width * scale), Math.ceil(grid.height * scale));
  try {
    paintFlat(image.getContext("2d"), grid, scale, 0, 0, false);
    await savePng(image, filename("-artwork.png"));
    toast("已导出展开图稿");
  } catch {
    toast("展开图稿导出失败，请重试");
  }
});

element("save-film").addEventListener("click", async event => {
  const button = event.currentTarget;
  const name = filename("-turntable.webm");
  const image = makeCanvas(1280, 720);
  const model = makeCanvas(1280, 720);
  const scene = captureScene();
  scene.view.pitch = clamp(scene.view.pitch, -.9, .9);
  const startYaw = scene.view.yaw;
  const background = element("background").value === "light" ? "light" : "studio";
  const ctx = image.getContext("2d");
  let stream;
  let timer;
  let recorder;
  button.disabled = true;
  button.textContent = "正在生成 5 秒视频…";
  try {
    paintRender(image, scene, background, ctx, model);
    stream = image.captureStream(24);
    recorder = new MediaRecorder(stream, {mimeType: "video/webm", videoBitsPerSecond: 5_000_000});
    const chunks = [];
    const video = new Promise((resolve, reject) => {
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => reject(new Error("录制失败"));
      recorder.onstop = () => chunks.length ? resolve(new Blob(chunks, {type: "video/webm"})) : reject(new Error("视频为空"));
    });
    recorder.start();
    const started = performance.now();
    timer = setInterval(() => {
      try {
        const elapsed = Math.min(performance.now() - started, 5000);
        scene.view.yaw = startYaw + elapsed / 5000 * Math.PI * 2;
        paintRender(image, scene, background, ctx, model);
        if (elapsed === 5000 && recorder.state === "recording") recorder.stop();
      } catch {
        if (recorder.state === "recording") recorder.stop();
      }
    }, 1000 / 24);
    saveFile(await video, name);
    toast("已导出 720p 旋转视频");
  } catch {
    toast("视频导出失败，请保持页面在前台后重试");
  } finally {
    clearInterval(timer);
    stream?.getTracks().forEach(track => track.stop());
    button.disabled = false;
    button.textContent = "下载旋转 WebM";
  }
});

function snapshotProject() {
  const files = [];
  const artwork = {};
  for (const [face, items] of Object.entries(state.artwork)) {
    artwork[face] = items.map(entry => {
      let index = files.indexOf(entry.file);
      if (index < 0) index = files.push(entry.file) - 1;
      return {index,rect:entry.rect,net:entry.net,transform:entry.transform};
    });
  }
  return {
    version: 2,
    shape: state.shape,
    material: state.material,
    example: state.example,
    dimensions: {...state.dimensions},
    faceStyles: {...state.faceStyles},
    structure: {...state.structure},
    camera: {yaw: state.yaw, pitch: state.pitch, zoom: state.zoom, view: state.view},
    artwork,
    files
  };
}

let database;
function drafts() {
  if (!database) {
    database = new Promise((resolve, reject) => {
      const request = indexedDB.open("pack-studio", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("drafts");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return database;
}

async function persistDraft() {
  if (restoring) return;
  try {
    const db = await drafts();
    const tx = db.transaction("drafts", "readwrite");
    tx.objectStore("drafts").put(snapshotProject(), "current");
    tx.oncomplete = () => { element("save-state").textContent = "草稿已自动保存"; };
    tx.onerror = () => { element("save-state").textContent = "自动保存不可用，可下载项目 JSON"; };
  } catch {
    element("save-state").textContent = "自动保存不可用，可下载项目 JSON";
  }
}

let editVersion = 0;
function queueSave() {
  if (restoring) return;
  editVersion++;
  element("save-state").textContent = "正在保存草稿…";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persistDraft, 250);
}

function valueIn(value, min, max, fallback) {
  return Number.isFinite(value) ? clamp(value, min, max) : fallback;
}

function checkProject(project) {
  if (![1,2].includes(project?.version) || !Object.hasOwn(shapes, project.shape) || !Object.hasOwn(finishes, project.material)
      || !Array.isArray(project.files) || project.files.length > maxArtworkCount) {
    throw new Error("无法识别这个 Pack Studio 项目文件");
  }
}

async function loadProject(project, stillCurrent) {
  checkProject(project);
  const images = [];
  const dimensions = {};
  const faceStyles = {};
  for (const [shape, size] of Object.entries(project.dimensions || {})) {
    if (!Object.hasOwn(shapes, shape) || !Array.isArray(size) || size.length !== 3) continue;
    dimensions[shape] = size.map((value, index) => valueIn(value, 10, 600, shapes[shape].size[index]));
  }
  const structure = {};
  for (const [key, values] of Object.entries(project.structure || {})) {
    if (!Object.hasOwn(shapes,key) || !values || typeof values !== "object") continue;
    const spec = PackStructures.settings(key,dimensions[key] || shapes[key].size,values);
    structure[key] = Object.fromEntries(Object.keys(values).filter(name=>Object.hasOwn(spec,name)).map(name=>[name,spec[name]]));
  }
  for (const [face, source] of Object.entries(project.faceStyles || {})) {
    if (!Object.hasOwn(names, face) || !source || typeof source !== "object") continue;
    const style = {...styleDefaults};
    for (const [id, key] of Object.entries(fields)) {
      const field = element(id);
      if (field.type === "number") style[key] = valueIn(source[key], Number(field.min), Number(field.max), style[key]);
      if (field.type === "color" && /^#[a-f0-9]{6}$/i.test(source[key])) style[key] = source[key];
      if (field.type === "text" && typeof source[key] === "string") style[key] = source[key].slice(0, field.maxLength);
    }
    faceStyles[face] = style;
  }
  const artwork = {};
  try {
    let totalBytes = 0;
    for (const file of project.files) {
      if (!(file instanceof Blob) || file.size > PackDesignFiles.assetLimit || (totalBytes+=file.size) > maxArtworkBytes) {
        throw new Error("项目图稿文件超过支持上限。");
      }
      images.push(await PackDesignFiles.raster(file));
    }
    for (const [face, stored] of Object.entries(project.artwork || {})) {
      if (!Object.hasOwn(names,face)) continue;
      const items = project.version === 1 ? [stored] : stored;
      if (!Array.isArray(items) || items.length > maxArtworkCount) throw new Error("项目图层列表无效。");
      if (!items.length) continue;
      artwork[face] = items.map(entry => {
        const {index,rect} = entry || {};
        const image = images[index];
        if (!image || !Number.isInteger(index) || !Array.isArray(rect) || rect.length !== 4 || !rect.every(Number.isFinite)) throw new Error("项目图稿信息有误。");
        const [x,y,w,h] = rect;
        if (x < 0 || y < 0 || w <= 0 || h <= 0 || x+w > image.width+.01 || y+h > image.height+.01) {
          throw new Error("项目图稿范围有误。");
        }
        const legacy = project.faceStyles?.[face];
        const object = makeArtwork(image,project.files[index],rect,Boolean(entry.net));
        object.transform = PackArtwork.transform(project.version===1
          ? {x:legacy?.artX,y:legacy?.artY,scale:legacy?.artScale}
          : entry.transform);
        return object;
      });
    }
    if (!stillCurrent()) return false;
    restoring = true;
    revision++;
    stopSpin();
    replaceArtwork(artwork);
    const camera = project.camera || {};
    Object.assign(state, {
      shape: project.shape,
      material: project.material,
      example: Boolean(project.example),
      dimensions,
      faceStyles,
      structure,
      opening: 0,
      artSelection:{},
      flatView:"face",
      yaw: valueIn(camera.yaw, -2 * Math.PI, 2 * Math.PI, angles.perspective[0]),
      pitch: valueIn(camera.pitch, -Math.PI / 2, Math.PI / 2, angles.perspective[1]),
      zoom: valueIn(camera.zoom, .5, 1.75, 1),
      view: Object.hasOwn(angles, camera.view) ? camera.view : ""
    });
    mode.value = "face";
    faceChoice.value = "front";
    sync();
    rebuildTextures();
    return true;
  } finally {
    restoring = false;
    const active = new Set(allArtwork(state.artwork).map(item=>item.image));
    for (const image of images) if (!active.has(image)) image.close();
  }
}

function fileData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({name: file.name, data: reader.result});
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function unpackFile(item) {
  const match = typeof item?.data === "string" && /^data:([\w./+-]*);base64,([a-z0-9+/=]+)$/i.exec(item.data);
  if (!match || typeof item.name !== "string" || match[2].length > Math.ceil(PackDesignFiles.assetLimit/3)*4) throw new Error("项目中有无法读取的图稿");
  const decoded = atob(match[2]);
  const bytes = new Uint8Array(decoded.length);
  for (let index = 0; index < decoded.length; index++) bytes[index] = decoded.charCodeAt(index);
  return new File([bytes], item.name.slice(0, 240), {type: match[1]});
}

element("project").addEventListener("click", () => element("project-dialog").showModal());
element("save-project").addEventListener("click", async () => {
  const button = element("save-project");
  button.disabled = true;
  try {
    const project = snapshotProject();
    project.files = await Promise.all(project.files.map(fileData));
    saveFile(new Blob([JSON.stringify(project)], {type: "application/json"}), "pack-studio-project.json");
    toast("已下载项目 JSON");
  } catch {
    toast("项目文件生成失败，请重试");
  } finally {
    button.disabled = false;
  }
});
element("open-project").addEventListener("click", () => element("project-file").click());
element("project-file").addEventListener("change", async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  const request = ++revision;
  const edits = editVersion;
  try {
    if (file.size > 170 * 1024 * 1024) throw new Error("项目文件超过 170 MB");
    const project = JSON.parse(await file.text());
    checkProject(project);
    project.files = project.files.map(unpackFile);
    if (!await loadProject(project, () => request === revision && edits === editVersion)) return;
    element("project-dialog").close();
    queueSave();
    toast("已打开项目文件");
  } catch (error) {
    toast(error instanceof SyntaxError ? "请选择有效的项目 JSON 文件" : error.message);
  }
});

element("blank-project").addEventListener("click", () => {
  revision++;
  stopSpin();
  replaceArtwork({});
  state.example = false;
  state.faceStyles = {};
  element("project-dialog").close();
  sync();
  rebuildTextures();
  queueSave();
  toast("已创建空白图稿");
});

async function restoreDraft() {
  const edits = editVersion;
  const requestVersion = revision;
  try {
    const db = await drafts();
    const draft = await new Promise((resolve, reject) => {
      const request = db.transaction("drafts").objectStore("drafts").get("current");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (!draft) return;
    const loaded = await loadProject(draft, () => edits === editVersion && requestVersion === revision);
    if (loaded) element("save-state").textContent = "已恢复上次草稿";
  } catch {
    element("save-state").textContent = "草稿无法恢复，可打开项目 JSON";
  }
}

restoreDraft();
