"use strict";

const PackArtwork = (() => {
  const defaults = {x:0,y:0,scale:100,angle:0,fit:"contain"};
  const limits = {x:[-250,250],y:[-250,250],scale:[5,800],angle:[-180,180]};
  const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
  const degrees = angle => ((angle + 180) % 360 + 360) % 360 - 180;

  function transform(values = {}) {
    const result = {...defaults};
    for (const [key,[min,max]] of Object.entries(limits)) {
      if (Number.isFinite(values?.[key])) result[key] = clamp(values[key],min,max);
    }
    if (values?.fit === "cover") result.fit = "cover";
    return result;
  }

  function placement(art,width,height) {
    const [,,sw,sh] = art.rect;
    const {x,y,scale,angle,fit} = art.transform;
    const factor = (fit === "cover" ? Math.max : Math.min)(width/sw,height/sh)*scale/100;
    return {
      cx:width*(.5+x/100), cy:height*(.5+y/100), width:sw*factor, height:sh*factor, angle:angle*Math.PI/180
    };
  }

  function draw(context,art,width,height,left=0,top=0) {
    const p = placement(art,width,height);
    context.save();
    context.translate(left+p.cx,top+p.cy);
    context.rotate(p.angle);
    context.imageSmoothingQuality = "high";
    context.drawImage(art.image,...art.rect,-p.width/2,-p.height/2,p.width,p.height);
    context.restore();
  }

  function localToPage(x,y,p,left=0,top=0) {
    const cos=Math.cos(p.angle), sin=Math.sin(p.angle);
    return [left+p.cx+x*cos-y*sin,top+p.cy+x*sin+y*cos];
  }

  function hit(x,y,p) {
    const dx=x-p.cx,dy=y-p.cy;
    const cos=Math.cos(p.angle),sin=Math.sin(p.angle);
    return Math.abs(dx*cos+dy*sin)<=p.width/2 && Math.abs(-dx*sin+dy*cos)<=p.height/2;
  }

  return {defaults,limits,transform,placement,draw,localToPage,hit,degrees};
})();
