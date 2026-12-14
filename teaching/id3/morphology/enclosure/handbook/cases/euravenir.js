import {assembly} from '../assembly.js';
import {boundary,edge,face,floor,rect,sheetMesh,innerRing,slabWithVoids,vNote} from './panel-geometry-four.js';
const pt=([x,z])=>[(x-435)*.093,(z-365)*.093];
const draw=pts=>pts.map(pt);
const podium=draw([[96,522],[215,361],[351,361],[466,195],[573,296],[573,450],[504,522]]);
const tower=draw([[351,522],[351,361],[466,195],[573,296],[573,450],[504,522]]);
const cap=draw([[351,522],[351,473],[447,335],[572,449],[504,522]]);
const arcade=draw([[96,522],[215,361],[351,361],[466,195],[535,108],[726,289],[504,522]]);
const entry=draw([[106,510],[222,374],[357,374],[466,220],[610,360],[578,395],[488,490],[488,478],[418,478],[418,522]]);
const stair=draw(rect(424,351,31,81)),upperStair=draw(rect(424,391,31,38));
const lifts=[draw(rect(466,378,16,19)),draw(rect(472,424,15,18))];
const overrun=draw(rect(420,374,72,79));
const level=[0,4.0,7.95,11.31,14.67,18.03,21.39,24.75,28.0,31.8,34.6];
const structure='#b9b9b0',glass='#7194a4',copper='#92573e',darkCopper='#724e40',edgeSteel='#555c62';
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
 const piers=[[189,517,2],[252,517,2],[315,517,2],[353,410,7],[353,475,9],[418,517,9],[496,235,7],[531,267,7],[563,298,7],[540,428,9],[566,449,9],[568,380,7],[467,201,7],[355,366,7]];
 if(!v){
  const pit=R(-1.36,5.33,-1.6,8.3);
  P('Lift pit',pit,-2.45,.2);wall(pit,-2.45,-.21,C,.23);
  plates.forEach((r,j)=>{
    const y=level[j],open=j===10?[]:[...lifts,j<8?stair:upperStair];
    P('Office slab '+j,r,y,.21,C,open);
    if(j)E('Concrete edge beam',r,y-.33,C,.29,.24);
  });
  for(const [x,z,j] of piers)U(pt([x,z]),0,level[j]-.21,C,.36);
  for(const r of lifts)F(r,(a,b,j)=>{
    if(j!==3)Q(a,b,-2.45,34.39);else pairs(level,(l,h)=>Q(a,b,l+2.1,h));
  });
  for(const [r,y,Y] of [[stair,0,24.75],[upperStair,24.75,34.39]])for(let j of [1,3])Q(r[j],r[(j+1)%4],y,Y);
  pairs(level.slice(0,8),(y,Y)=>steps(stair[0][0],stair[1][0],stair[0][1],stair[2][1],y,Y,C,1.18));
  const a=pt([504,522]),b=pt([726,289]);
  for(let j=0;j<22;j++)U(I(a,b,(j+.5)/22),0,3.79,S,.14,.14,'Arcade post');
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
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
