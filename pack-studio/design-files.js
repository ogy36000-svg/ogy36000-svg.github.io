"use strict";

const PackDesignFiles = (() => {
  const vendor = new URL("vendor/adobe/",document.currentScript.src);
  const limit = 40 * 1024 * 1024;
  const assetLimit = 26 * 1024 * 1024;
  let psdLibrary;
  let pdfLibrary;

  function loadPsd() {
    if (!psdLibrary) {
      psdLibrary = new Promise((resolve,reject) => {
        const script = document.createElement("script");
        script.src = new URL("ag-psd.min.js",vendor);
        script.onload = () => window.agPsd ? resolve(window.agPsd) : reject(new Error("PSD 解析器无法启动。"));
        script.onerror = () => { script.remove(); reject(new Error("PSD 解析器加载失败，请重试。")); };
        document.head.append(script);
      }).catch(error => { psdLibrary = null; throw error; });
    }
    return psdLibrary;
  }

  function loadPdf() {
    if (!pdfLibrary) {
      pdfLibrary = import(new URL("pdf.min.mjs",vendor).href).then(api => {
        api.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs",vendor).href;
        return api;
      }).catch(() => { pdfLibrary = null; throw new Error("PDF 解析器加载失败，请刷新后重试。"); });
    }
    return pdfLibrary;
  }

  function targetSize(width,height,allowUpscale = false) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      throw new Error("设计稿尺寸无效。");
    }
    const scale = Math.min(allowUpscale ? 6 : 1, 4096/Math.max(width,height), Math.sqrt(12_000_000/(width*height)));
    return [Math.max(1,Math.round(width*scale)), Math.max(1,Math.round(height*scale)), scale];
  }

  function canvas(width,height) {
    const page = document.createElement("canvas");
    page.width = width;
    page.height = height;
    return page;
  }

  async function encode(source,name) {
    const [w,h] = targetSize(source.width,source.height);
    const surface = canvas(w,h);
    const context = surface.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(source,0,0,w,h);
    const blob = await new Promise(resolve => surface.toBlob(resolve,"image/png"));
    if (!blob || blob.size > assetLimit) throw new Error("转换后的图稿太大，请降低画板尺寸后重试。");
    return new File([blob],name,{type:"image/png"});
  }

  async function raster(file) {
    const image = await createImageBitmap(file);
    if (image.width * image.height > 64_000_000 || Math.max(image.width,image.height)>18_000) {
      image.close();
      throw new Error("图片超过 6400 万像素或单边 18000 像素。");
    }
    return image;
  }

  async function openPSD(bytes,name) {
    const header = new DataView(bytes);
    const version = header.getUint16(4);
    if (version !== 1 && version !== 2) throw new Error("不支持此 Photoshop 文件版本。");
    const height = header.getUint32(14);
    const width = header.getUint32(18);
    if (!width || !height || width * height > 32_000_000) throw new Error("PSD / PSB 上限为 3200 万像素。");
    const psd = await loadPsd();
    let composite;
    try {
      composite = psd.readPsd(bytes,{skipLayerImageData:true,skipThumbnail:true}).canvas;
    } catch {
      throw new Error("此 Photoshop 文件无法读取。请在 Photoshop 保存时开启「最大兼容性」，或另存为 PDF。");
    }
    if (!composite) throw new Error("文件缺少合成图像。请在 Photoshop 保存时开启「最大兼容性」。");
    return encode(composite,name);
  }

  async function openPDF(bytes,name,selectPage) {
    const pdfjs = await loadPdf();
    const task = pdfjs.getDocument({
      data: new Uint8Array(bytes), isEvalSupported:false, useSystemFonts:true, useWasm:false,
      stopAtErrors:true, maxImageSize:32_000_000, canvasMaxAreaInBytes:128_000_000
    });
    try {
      const pdf = await task.promise;
      const pageNumber = pdf.numPages > 1 ? await selectPage(pdf.numPages) : 1;
      if (pageNumber === null) return null;
      const page = await pdf.getPage(pageNumber);
      const original = page.getViewport({scale:1});
      const [width,height,scale] = targetSize(original.width,original.height,true);
      const output = canvas(width,height);
      await page.render({
        canvas:output,canvasContext:output.getContext("2d"),viewport:page.getViewport({scale}),
        background:"rgba(0,0,0,0)",annotationMode:0
      }).promise;
      return encode(output,name);
    } catch (error) {
      if (error.name === "PasswordException") throw new Error("这个 PDF 已加密，请先导出未加密的副本。");
      if (error.message?.includes("设计稿")) throw error;
      throw new Error("这个 PDF / AI 画板无法读取。请在 Illustrator 勾选「创建 PDF 兼容文件」，或直接导出 PDF。");
    } finally {
      await task.destroy();
    }
  }

  async function openSVG(file) {
    if (file.size > 5 * 1024 * 1024) throw new Error("SVG 超过 5 MB。");
    const text = await file.text();
    const document = new DOMParser().parseFromString(text,"image/svg+xml");
    const root = document.documentElement;
    if (root.localName !== "svg" || root.namespaceURI !== "http://www.w3.org/2000/svg" || document.doctype) throw new Error("请选择有效的 SVG 图稿。");
    // The untrusted SVG is decoded only in an isolated image context, never inserted as live markup.
    const url = URL.createObjectURL(new Blob([text],{type:"image/svg+xml"}));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const view = root.viewBox.baseVal;
      const width = image.naturalWidth || view.width;
      const height = image.naturalHeight || view.height;
      const [w,h] = targetSize(width,height,true);
      const output = canvas(w,h);
      output.getContext("2d").drawImage(image,0,0,w,h);
      return await encode(output,file.name);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function open(file,selectPage) {
    if (file.size > limit) throw new Error("图稿超过 40 MB。请压缩或将画板拆分后重试。");
    const bytes = new Uint8Array(await file.slice(0,1024).arrayBuffer());
    const header = String.fromCharCode(...bytes);
    let result = file;
    if (header.startsWith("8BPS") && bytes.length >= 26) {
      result = await openPSD(await file.arrayBuffer(),file.name);
    } else if (header.includes("%PDF-")) {
      result = await openPDF(await file.arrayBuffer(),file.name,selectPage);
    } else if (/\.svg$/i.test(file.name)) {
      result = await openSVG(file);
    } else {
      const png = header.startsWith("\x89PNG\r\n\x1a\n");
      const jpeg = bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
      const webp = header.startsWith("RIFF") && header.slice(8,12)==="WEBP";
      if (!png && !jpeg && !webp) {
        if (/\.ai$/i.test(file.name)) throw new Error("这个 AI 文件没有 PDF 兼容数据。请在 Illustrator 另存并勾选「创建 PDF 兼容文件」，或导出 PDF。");
        throw new Error("支持 PSD / PSB、PDF 兼容 AI、PDF、SVG、PNG、JPG、WebP。");
      }
    }
    if (!result) return null;
    let image = await raster(result);
    if (result.size > assetLimit || image.width * image.height > 24_000_000) {
      try {
        result = await encode(image,file.name);
      } finally {
        image.close();
      }
      image = await raster(result);
    }
    return {file:result,image};
  }

  return {open,encode,raster,assetLimit};
})();
