import {assembly} from '../assembly.js';
import {rect,sheetMesh,innerRing} from './panel-geometry-four.js';
const pt=([x,z])=>[(x-435)*.093,(z-365)*.093];
const draw=pts=>pts.map(pt);
const podium=draw([[96,522],[215,361],[351,361],[466,195],[573,296],[573,450],[504,522]]);
const tower=draw([[351,522],[351,361],[466,195],[573,296],[573,450],[504,522]]);
const cap=draw([[351,522],[351,473],[447,335],[572,449],[504,522]]);
const arcade=draw([[96,522],[215,361],[351,361],[466,195],[535,108],[726,289],[504,522]]);
const entry=draw([[106,510],[222,374],[357,374],[466,220],[610,360],[578,395],[488,490],[488,478],[418,478],[418,522]]);
const stair=draw(rect(418,351,36,81)),upperStair=draw(rect(418,391,36,41));
const lifts=[draw(rect(466,378,16,19)),draw(rect(472,424,15,18))];
const overrun=draw(rect(418,380,74,73));
const level=[0,4.0,7.95,11.31,14.67,18.03,21.39,24.75,28.0,31.8,34.6];
const copper='#92573e';
export function pierced(g,name,x0,z0,width,height,wave,y0=0,thickness=.001,nx=8,ny=18){
 const quads=[];const pitchX=width/nx,pitchY=height/ny,r=Math.min(pitchX,pitchY)*.31;
 const surface=(x,y,back)=>[x0+x,y+y0,z0+(wave?.055*(1-Math.abs(((x/.215)%1)*2-1)):0)-(back?thickness:0)];
 for(let col=0;col<nx;col++)for(let row=0;row<ny;row++){
  const cx=(col+.5)*pitchX,cy=(row+.5)*pitchY,outer=[],inner=[];
  for(let m=0;m<8;m++){
   const angle=m*Math.PI/4,co=Math.cos(angle),si=Math.sin(angle),den=Math.max(Math.abs(co),Math.abs(si));
   outer.push([cx+.5*pitchX*co/den,cy+.5*pitchY*si/den]);
   inner.push([cx+r*co,cy+r*si]);
  }
  for(let m=0;m<8;m++){
   const k=(m+1)%8,of=surface(...outer[m],false),on=surface(...outer[k],false),inf=surface(...inner[m],false),inn=surface(...inner[k],false),ib=surface(...inner[m],true),nb=surface(...inner[k],true);
   quads.push([of,on,inn,inf],[ib,nb,surface(...outer[k],true),surface(...outer[m],true)],[inf,inn,nb,ib]);
  }
 }
 // Close the four outside edges as well as every punched opening.
 const rim=(x1,y1,x2,y2)=>quads.push([surface(x1,y1,false),surface(x2,y2,false),surface(x2,y2,true),surface(x1,y1,true)]);
 for(let i=0;i<2*nx;i++){let u=width*i/(2*nx),w=width*(i+1)/(2*nx);rim(u,0,w,0);rim(w,height,u,height);}
 for(let i=0;i<2*ny;i++){let v=height*i/(2*ny),w=height*(i+1)/(2*ny);rim(width,v,width,w);rim(0,w,0,v);}
 sheetMesh(g,name,quads,copper);
}
const mezzanine=draw([[351,522],[351,361],[466,195],[515,241.25],[515,510.52],[504,522]]);
function buildFromPlans({v,g,P,Q,U,wall,G,F,H,E,C,S,M,V,D,I,d,R,pairs,stair:steps}){
 const plates=[arcade,arcade,podium,mezzanine,tower,tower,tower,tower,cap,cap,overrun];
 // Drawings: LAN first and fourth plans. Coordinates use the same traced
 // plan space as the envelopes. The section establishes levels, not spans.
 if(!v){
  const pit=R(-1.75,5.33,-1.6,8.3);
  P('Lift pit',pit,-2.45,.2);wall(pit,-2.45,-.21,C,.23);
  const axis=5*.093,depth=.21;
  const station=(a,b,x)=>[x,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])];
  const skew=x=>station([356,362.56],[466.8,202.63],x);
  const fd=x=>station([466.8,202.63],[568,298.16],x);
  const front=[396,458],oblique=[363,399,436];
  // A and B flank the podium, F2 runs along the tower return. FD turns
  // with the diagonal shop wing. The two front posts shift above the podium.
  const piers=[
   ...[189,252,315,418].map(x=>[[x,517],0,2]),
   ...[217.52,252,315].map(x=>[[x,366],0,2]),
   [[356,410],0,7],[[356,474.57],0,9],[[356,362.56],0,7],
   ...front.map(x=>[[x,517],2,9]),...oblique.map(x=>[skew(x),2,7]),
   ...[466.8,496,531,568].map(x=>[fd(x),0,7]),
   [[568,380],0,7],[[540,428],0,9],[[565,449],0,9],
   [[501.87,517],0,9],[[105.91,517],0,2],
   [[535.52,115.39],0,1],[[626,201.13],0,1],[[718.92,289.18],0,1]
  ];
  // Individual pours terminate at a girder soffit. Where a cut-back
  // floor misses a column it continues uninterrupted to its next bearing.
  function post(p,first,last,name='Column',size=.36,color=C){
   let start=level[first];
   for(let j=first+1;j<=last;j++){
    if(j===3&&p[0]>515)continue;
    const h=j===2&&p[1]===517?.78:j===2&&Math.abs(p[1]-skew(p[0])[1])<.1?.78:.56;
    U(pt(p),start,level[j]-h,color,size,size,name);
    start=level[j];
   }
  }
  for(const args of piers)post(...args);
  const arcadeStart=[501.86,517],arcadeEnd=[718.92,289.18];
  // The concrete return column occupies one station on this line.
  for(let j=0;j<22;j++){
   const p=I(arcadeStart,arcadeEnd,(j+.5)/22);
   if(d(pt(p),pt([565,449]))>.36)post(p,0,1,'Arcade post',.14,S);
  }
  plates.forEach((ring,j)=>{
   const y=level[j],open=j===10?[]:[...lifts,j<8?stair:upperStair];
   P('Office slab '+j,ring,y,depth,C,open);
   if(!j)return;
   // Mitre the two sides of each beam together. At the crown a single
   // front member receives the screen and runs past the return axes.
   const crown=j>=7&&j<10,outer=innerRing(ring,axis-.21),inner=innerRing(ring,axis+.21);
   for(let i=0;i<ring.length;i++){
    let k=(i+1)%ring.length;
    const frontEdge=k===0,transfer=j===2&&(frontEdge||i===2);
    const name=transfer?'Podium transfer girder':j===1&&i===5?'Arcade girder':frontEdge&&crown?'Crown edge girder':'Concrete edge beam';
    if(crown&&frontEdge){
     Q(pt([504,517]),pt([351,517]),y-.56,y-depth,C,.42,name);
    }else P(name,[outer[i],outer[k],inner[k],inner[i]],y-depth,transfer?.57:.35,C);
   }
   if(j===10)return;
   const link=(a,b,n='Core tie beam',width=.32)=>{
    Q(pt(a),pt(b),y-.56,y-depth,C,width,n);
   };
   if(j<=2){
    // Ground axes A and B, and the F2 line under the tower setback.
    for(const x of [252,315])link([x,517],[x,366],'Podium cross beam');
    link([189,517],[217.52,366],'Podium cross beam');
    link([356,517],[356,362.56],'F2 girder',.4);
   }
   if(j===1){
    link(fd(466.8),fd(568),'FD girder',.4);
    for(const x of [496,531,568]){
     const [u,z]=fd(x);
     const d=(z-115.39-.9476*(u-535.52))/(1+.9476*.9476);
     link([u,z],[u+.9476*d,z-d],'Arcade cross beam');
    }
    link(fd(568),[565,449],'East girder',.38);
    link([565,449],[540,428],'Corner beam');
    link([540,428],[487,428]);
   }
   if(j<8){
    for(const z of [410,474.57]){
     const a=[356,z],b=z===410?[418,z]:j<=2?[418,517]:[418,432];
     link(a,b);
    }
    link([356,362.56],[418,362.56]);
    link(skew(399),[418,351]);
    link(skew(436),fd(496),'Oblique cross beam');
    link(fd(496),[454,351]);
    if(j!==3){
     link(fd(531),[482,378]);
     link([568,380],[482,380]);
     if(j!==1){
      link([565,449],[540,428],'Corner beam');
      link([540,428],[487,428]);
     }
    }else{
     link([510,380],[482,380]);
     link([510,428],[487,428]);

    }
   }else{
    link([356,474.57],[418,429]);
    link([540,428],[487,428]);
   }
   // Stair enclosure and two lift voids. Beams terminate on the walls.
   if(j>=3){
    link([396,517],[418,432]);
    link([458,517],[454,432]);
   }
   link([501.87,517],[487,442]);
   link([454,432],[472,432],'Lift lobby beam');
   // Set each header outside the clear stair well, flush with the cut.
   const well=j<8?stair:upperStair;
   for(const [i,sign] of [[0,-1],[2,1]]){
    const z=well[i][1]+sign*.16;
    Q([well[0][0],z],[well[1][0],z],y-.56,y-depth,C,.32,'Stair header');
   }
  });
  for(const r of lifts)F(r,(a,b,j)=>{
   if(j!==3)Q(a,b,-2.45,34.39);else pairs(level,(l,h)=>Q(a,b,l+2.1,h));
  });
  for(const [r,y,Y] of [[stair,0,24.75],[upperStair,24.75,34.39]])for(let j of [1,3])Q(r[j],r[(j+1)%4],y,Y);
  pairs(level.slice(0,8),(y,Y)=>steps(stair[0][0],stair[1][0],stair[0][1],stair[2][1],y,Y,C,1.18));
  pairs(level.slice(7,10),(y,Y)=>steps(upperStair[0][0],upperStair[1][0],upperStair[0][1],upperStair[2][1],y,Y,C,.73));
  return;
 }
 const Cu='#a45f40';
 F(entry,(a,b,j,l)=>G(a,b,0,4,l/1.35,V,D,'Shopfront',[2.7]));
 for(let [r,y,Y] of [[podium,4,7.95],[tower,7.95,14.67],[tower,14.67,24.75],[cap,24.75,31.8],[cap,31.8,34.6]]){
  F(r,(a,b,j,l)=>{
   const n=Math.ceil(l/1.35),cut=u=>I(a,b,u/n);
   const ys=[y,...level.filter(h=>h>y&&h<Y),Y];
   for(let k=0;k<n;k++){
    const open=y===14.67?[0,2,r.length-1].includes(j):y===7.95?j!==3&&k%2:y===24.75&&(j===2||j===3);
    const p=cut(k),q=cut(k+1);
    if(open)G(p,q,y,Y,1,V,S,'Office window',ys.slice(1,-1));
    else{
     Q(p,q,y,Y,k%3?Cu:'#8a4e39',.08,'Copper panel');
     for(let m=1;m<=2;m++)U(cut(k+m/3),y,Y,'#754134',.09,.12,'Copper fold');
    }
    U(p,y,Y,D,.07,.12,'Window post');
   }
   for(let h of ys.slice(1))H('Copper band',a,b,h-.115,Cu,.2,.23);
  });
 }
 for(let j of [1,2,7,9,10])P('Roof finish',plates[j],level[j]+.07,.07,M,j===10?[]:[j===1?podium:j===2?tower:j===7?cap:overrun]);
}

