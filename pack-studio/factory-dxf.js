"use strict";

const PackFactory = (() => {
  const shades={cut:"#2f6cdd",crease:"#d33b53",other:"#617079"};
  const units={1:["in",25.4],2:["ft",304.8],4:["mm",1],5:["cm",10],6:["m",1000]};
  const n=PackStructures.n;
  const radians=degree=>degree*Math.PI/180;
  const value=(fields,code,fallback=NaN)=>{
    const field=fields.find(([key])=>key===code);
    return field ? Number(field[1]) : fallback;
  };

  function curve(center,radius,start,end) {
    const sweep=((end-start)%360+360)%360 || 360;
    const segments=Math.max(2,Math.ceil(sweep/4));
    const angles=Array.from({length:segments+1},(_,i)=>start+sweep*i/segments);
    for (let angle=Math.ceil(start/90)*90;angle<start+sweep;angle+=90) angles.push(angle);
    return angles.sort((a,b)=>a-b).map(angle=>[center[0]+radius*Math.cos(radians(angle)),center[1]+radius*Math.sin(radians(angle))]);
  }

  function polyline(fields) {
    const vertices=[];
    for (const [key,data] of fields) {
      if (key===10) vertices.push([Number(data),0,0]);
      if (key===20 && vertices.length) vertices.at(-1)[1]=Number(data);
      if (key===42 && vertices.length) vertices.at(-1)[2]=Number(data);
    }
    if (value(fields,70,0)&1 && vertices.length>2) vertices.push(vertices[0]);
    const points=[];
    for (const [i,a] of vertices.entries()) {
      const [x,y,bulge]=a;
      const b=vertices[i+1];
      if (!bulge || !b) { points.push([x,y]); continue; }
      const [dx,dy]=[b[0]-x,b[1]-y];
      const offset=(1-bulge*bulge)/(4*bulge);
      const center=[(x+b[0])/2-dy*offset,(y+b[1])/2+dx*offset];
      const radius=Math.hypot(x-center[0],y-center[1]);
      const start=Math.atan2(y-center[1],x-center[0])*180/Math.PI;
      const end=start+4*Math.atan(bulge)*180/Math.PI;
      points.push(...(bulge>0 ? curve(center,radius,start,end) : curve(center,radius,end,start).reverse()).slice(0,-1));
    }
    return points;
  }

  function parse(text) {
    const lines=text.replace(/^\uFEFF/,"").trimEnd().split(/\r?\n/);
    if (lines[0]?.startsWith("AutoCAD Binary DXF") || lines.length<6 || lines.length%2) throw new Error("请选择有效的 ASCII DXF。");
    const pairs=[];
    for (let i=0;i<lines.length;i+=2) {
      if (!/^\s*\d+\s*$/.test(lines[i])) throw new Error("无法识别 DXF 数据组。");
      pairs.push([Number(lines[i]),lines[i+1].trim()]);
    }
    const unitIndex=pairs.findIndex(([k,v])=>k===9 && v==="$INSUNITS");
    const unit=unitIndex>=0 && pairs[unitIndex+1]?.[0]===70 ? units[Number(pairs[unitIndex+1][1])] : null;
    const start=pairs.findIndex(([k,v],i)=>k===2 && v==="ENTITIES" && pairs[i-1]?.[1]==="SECTION");
    if (start<0) throw new Error("DXF 中没有图元段。");
    const shapes=[];
    const skipped=new Map();
    const count=(name)=>skipped.set(name,(skipped.get(name)||0)+1);
    for (let i=start+1;i<pairs.length;) {
      const [code,type]=pairs[i++];
      if (code!==0) continue;
      if (type==="ENDSEC") break;
      const at=i;
      while (i<pairs.length && pairs[i][0]!==0) i++;
      const f=pairs.slice(at,i);
      const loc=[value(f,10),value(f,20)];
      const layer=f.find(([key])=>key===8)?.[1]||"0";
      let points;
      if (type==="LINE") points=[loc,[value(f,11),value(f,21)]];
      if (type==="LWPOLYLINE") points=polyline(f);
      if (type==="ARC" || type==="CIRCLE") {
        const radius=value(f,40);
        if (radius>0) points=curve(loc,radius,value(f,50,0),value(f,51,360));
      }
      if (!points || points.length<2 || points.some(p=>p.some(v=>!Number.isFinite(v) || Math.abs(v)>1e8))) { count(type); continue; }
      const tag=/crease|fold|score|压[痕线]|折[痕线]/i.test(layer) ? "crease" : /cut|knife|diecut|裁切|刀[模线]/i.test(layer) ? "cut" : "other";
      shapes.push({points,layer,tag});
      if (shapes.length>5000) throw new Error("预览超过 5000 个图元，请用 CAD 查看原件。");
    }
    if (!shapes.length) throw new Error("没有可预览的直线、圆弧、圆或轻量多段线。");
    const bounds=[Infinity,Infinity,-Infinity,-Infinity];
    for (const {points} of shapes) for (const [x,y] of points) {
      bounds[0]=Math.min(bounds[0],x); bounds[1]=Math.min(bounds[1],y);
      bounds[2]=Math.max(bounds[2],x); bounds[3]=Math.max(bounds[3],y);
    }
    return {shapes,bounds,unit,skipped};
  }

  function preview(file) {
    const [left,bottom,right,top]=file.bounds;
    const width=right-left, height=top-bottom;
    const padding=Math.max(width,height)*.03 || 1;
    const d=file.shapes.map(({points,tag})=>'<path vector-effect="non-scaling-stroke" stroke="'+shades[tag]+'" d="M'+
      points.map(([x,y])=>n(x-left+padding)+" "+n(top-y+padding)).join("L")+'"/>').join("");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+n(width+2*padding)+' '+n(height+2*padding)+'" aria-label="印厂 DXF 预览" role="img" fill="none" stroke-width="1.15">'+d+'</svg>';
  }
  return {parse,preview};
})();
