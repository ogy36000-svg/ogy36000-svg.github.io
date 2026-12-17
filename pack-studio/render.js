"use strict";

const PackRender = (() => {
  const names = {front: "正面", right: "右面", back: "背面", left: "左面", top: "顶面", bottom: "底面"};
  const shapes = PackStructures.catalog;
  const finishes = {
    matte: {stock: "#e0dbcb"},
    gloss: {stock: "#eeeeec"},
    kraft: {stock: "#b38453", tint: "#f1d3a9"}
  };
  const angles = {perspective: [.53, .39], front: [0, 0], top: [0, Math.PI / 2]};
  const normals = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  const keys = Object.keys(names);
  const dot = (a, b) => a.reduce((sum, value, axis) => sum + value * b[axis], 0);
  const mix = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function sizes(shape) {
    const [w, d, h] = shape.size;
    return {front: [w, h], right: [d, h], back: [w, h], left: [d, h], top: [w, d], bottom: [w, d]};
  }

  function template(shape) {
    const [w, d, h] = shape.size.map(mm => mm * 6);
    return {
      width: 2 * (w + d), height: h + 2 * d,
      faces: {front: [d, d, w, h], right: [d + w, d, d, h], back: [2 * d + w, d, w, h],
        left: [0, d, d, h], top: [d, 0, w, d], bottom: [d, d + h, w, d]}
    };
  }

  function scaleShape(shape) {
    const divisor = Math.max(...shape.size) * 1.46;
    return shape.size.map(mm => mm / divisor);
  }

  function layers(shape) {
    const [x, z, h] = scaleShape(shape);
    function shell(width, depth, upper, lower, uv, edges) {
      const a = [-width, upper, depth], b = [width, upper, depth];
      const c = [width, upper, -depth], d = [-width, upper, -depth];
      const e = [-width, lower, depth], f = [width, lower, depth];
      const g = [width, lower, -depth], k = [-width, lower, -depth];
      const points = [[a,b,f,e], [b,c,g,f], [c,d,k,g], [d,a,e,k], [d,c,b,a], [e,f,g,k]];
      return edges.map(index => ({key: keys[index], corners: points[index], normal: normals[index],
        uv: index < 4 ? uv : [0, 1]}));
    }
    if (shape.kind === "mailer" && shape.opening > 0) {
      const angle = shape.opening * Math.PI / 180;
      const [cos,sin] = [Math.cos(angle),Math.sin(angle)];
      const rotate = ([a,b,c]) => [a,h+(b-h)*cos+(c+z)*sin,-z+(c+z)*cos-(b-h)*sin];
      const walls = shell(x,z,h,-h,[0,1],[0,1,2,3,5]);
      const thickness = Math.min(x,z,h)*.027;
      const inner = shell(x-thickness,z-thickness,h-thickness,-h+thickness,[0,1],[0,1,2,3,5]);
      const lid = shell(x,z,h,h-thickness,[0,1],[4,5]).map(face=>{
        const sign = face.key==="top" ? 1 : -1;
        return {...face, corners:face.corners.map(rotate), normal:[0,sign*cos,-sign*sin], rimUnderside:sign===-1};
      });
      return [...walls,...inner.map(face=>({...face,normal:face.normal.map(value=>-value),rimUnderside:true})),...lid];
    }
    if (shape.kind === "window") {
      const walls=shell(x,z,h,-h,[0,1],[0,1,2,3,4,5]);
      const thickness=Math.min(x,z,h)*.023;
      const inner=shell(x-thickness,z-thickness,h-thickness,-h+thickness,[0,1],[1,2,3,4,5]);
      return [...walls,...inner.map(face=>({...face,normal:face.normal.map(value=>-value),rimUnderside:true}))];
    }
    if (shape.kind === "tray" || shape.kind === "sleeve") {
      const faces = shell(x,z,h,-h,[0,1],shape.kind==="tray" ? [0,1,2,3,5] : [0,1,2,3]);
      const thickness = Math.max(.001, Math.min(x,z,h)*.018);
      const inside = shell(x-thickness,z-thickness,h-thickness,-h+thickness,[0,1],shape.kind==="tray" ? [0,1,2,3,5] : [0,1,2,3]);
      return [...faces,...inside.map(face=>({...face,normal:face.normal.map(value=>-value),rimUnderside:true}))];
    }
    if (!shape.rim) return shell(x, z, h, -h, [0, 1], [0,1,2,3,4,5]);
    const joint = h * (1 - 2 * shape.rim);
    const inset = Math.min(shape.kind === "rigid" ? .026 : .012, x * .15, z * .15);
    const gap = Math.min(shape.kind === "rigid" ? .012 : .005, h * .12);
    return [
      ...shell(x - inset, z - inset, joint - gap, -h, [shape.rim, 1], [0,1,2,3,4,5]),
      ...shell(x, z, h, joint, [0, shape.rim], [0,1,2,3,4,5])
        .map(face => face.key === "bottom" ? {...face, rimUnderside: true} : face)
    ];
  }

  function camera(width, height, view) {
    const [sy, cy, sp, cp] = [Math.sin(view.yaw), Math.cos(view.yaw), Math.sin(view.pitch), Math.cos(view.pitch)];
    const forward = [sy * cp, sp, cy * cp];
    const right = [cy, 0, -sy], up = [-sy * sp, cp, -cy * sp];
    const distance = 3.9;
    const focal = Math.min(height * 1.86, width * 2.12) * view.zoom;
    return {forward, eye: forward.map(value => value * distance), project(point) {
      const depth = Math.max(.3, distance - dot(point, forward));
      return [width * .5 + focal * dot(point, right) / depth, height * .447 - focal * dot(point, up) / depth];
    }};
  }

  function trace(ctx, points, append = false) {
    if (!append) ctx.beginPath();
    for (const [i, [x, y]] of points.entries()) {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function paintTriangle(ctx, image, source, target) {
    const [[sx, sy], [u, v], [p, q]] = source;
    const [[tx, ty], [a, b], [c, d]] = target;
    const det = (u - sx) * (q - sy) - (v - sy) * (p - sx);
    const aa = ((a - tx) * (q - sy) - (c - tx) * (v - sy)) / det;
    const bb = ((b - ty) * (q - sy) - (d - ty) * (v - sy)) / det;
    const cc = ((c - tx) * (u - sx) - (a - tx) * (p - sx)) / det;
    const dd = ((d - ty) * (u - sx) - (b - ty) * (p - sx)) / det;
    const mx = (tx + a + c) / 3, my = (ty + b + d) / 3;
    ctx.save();
    trace(ctx, target.map(([x, y]) => {
      const factor = 1.35 / (Math.hypot(x - mx, y - my) || 1);
      return [x + (x - mx) * factor, y + (y - my) * factor];
    }));
    ctx.clip();
    ctx.setTransform(aa, bb, cc, dd, tx - aa * sx - cc * sy, ty - bb * sx - dd * sy);
    ctx.drawImage(image, 0, 0);
    ctx.restore();
  }

  function paintTexture(ctx, image, face, project) {
    const [tl, tr, br, bl] = face.corners;
    const [start, end] = face.uv;
    const resolution = 6;
    const mesh = [], uv = [];
    for (let row = 0; row <= resolution; row++) {
      const v = row / resolution;
      for (let col = 0; col <= resolution; col++) {
        const u = col / resolution;
        mesh.push(project(mix(mix(tl, bl, v), mix(tr, br, v), u)));
        uv.push([u * image.width, (start + v * (end - start)) * image.height]);
      }
    }
    for (let row = 0; row < resolution; row++) {
      for (let col = 0; col < resolution; col++) {
        const i = row * (resolution + 1) + col;
        for (const indices of [[i, i + 1, i + resolution + 2], [i, i + resolution + 2, i + resolution + 1]]) {
          paintTriangle(ctx, image, indices.map(index => uv[index]), indices.map(index => mesh[index]));
        }
      }
    }
  }

  function line(ctx, a, b, color, width) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function floor(ctx, project, width, height, shape, view) {
    const level = -scaleShape(shape)[2] - .018;
    if (view.pitch < -.07) return;
    for (let n = -10; view.grid !== false && n <= 10; n++) {
      const i = n * .25;
      const intensity = Math.max(0, .12 - Math.abs(n) * .009);
      const color = "rgba(141,158,135," + intensity + ")";
      line(ctx, project([i, level, -2.5]), project([i, level, 2.5]), color, 1);
      line(ctx, project([-2.5, level, i]), project([2.5, level, i]), color, 1);
    }
    const center = project([.09, level, -.07]);
    const radius = Math.min(width, height) * .30 * view.zoom;
    ctx.save();
    ctx.translate(...center);
    ctx.scale(1, .13 + .59 * Math.abs(Math.sin(view.pitch)));
    const shadow = ctx.createRadialGradient(0, 0, radius * .12, 0, 0, radius);
    shadow.addColorStop(0, "#090e0bbd");
    shadow.addColorStop(.57, "#090e0b59");
    shadow.addColorStop(1, "#090e0b00");
    ctx.fillStyle = shadow;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function border(ctx, points, alpha, width) {
    trace(ctx, points);
    ctx.strokeStyle = "rgba(20,20,24," + alpha + ")";
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function finishFace(ctx, face, outline, material, shape, eye) {
    const [a, b, c, d] = outline;
    const dark = .10 + .39 * (1 - Math.max(0, dot(face.normal, [-.47, .69, .73])));
    const shade = ctx.createLinearGradient(...a, ...c);
    shade.addColorStop(0, "rgba(8,11,10," + (dark - .07) + ")");
    shade.addColorStop(1, "rgba(8,11,10," + (dark + .055) + ")");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    if (material === "gloss") {
      const center = face.corners[0].map((value, axis) => (value + face.corners[2][axis]) / 2);
      const incidence = clamp(dot(face.normal, eye.map((value, axis) => (value - center[axis]) / 4)), 0, 1);
      const shine = ctx.createLinearGradient(...a, ...c);
      const band = .38 + incidence * .21;
      shine.addColorStop(Math.max(0, band - .30), "#ffffff00");
      shine.addColorStop(band, "rgba(255,255,255," + (.21 + incidence * .20) + ")");
      shine.addColorStop(Math.min(1, band + .34), "#ffffff00");
      ctx.fillStyle = shine;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
    if (shape.kind === "carton" && face.uv[1] === 1 && Math.abs(face.normal[1]) < .5) {
      line(ctx, mix(a, d, .036), mix(b, c, .036), "#1a172962", 1.4);
    }
    if (shape.kind === "mailer" && face.key === "front" && face.uv[0] > 0) {
      const left = mix(a, d, .045), right = mix(b, c, .045);
      const midLeft = mix(d, a, .76), midRight = mix(c, b, .76);
      ctx.beginPath();
      ctx.moveTo(...mix(left, right, .40));
      ctx.bezierCurveTo(...mix(midLeft, midRight, .43), ...mix(midLeft, midRight, .57), ...mix(left, right, .60));
      ctx.strokeStyle = "#19181970";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  function draw(canvas, ctx, shape, material, view, images, output = null) {
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, output?.width ?? Math.round(box.width * ratio));
    const height = Math.max(1, output?.height ?? Math.round(box.height * ratio));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingQuality = "medium";
    const openZoom = shape.opening && shape.kind==="mailer" ? .70 : 1;
    const {eye, forward, project} = camera(width, height, {...view,zoom:view.zoom*openZoom});
    if (view.shadow !== false) floor(ctx, project, width, height, shape, view);
    const applicable = layers(shape)
      .filter(face => dot(eye.map((value, axis) => value - face.corners[0][axis]), face.normal) > .00001)
      .sort((a, b) => dot(mix(a.corners[0], a.corners[2], .5), forward) - dot(mix(b.corners[0], b.corners[2], .5), forward));
    for (const face of applicable) {
      const outline = face.corners.map(project);
      ctx.save();
      trace(ctx, outline);
      if (shape.kind === "window" && face.key === "front" && !face.rimUnderside && shape.spec) {
        const [[left,top,depth],[right,bottom]]=[face.corners[0],face.corners[2]];
        const w=(right-left)*Math.min(.92,shape.spec.windowW/shape.size[0])/2;
        const h=(top-bottom)*Math.min(.92,shape.spec.windowH/shape.size[2])/2;
        const centerX=(left+right)/2, centerY=(top+bottom)/2;
        trace(ctx, [[centerX-w,centerY-h,depth],[centerX+w,centerY-h,depth],[centerX+w,centerY+h,depth],[centerX-w,centerY+h,depth]].map(project),true);
      }
      ctx.clip("evenodd");
      if (face.rimUnderside) {
        ctx.fillStyle = "#514839";
        ctx.fillRect(0, 0, width, height);
      } else {
        paintTexture(ctx, images[face.key], face, project);
        finishFace(ctx, face, outline, material, shape, eye);
      }
      ctx.restore();
      border(ctx, outline, .22, ratio);
    }
  }

  return {names, shapes, finishes, angles, sizes, template, draw, clamp};
})();