const record={
 "title": "Euravenir Tower",
 "architect": "LAN",
 "system": "Copper screens and glazing on vertical U-sections",
 "sources": [
  {
   "label": "LAN · first floor, axes A, B and F2",
   "url": "https://drive.google.com/file/d/1nytSzZ5Dfy4WJ_ci_o6-dy3xECSMAIy-/view"
  },
  {
   "label": "LAN · fourth floor, oblique and street columns",
   "url": "https://drive.google.com/file/d/1T9kvHF1PMxgYA3EvVGWgsbVgsV-iTkgv/view"
  },
  {
   "label": "LAN · project dossier and façade grid",
   "url": "https://s3-eu-west-1.amazonaws.com/lan-test/projects/project_files/lille/LAN_LILLE_EN-web.pdf"
  },
  {
   "label": "LAN · lengthwise section, north and west elevations, plans",
   "url": "https://s3-eu-west-1.amazonaws.com/lan-test/projects/project_files/lille/LAN_LILLE_EN-web.pdf"
  },
  {
   "label": "CAUE · envelope fixed to metal U-sections",
   "url": "https://www.caue-observatoire.fr/ouvrage/tour-euravenir-euralille/?export=fiche-pdf"
  },
  {
   "label": "Floor plans, upper plan, building section and site photography",
   "url": "https://drive.google.com/drive/folders/1XTGWHPK7Dq_M81IkEslfmJsx3jeWfKbc"
  },
  {
   "label": "LAN · concrete core and post-and-beam construction",
   "url": "https://www.lan-paris.com/fr/projects/lille"
  },
  {
   "label": "LAN · upper plan, shortened stair and two lift shafts",
   "url": "https://drive.google.com/file/d/1tI5syXzK0seCNI55KwA1xvsLsPKv6Ffx/view"
  }
 ]
};
const framing={
 'Podium transfer girder':'The upper columns shift relative to the shop grid. This deeper member illustrates a possible transfer at the podium roof.',
 'Core tie beam':'The beam stops at the stair or lift enclosure. Its span is inferred from the plan.',
 'Crown edge girder':'The copper carriers and glazing brackets meet this girder along the recessed front support line.',
 'Arcade girder':'The arcade posts meet the underside of this girder inside the outer slab edge.',
 'Concrete edge beam':'The column line is set back from the facade. The slab projects beyond it.'
};
export default {...record,explainMember({name}){
 if(framing[name])return {title:name,detail:'Inferred framing',use:framing[name]};
},build(g,v){buildFromPlans(assembly(g,v),0)}};
