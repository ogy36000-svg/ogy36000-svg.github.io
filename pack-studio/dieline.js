"use strict";

const PackDieline = (() => {
  const layers = {
    CUT: {color:"#2f6cdd", width:.23, aci:5, closed:true},
    CREASE: {color:"#d33b53", width:.20, dash:"2 1", aci:1},
    BLEED: {color:"#27865a", width:.20, dash:"3 1.5", aci:3, closed:true}
  };
  const n = PackStructures.n;

  function groups(result, useBleed) {
    return Object.entries(PackStructures.getPaths(result,useBleed)).filter(([,paths]) => paths.length);
  }

  function svg(result, annotated = false) {
    const paths = groups(result,true).reverse().map(([name, paths]) => {
      const layer = layers[name];
      const d = paths.map(path => "M"+path.map(([x,y])=>n(x)+" "+n(y)).join("L")+(layer.closed?"Z":"")).join(" ");
      const dash = layer.dash ? ' stroke-dasharray="'+layer.dash+'"' : "";
      return '<g id="'+name+'" fill="none" stroke="'+layer.color+'" stroke-width="'+(annotated ? layer.width*2 : layer.width)+'"'+dash+'><path d="'+d+'"/></g>';
    }).join("");
    const labels = annotated ? result.pieces.flatMap(piece=>piece.panels.map(({label,rect:[x,y,w,h]})=>
      '<text x="'+n(x+w/2)+'" y="'+n(y+h/2)+'" font-size="'+n(Math.min(6,Math.min(w,h)*.25))+'">'+label+'</text>')).join("") : "";
    const desc = "Pack Studio | "+result.key+" | score center distance "+result.score.join(" x ")+" mm";
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+result.width+'mm" height="'+result.height+'mm" viewBox="0 0 '+result.width+' '+result.height+'" role="img" aria-label="盒型展开刀线">' +
      '<title>'+desc+'</title>'+paths+(labels ? '<g fill="#536478" text-anchor="middle" dominant-baseline="middle">'+labels+'</g>' : "")+'</svg>';
  }

  function pdf(result) {
    const pt = 72/25.4;
    const pos = ([x,y]) => n(x*pt)+" "+n((result.height-y)*pt);
    const inks={CUT:"0.815 0.51 0 0.13",CREASE:"0 0.72 0.61 0.17",BLEED:"0.71 0 0.33 0.47"};
    const items = groups(result,true);
    const refs = items.map((_,i)=>(i+5)+" 0 R");
    const props = items.map(([name],i)=>"/"+name+" "+refs[i]).join(" ");
    const stream = items.map(([name, paths]) => {
      const layer=layers[name];
      const ops = paths.map(path => path.map((point,i)=>pos(point)+(i?" l":" m")).join("\n")+(layer.closed?"\nh":"")).join("\n");
      const dash=layer.dash ? (name==="BLEED"?"[8.5 4.25]":"[5.67 2.83]") : "[]";
      return "/OC /"+name+" BDC\n"+inks[name]+" K "+n(layer.width*pt)+" w 1 j "+dash+" 0 d\n"+ops+"\nS\nEMC\n";
    }).join("");
    const objects = [
      "<< /Type /Catalog /Pages 2 0 R /OCProperties << /OCGs ["+refs.join(" ")+"] /D << /Order ["+refs.join(" ")+"] /ON ["+refs.join(" ")+"] >> >> >>",
      "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+n(result.width*pt)+" "+n(result.height*pt)+"] /Resources << /Properties << "+props+" >> >> /Contents 4 0 R >>",
      "<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream",
      ...items.map(([name])=>"<< /Type /OCG /Name ("+name+") >>")
    ];
    let output="%PDF-1.5\n";
    const offsets=["0000000000 65535 f \n"];
    objects.forEach((object,i)=>{
      offsets.push(String(output.length).padStart(10,"0")+" 00000 n \n");
      output+=(i+1)+" 0 obj\n"+object+"\nendobj\n";
    });
    return output+"xref\n0 "+offsets.length+"\n"+offsets.join("")+"trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+output.length+"\n%%EOF\n";
  }

  function dxf(result) {
    const pair = (...values) => values.join("\r\n")+"\r\n";
    const items = groups(result,false);
    const layerTable = items.map(([name])=>pair(0,"LAYER",100,"AcDbSymbolTableRecord",100,"AcDbLayerTableRecord",2,name,70,0,62,layers[name].aci,6,"CONTINUOUS")).join("");
    const entities = items.flatMap(([name, paths]) => paths.map(path => {
      if (!layers[name].closed) {
        const [[x1,y1],[x2,y2]] = path;
        return pair(0,"LINE",100,"AcDbEntity",8,name,100,"AcDbLine",10,x1,20,n(result.height-y1),30,0,11,x2,21,n(result.height-y2),31,0);
      }
      const vertices = path.flatMap(([x,y])=>[10,x,20,n(result.height-y)]);
      return pair(0,"LWPOLYLINE",100,"AcDbEntity",8,name,100,"AcDbPolyline",90,path.length,70,1,...vertices);
    })).join("");
    return pair(0,"SECTION",2,"HEADER",9,"$ACADVER",1,"AC1015",9,"$INSUNITS",70,4,9,"$MEASUREMENT",70,1,0,"ENDSEC")+
      pair(0,"SECTION",2,"TABLES",0,"TABLE",2,"LAYER",70,items.length)+layerTable+
      pair(0,"ENDTAB",0,"ENDSEC",0,"SECTION",2,"ENTITIES")+entities+pair(0,"ENDSEC",0,"EOF");
  }

  return {svg,pdf,dxf};
})();
