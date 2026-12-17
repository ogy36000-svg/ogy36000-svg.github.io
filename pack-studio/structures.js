"use strict";

const PackStructures = (() => {
  const catalog = {
    carton: {name: "反向插舌盒", family: "卡纸折盒", size: [85,50,150], rim: 0, note: "上下插舌在相对面，侧翼防尘，胶舌侧糊。"},
    straight: {name: "正向插舌盒", family: "卡纸折盒", size: [80,45,145], rim: 0, note: "上下插舌在同一面，侧翼防尘，胶舌侧糊。"},
    window: {name: "开窗反插盒", family: "卡纸折盒", size: [90,55,150], rim: 0, note: "独立正面开窗轮廓，可调整窗宽和窗高。"},
    sleeve: {name: "开放式套筒", family: "卡纸折盒", size: [115,55,105], rim: 0, note: "两端开口，围绕内盒侧糊；高度为套筒轴向长度。"},
    shipping: {name: "对口瓦楞箱", family: "瓦楞箱", size: [300,200,180], rim: 0, note: "参考 FEFCO 0201，外摇盖各为半个短边，端部经开槽分离。"},
    overlap: {name: "全叠盖瓦楞箱", family: "瓦楞箱", size: [320,200,170], rim: 0, note: "参考 FEFCO 0203，外摇盖覆盖短边全宽，内摇盖约半短边。"},
    mailer: {name: "连体插盖邮寄盒", family: "托盘与礼盒", size: [160,115,55], rim: .19, note: "一片式连体盒，四角粘接，后壁连盖，盖前舌插入前壁。"},
    tray: {name: "四角粘接托盘", family: "托盘与礼盒", size: [160,115,45], rim: 0, note: "侧翼立起，四个胶耳粘在侧壁内侧。"},
    rigid: {name: "两片式天地盖纸盒", family: "托盘与礼盒", size: [105,105,85], rim: .38, note: "盒底和套盖各出一张展开轮廓；适用折叠粘接纸板。"}
  };
  const limits = {
    thickness: [.15, 12], bleed: [0,6], allowanceW: [0,40], allowanceD: [0,40], allowanceH: [0,40],
    glue: [2,80], tuck: [2,80], slot: [.2,25], clearance: [.1,12], lidHeight: [5,200],
    lidFit: [.1,12], windowW: [2,600], windowH: [2,600]
  };
  const inputKeys = ["thickness","bleed","allowanceW","allowanceD","allowanceH"];
  const extraKeys = {
    carton: ["glue","tuck","clearance"], straight: ["glue","tuck","clearance"],
    window: ["glue","tuck","clearance","windowW","windowH"], sleeve: ["glue"],
    shipping: ["glue","slot","clearance"], overlap: ["glue","slot","clearance"],
    mailer: ["glue","tuck","clearance"], tray: ["glue"],
    rigid: ["glue","lidHeight","lidFit"]
  };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const n = value => Number(value.toFixed(3));
  const isBoard = key => ["shipping","overlap","mailer"].includes(key);
  const point = (x, y) => [n(x), n(y)];
  const same = (a,b) => a[0] === b[0] && a[1] === b[1];
  function clean(path) {
    return path.filter((p,i) => !same(p,path[(i + path.length - 1) % path.length]));
  }

  function settings(key, size, stored = {}) {
    const [w,d,h] = size;
    const thickness = isBoard(key) ? 1.5 : .45;
    const defaults = {
      thickness, bleed: 3, allowanceW: 0, allowanceD: 0, allowanceH: 0,
      glue: n(Math.max(3, Math.min((key === "tray" || key === "rigid" || key === "mailer") ? 14 : isBoard(key) ? 32 : 16, w*.30, d*.27, h*.35))),
      tuck: n(Math.max(2, Math.min(20, d*.23, key === "mailer" ? h*.68 : 20))),
      slot: n(Math.max(.4, Math.min(5, w*.12, d*.12))),
      clearance: isBoard(key) ? 1 : .65,
      lidHeight: n(Math.max(5, Math.min(38, h*.38))),
      lidFit: .75,
      windowW: n(Math.max(2,Math.min(w*.60,w-6))),
      windowH: n(Math.max(2,Math.min(h*.58,h-6)))
    };
    for (const name of Object.keys(defaults)) {
      if (Number.isFinite(stored[name])) defaults[name] = n(clamp(stored[name], ...limits[name]));
    }
    return {...defaults, basis: ["score","inner","outer"].includes(stored.basis) ? stored.basis : "score"};
  }

  function dimensions(size, cfg) {
    // Allowances are measured aggregate differences for each axis.
    const additions = [cfg.allowanceW,cfg.allowanceD,cfg.allowanceH];
    const sign = {score: 0, inner: 1, outer: -1}[cfg.basis];
    return size.map((value,index) => n(value + sign * additions[index]));
  }

  function strip(key, [w,d,h], cfg) {
    const spans = [d,w,d,w];
    const ends = spans.reduce((xs,value) => [...xs, xs.at(-1) + value], [0]);
    const folds = ends.slice(1).map(x => [point(x,0),point(x,h)]);
    const corner = Math.min(cfg.glue * .22,h*.19);
    const last = ends.at(-1);
    const joint = [point(last + cfg.glue,corner),point(last + cfg.glue,h-corner)];
    const panels = [
      {label:"左面", rect:[0,0,d,h]}, {label:"正面", rect:[d,0,w,h]},
      {label:"右面", rect:[d+w,0,d,h]}, {label:"背面", rect:[2*d+w,0,w,h]}
    ];
    function edge(y, direction) {
      const at = (x,v) => point(x,y+direction*v);
      const top = direction < 0;
      const closing = top ? 1 : key === "straight" ? 1 : 3;
      const outline = [];
      for (const [index,span] of spans.entries()) {
        const left = ends[index], right = ends[index+1];
        outline.push(at(left,0));
        if (key === "shipping" || key === "overlap") {
          const a = left+(index ? cfg.slot/2 : 0), b = right-cfg.slot/2;
          const length = key === "overlap" && index%2 ? d-cfg.clearance : d/2-cfg.clearance/2;
          outline.push(at(a,0),at(a,length),at(b,length),at(b,0));
          folds.push([at(a,0),at(b,0)]);
        } else if (key !== "sleeve" && index%2 === 0) {
          const inset = cfg.clearance;
          const depth = d*.48;
          const taper = Math.min(span*.20, depth*.34);
          outline.push(at(left+inset,0),at(left+inset,depth*.25),at(left+inset+taper,depth),at(right-inset-taper,depth),at(right-inset,depth*.25),at(right-inset,0));
          folds.push([at(left+inset,0),at(right-inset,0)]);
        } else if (key !== "sleeve" && index === closing) {
          const inset = cfg.clearance;
          const lid = d-cfg.clearance;
          const round = Math.min(cfg.tuck*.36, (span-inset*2)*.12);
          const a = left+inset, b = right-inset;
          outline.push(at(a,0),at(a,lid),at(a,lid+cfg.tuck-round),
            at(a+round*.3,lid+cfg.tuck-round*.3),at(a+round,lid+cfg.tuck),
            at(b-round,lid+cfg.tuck),at(b-round*.3,lid+cfg.tuck-round*.3),
            at(b,lid+cfg.tuck-round),at(b,lid),at(b,0));
          folds.push([at(a,0),at(b,0)],[at(a,lid),at(b,lid)]);
        }
        outline.push(at(right,0));
      }
      return outline;
    }
    const outer = clean([...edge(0,-1),...joint,...edge(h,1).reverse()]);
    const holes = [];
    if (key === "window") {
      const x = d+(w-cfg.windowW)/2, y = (h-cfg.windowH)/2;
      holes.push([point(x,y),point(x+cfg.windowW,y),point(x+cfg.windowW,y+cfg.windowH),point(x,y+cfg.windowH)]);
    }
    return {outer,holes,folds,panels,label:"盒身"};
  }

  function tray([w,d,h], cfg, label, mailer = false) {
    const t = cfg.glue;
    const f = Math.min(h*.20,t*.40);
    const folds = [[[0,0],[w,0]],[[0,d],[w,d]],[[0,0],[0,d]],[[w,0],[w,d]],
      [[0,-h+f],[0,0]],[[w,-h+f],[w,0]],[[0,d],[0,d+h-f]],[[w,d],[w,d+h-f]]];
    let rearEdge = [[0,-h],[w,-h]];
    if (mailer) {
      const lidDepth = d-cfg.clearance;
      const lidEnd = -h-lidDepth;
      const offset = cfg.clearance;
      const dust = Math.min(h*.62,d*.30);
      const trim = Math.min(lidDepth*.20,dust*.5);
      const tuck = cfg.tuck;
      const bevel = Math.min(tuck*.32,w*.12);
      rearEdge = [
        [0,-h], [0,-h-offset], [-dust,-h-offset-trim], [-dust,lidEnd+offset+trim],
        [0,lidEnd+offset], [0,lidEnd], [offset,lidEnd], [offset+bevel,lidEnd-tuck],
        [w-offset-bevel,lidEnd-tuck], [w-offset,lidEnd], [w,lidEnd],
        [w,lidEnd+offset], [w+dust,lidEnd+offset+trim], [w+dust,-h-offset-trim], [w,-h-offset], [w,-h]
      ];
      folds.push([[0,-h],[w,-h]],[[offset,lidEnd],[w-offset,lidEnd]],
        [[0,lidEnd+offset],[0,-h-offset]],[[w,lidEnd+offset],[w,-h-offset]]);
    }
    const outer = [
      [0,0],[-t,-f],[-t,-h+2*f],[0,-h+f],...rearEdge,[w,-h+f],[w+t,-h+2*f],[w+t,-f],[w,0],
      [w+h,0],[w+h,d],[w,d],[w+t,d+f],[w+t,d+h-2*f],[w,d+h-f],[w,d+h],
      [0,d+h],[0,d+h-f],[-t,d+h-2*f],[-t,d+f],[0,d],[-h,d],[-h,0]
    ].map(([x,y]) => point(x,y));
    return {
      outer:clean(outer),holes:[],folds:folds.map(segment => segment.map(([x,y])=>point(x,y))),label,
      panels:[{label:"底面",rect:[0,0,w,d]},{label:"后壁",rect:[0,-h,w,h]},{label:"前壁",rect:[0,d,w,h]},
        {label:"左壁",rect:[-h,0,h,d]},{label:"右壁",rect:[w,0,h,d]}]
    };
  }

  function area(path) {
    return path.reduce((sum,[x,y],i) => {
      const [a,b] = path[(i+1)%path.length];
      return sum+x*b-a*y;
    },0)/2;
  }

  function bleedPath(path, padding) {
    if (!padding) return [];
    const precision = 1000;
    const offset = new ClipperLib.ClipperOffset(2,.05*precision);
    const polygon = (area(path) > 0 ? path : [...path].reverse()).map(([x,y])=>({X:Math.round(x*precision),Y:Math.round(y*precision)}));
    offset.AddPath(polygon,ClipperLib.JoinType.jtRound,ClipperLib.EndType.etClosedPolygon);
    const solution = new ClipperLib.Paths();
    offset.Execute(solution,padding*precision);
    return solution.map(points => points.map(({X,Y}) => point(X/precision,Y/precision)));
  }

  function bounds(path) {
    return path.reduce(([left,top,right,bottom],[x,y]) => [
      Math.min(left,x),Math.min(top,y),Math.max(right,x),Math.max(bottom,y)
    ],[Infinity,Infinity,-Infinity,-Infinity]);
  }

  function orient(a,b,c) {
    return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  }

  function crosses(a,b,c,d) {
    const range = (p,q,r) => r >= Math.min(p,q)-.0001 && r <= Math.max(p,q)+.0001;
    const on = (p,q,r) => range(p[0],q[0],r[0]) && range(p[1],q[1],r[1]);
    const directions = [orient(a,b,c),orient(a,b,d),orient(c,d,a),orient(c,d,b)]
      .map(value => Math.abs(value)<.000001 ? 0 : Math.sign(value));
    const [u,v,w,x] = directions;
    return (u*v < 0 && w*x < 0) ||
      (!u && on(a,b,c)) || (!v && on(a,b,d)) || (!w && on(c,d,a)) || (!x && on(c,d,b));
  }

  function simple(path) {
    if (path.length < 3 || Math.abs(area(path)) < .01) return false;
    for (let i=0;i<path.length;i++) {
      const next = (i+1)%path.length;
      for (let j=i+2;j<path.length;j++) {
        if (!i && j===path.length-1) continue;
        if (crosses(path[i],path[next],path[j],path[(j+1)%path.length])) return false;
      }
    }
    return true;
  }

  function sheet(key, size, stored = {}) {
    const model = catalog[key];
    if (!model || !Array.isArray(size) || size.length !== 3 || size.some(value => !Number.isFinite(value))) {
      throw new Error("盒型或尺寸无效。");
    }
    const cfg = settings(key,size,stored);
    const score = dimensions(size,cfg);
    const [w,d,h] = score;
    if (score.some(value => value < 8 || value > 640 || value <= cfg.thickness*2)) throw new Error("制造尺寸需在 8–640 mm 以内，且大于两倍板厚。");
    if (["carton","straight","window","mailer"].includes(key) && (cfg.clearance*3 >= Math.min(w,d) || cfg.tuck > (key==="mailer" ? h*.92 : d*.85))) {
      throw new Error("插舌或间隙超出可用尺寸，请缩短插舌或减小间隙。");
    }
    if (isBoard(key) && key!=="mailer" && (cfg.slot >= Math.min(w,d)*.45 || cfg.clearance >= d*.65)) {
      throw new Error("开槽或合盖间隙过大。");
    }
    if (key==="window") {
      const rim=Math.max(3,cfg.thickness*4);
      if (cfg.windowW > w-2*rim || cfg.windowH > h-2*rim) throw new Error("窗口周围至少保留 " + n(rim) + " mm 纸框。");
    }
    if (["mailer","tray","rigid"].includes(key) && cfg.glue >= Math.min(w,d,h)*.9) throw new Error("胶耳过宽，缩短以避开相邻折线。");
    if (key==="rigid" && cfg.lidHeight >= h) throw new Error("盖高应小于底盒高度。");
    if (key==="mailer" && h <= cfg.thickness*3) throw new Error("邮寄盒侧壁太矮，无法容纳连盖。");
    if (key==="mailer" && cfg.clearance*4 >= d) throw new Error("邮寄盒盖的间隙过大。");
    let pieces;
    if (key==="rigid") {
      const extra = 2 * (cfg.thickness + cfg.lidFit);
      pieces = [tray(score,cfg,"底盒"),tray([w+extra,d+extra,cfg.lidHeight],cfg,"上盖")];
    } else if (key==="tray" || key==="mailer") {
      pieces = [tray(score,cfg,key==="tray"?"托盘":"连体盒", key==="mailer")];
    } else {
      pieces = [strip(key,score,cfg)];
    }
    const errors = [];
    const warnings = [];
    const minGlue = ["tray","rigid","mailer"].includes(key) ? 4 : isBoard(key) ? 20 : 8;
    if (cfg.glue < minGlue) warnings.push("当前胶口较窄，核对胶轮宽度和粘接强度。");
    if (cfg.basis !== "score" && ![cfg.allowanceW,cfg.allowanceD,cfg.allowanceH].some(Boolean)) warnings.push("三轴补偿均为 0，当前尺寸会直接用作压线中心距。");
    if (key==="rigid" && cfg.glue > cfg.lidHeight*.70) warnings.push("盖壁胶耳较宽，白样需检查胶耳叠合。");
    if (key==="shipping" && w<d || key==="overlap" && w<d) warnings.push("普通纸箱以宽为长边。建议按装箱方向核对宽、深。");
    if (key==="window") warnings.push("透明窗膜、窗口圆角和粘贴边请与印厂确认。");
    let x = 0;
    let bottom = 0;
    const margin = 8 + cfg.bleed;
    const laid = pieces.map(piece => {
      if (!simple(piece.outer) || piece.holes.some(hole=>!simple(hole))) errors.push(piece.label+"的裁切轮廓自交。");
      const [left,top,right,lower] = bounds(piece.outer);
      const [tx,ty] = [x - left + margin, margin - top];
      const move = ([a,b]) => point(a+tx,b+ty);
      x+=right-left+2*margin;
      bottom=Math.max(bottom,lower-top+2*margin);
      const outer = piece.outer.map(move);
      return {
        ...piece,outer,
        holes:piece.holes.map(hole=>hole.map(move)),
        folds:piece.folds.map(segment=>segment.map(move)),
        bleed:bleedPath(outer,cfg.bleed),
        panels:piece.panels.map(panel=>({...panel,rect:[...move(panel.rect),...panel.rect.slice(2)]})),
        flatSize:[n(right-left),n(lower-top)]
      };
    });
    return {key,model,score,input:size,cfg,pieces:laid,width:n(x),height:n(bottom),errors,warnings};
  }

  function getPaths(result, bleed = true) {
    return {
      CUT: result.pieces.flatMap(piece=>[piece.outer,...piece.holes]),
      CREASE: result.pieces.flatMap(piece=>piece.folds),
      BLEED: bleed ? result.pieces.flatMap(piece=>piece.bleed) : []
    };
  }
  return {catalog,inputKeys,extraKeys,limits,dimensions,settings,sheet,getPaths,n};
})();
