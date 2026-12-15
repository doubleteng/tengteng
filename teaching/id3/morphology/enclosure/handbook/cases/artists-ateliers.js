import {assembly} from '../assembly.js';
const levels=[0,4.2,8.4,12.6,18.6];
export const a1={
 id:'a1',title:'A1 · Natural Brite',W:30.6,D:12.2,finish:'Natural Brite aluminium',metal:'#bec8ca',alternate:'#c5cdcd',
 cuts:[0,0,.7,.7], plan:'1qjo9ErJl6fMnZFzX8PWbpC-Pj8xB0Y4i',section:'1NFjaWs8OwFHP-hhCev6AX-C466vFq2ko',
 sheets:['1jEkTkt2CiSXGwWsdqXt4rm_BGH7TsRdO','19yEJH3TBK63GFsW3rM9pprEVSmyQvG6I','1WV7IOzrxdzHME7vV_S3plSKjD6EchH1-','1eqpDRkMi444-Ko4CMEkcRaDckvD8S1Kj'],
 faces:[
  [[10.8,18,0],[0,5.4,1],[19.8,27,1],[7.2,12.6,2],[7.2,12.6,3],[25.2,30.6,3]],
  [[7.2,14.4,1],[0,3.6,2],[16.2,23.4,2],[5.4,10.8,3],[25.2,30.6,3]],
  [[1.6,7,0],[7,12.2,2],[0,3.4,3]],
  [[3.4,7,0],[8.8,12.2,1],[0,5.2,3]]
 ],
 stair:[3.6,12.6,25.2,2.7],core:[10.7,19.8,2.2,7.6]
};
export const d4={
 id:'d4',title:'D4 · Black aluminium',W:26.6,D:11.6,finish:'Black-finished aluminium',metal:'#363c41',alternate:'#41474b',
 cuts:[.7,.7,.4,.4], plan:'1oA5_kV7Q9_55N98b8kihm4GPVx91-EHz',section:'1rylUQck9i1AD2Up4Uge8BIs4OhMxw7eR',
 sheets:['1BMIpzzlLbU0leoikBJgjstDceov9yqu9','1myoPwyzBij7j3FFzyW6dgnQ55j7WHawD','1bczcElelcywNbrsUjqUGSa1UBCSYGLIQ','1F8gh7NOqL6wnqHqLT6NZKhSnzIW8X_k4'],
 faces:[
  [[10.6,16,0],[0,5.2,1],[17.8,23.2,1],[7,12.4,2],[7,12.4,3],[21.4,26.6,3]],
  [[7,12.4,1],[0,3.4,2],[14.2,19.6,2],[5.2,10.6,3],[21.4,26.6,3]],
  [[1.3,4.9,0],[6.7,11.6,2],[0,3.1,3]],
  [[3.1,6.7,0],[8.5,11.6,1],[0,4.9,3]]
 ],
 stair:[1.8,10.6,21.4,1.9],core:[8.8,17.9,2.2,7.6]
};
function cores(p){
 const silver=p.id==='a1',bottom=silver?300:328;
 const xyz=(x,z)=>[p.W*(747-x)/745,p.D*(bottom-z)/(bottom-3)];
 const rect=([x0,x1,z0,z1])=>{const lo=xyz(x1,z1),hi=xyz(x0,z0);return [lo[0],hi[0],lo[1],hi[1]];};
 const stair=rect(silver?[419,480,120,228]:[425,495,121,245]);
 const lift=rect(silver?[315,359,121,169]:[306,358,122,177]);
 const roof=rect(silver?[272,412,120,228]:[254,419,121,245]);
 return {stair,lift,roof};
}
function buildFromPlans({v,g,C,S,D,M,R,I,F,P,H,B,E,U,Q,wall,G,pairs,stair,V},variant){
 const p=variant?d4:a1,w=p.W,d=p.D,r=R(0,w,0,d),c=cores(p),plant=R(...c.roof),[s,h,e,t]=p.stair,m=(s+h)/2;
 if(!v){
  const xs=(variant?[.094,.365,.634,.906]:[.088,.363,.637,.912]).map(u=>u*w),z=d*(variant?.19:.198);
  for(let [j,x] of xs.entries())for(let b of j===0||j===3?[z,d-z]:[d-z])U([x,b],0,18.34,C,.6,.25,'Studio column');
  levels.forEach((y,k)=>P('Studio slab',r,y,.26,C,k===4?[plant]:k?[R(...c.stair),R(...c.lift)]:[]));
  wall(plant,15.52,18.34,C,.2,'Recessed plant room');P('Service deck',plant,15.78,.26);
  pairs(levels,(y,Y,i)=>{
   for(const [n,box] of [c.stair,c.lift].entries()){
    F(R(...box),(a,b,j)=>{
     const top=n?Math.min(15.52,Y):Y;
     if(j!==(n?3:1))Q(a,b,y,top);
     else{Q(a,I(a,b,.44),y,top);Q(I(a,b,.44),b,y+2.15,top)}
    });
   }
   if(i<3)stair(...c.stair,y,Y,C,.87);
  });
  P('Landing',R(m-.59,m+.59,-t,0),2.1,.16);P('Upper entrance',R(h,e,-t,0),4.2,.16);
  for(const x of [m,h,e-.1])Q([x,-t],[x,0],0,x===m?1.94:4.04,C,.17,'Landing wall');
  for(let [a,b,y] of [[s,m-.59,0],[m+.59,h,2.1]]){
   const section=[[a,y-.14]];
   for(let k=0;k<12;k++)for(let u of [k,k+1])section.push([a+(b-a)*u/12,y+(k+1)*.175]);
   section.push([b,y+1.96]);
   g.plate('Entrance stair',section.map(([x,u])=>[x,u,0]),[0,0,-t],C);
  }
 }else{
  const faces=[[[0,d],[w,d]],[[w,0],[0,0]],[[w,d],[w,0]],[[0,0],[0,d]]];
  faces.forEach(([a,b],i)=>{
   let length=i<2?w:d,pt=x=>I(a,b,x/length),seams=[];
   for(let x=p.cuts[i]||.9;x<length-.01;x+=.9)seams.push(x);
   pairs([...levels.slice(0,4),19],(y,Y,k)=>{
    const windows=p.faces[i].filter(o=>o[2]===k),top=y+(k===3?5.4:3.6);
    pairs([0,...seams,...windows.flatMap(o=>o.slice(0,2)),length].sort((a,b)=>a-b),(l,u,j)=>{
     if(u-l<.01)return;
     const low=windows.some(([x,X])=>(l+u)/2>x&&(l+u)/2<X)?top:y;
     // These plan edges run clockwise. Positive depth faces the room.
     Q(pt(l),pt(u),low,Y,'#d3b067',.08,'Outer rock-wool insulation course',.054);
     Q(pt(l),pt(u),low,Y,'#dfc37b',.08,'Inner rock-wool insulation course',.134);
     const end=Math.min(u,l+.12);
     Q(pt(l),pt(end),low,Y,D,.003,'Panel rail',-.004);
     Q(pt(l),pt(Math.min(l+.003,u)),low,Y,D,.055,'Rail web',-.001);
     Q(pt(l),pt(u),low,Y,j%4?p.metal:p.alternate,.004,p.finish,-.008);
    });
    for(const [l,u] of windows)G(pt(l),pt(u),y,top,(u-l)/1.8,V,D,'Studio window',[y+2.4]);
   });
  });
  P('Roof',r,18.68,.08,D,[plant]);P('Plant well',plant,15.85,.07,D);
  for(let [l,u,y,Y] of [[s,m-.59,0,2.1],[m-.59,m+.59,2.1,2.1],[m+.59,h,2.1,4.2],[h,e,4.2,4.2]]){
   B('Outside handrail',[l,-t],[u,-t],y+1,Y+1,D,.06,.06);
   for(let j=0;j<=6;j++)U([l+(u-l)*j/6,-t],y+(Y-y)*j/6-.05,y+(Y-y)*j/6+1,D,.044,.044,'Guard post');
  }
 }
}

const record={
 "title": "Artists’ Ateliers",
 "architect": "Barozzi Veiga",
 "system": "Riveted aluminium rainscreens on two concrete ateliers",
 "sources": [
  {
   "label": "Barozzi & Trinari · executive drawings, cladding and structure",
   "url": "https://www.iuav.it/sites/default/files/2024-10/VesperNo.5_Moby-Dick_WEB_5_Barozzi-Trinari.pdf#page=7"
  },
  {
   "label": "Built pair · project photography",
   "url": "https://barozziveiga.com/projects/artists-atelier"
  },
  {
   "label": "A1 · first-floor plan",
   "url": "https://drive.google.com/open?id=1qjo9ErJl6fMnZFzX8PWbpC-Pj8xB0Y4i"
  },
  {
   "label": "A1 · longitudinal section",
   "url": "https://drive.google.com/open?id=1NFjaWs8OwFHP-hhCev6AX-C466vFq2ko"
  },
  {
   "label": "A1 · long elevation",
   "url": "https://drive.google.com/open?id=1jEkTkt2CiSXGwWsdqXt4rm_BGH7TsRdO"
  },
  {
   "label": "A1 · external stair elevation",
   "url": "https://drive.google.com/open?id=19yEJH3TBK63GFsW3rM9pprEVSmyQvG6I"
  },
  {
   "label": "A1 · short elevation with second-floor corner glazing",
   "url": "https://drive.google.com/open?id=1WV7IOzrxdzHME7vV_S3plSKjD6EchH1-"
  },
  {
   "label": "A1 · short elevation with first-floor corner glazing",
   "url": "https://drive.google.com/open?id=1eqpDRkMi444-Ko4CMEkcRaDckvD8S1Kj"
  },
  {
   "label": "PCS Aluminium · installed A1 mirror composite sheet",
   "url": "https://pcsaluminium.com/case-studies/greenwich-design-london/"
  }
 ]
};
record.variants=[
 {
  "id": "a1",
  "title": "A1 · Natural Brite",
  "sources": [
   {
    "label": "Barozzi & Trinari · executive drawings, cladding and structure",
    "url": "https://www.iuav.it/sites/default/files/2024-10/VesperNo.5_Moby-Dick_WEB_5_Barozzi-Trinari.pdf#page=7"
   },
   {
    "label": "Built pair · project photography",
    "url": "https://barozziveiga.com/projects/artists-atelier"
   },
   {
    "label": "A1 · first-floor plan",
    "url": "https://drive.google.com/open?id=1qjo9ErJl6fMnZFzX8PWbpC-Pj8xB0Y4i"
   },
   {
    "label": "A1 · longitudinal section",
    "url": "https://drive.google.com/open?id=1NFjaWs8OwFHP-hhCev6AX-C466vFq2ko"
   },
   {
    "label": "A1 · long elevation",
    "url": "https://drive.google.com/open?id=1jEkTkt2CiSXGwWsdqXt4rm_BGH7TsRdO"
   },
   {
    "label": "A1 · external stair elevation",
    "url": "https://drive.google.com/open?id=19yEJH3TBK63GFsW3rM9pprEVSmyQvG6I"
   },
   {
    "label": "A1 · short elevation with second-floor corner glazing",
    "url": "https://drive.google.com/open?id=1WV7IOzrxdzHME7vV_S3plSKjD6EchH1-"
   },
   {
    "label": "A1 · short elevation with first-floor corner glazing",
    "url": "https://drive.google.com/open?id=1eqpDRkMi444-Ko4CMEkcRaDckvD8S1Kj"
   },
   {
    "label": "PCS Aluminium · installed A1 mirror composite sheet",
    "url": "https://pcsaluminium.com/case-studies/greenwich-design-london/"
   }
  ]
 },
 {
  "id": "d4",
  "title": "D4 · Black aluminium",
  "sources": [
   {
    "label": "Barozzi & Trinari · executive drawings, cladding and structure",
    "url": "https://www.iuav.it/sites/default/files/2024-10/VesperNo.5_Moby-Dick_WEB_5_Barozzi-Trinari.pdf#page=7"
   },
   {
    "label": "Built pair · project photography",
    "url": "https://barozziveiga.com/projects/artists-atelier"
   },
   {
    "label": "D4 · first-floor plan",
    "url": "https://drive.google.com/open?id=1oA5_kV7Q9_55N98b8kihm4GPVx91-EHz"
   },
   {
    "label": "D4 · longitudinal section",
    "url": "https://drive.google.com/open?id=1rylUQck9i1AD2Up4Uge8BIs4OhMxw7eR"
   },
   {
    "label": "D4 · long elevation",
    "url": "https://drive.google.com/open?id=1BMIpzzlLbU0leoikBJgjstDceov9yqu9"
   },
   {
    "label": "D4 · external stair elevation",
    "url": "https://drive.google.com/open?id=1myoPwyzBij7j3FFzyW6dgnQ55j7WHawD"
   },
   {
    "label": "D4 · short elevation with second-floor corner glazing",
    "url": "https://drive.google.com/open?id=1bczcElelcywNbrsUjqUGSa1UBCSYGLIQ"
   },
   {
    "label": "D4 · short elevation with first-floor corner glazing",
    "url": "https://drive.google.com/open?id=1F8gh7NOqL6wnqHqLT6NZKhSnzIW8X_k4"
   },
   {
    "label": "PCS Aluminium · installed A1 mirror composite sheet",
    "url": "https://pcsaluminium.com/case-studies/greenwich-design-london/"
   }
  ],
  "evidence": [
   {
    "key": "d4",
    "title": "D4 long elevation",
    "src": "references/ateliers-d4.png",
    "kind": "Project elevation",
    "credit": "Barozzi Veiga",
    "url": "https://drive.google.com/open?id=1BMIpzzlLbU0leoikBJgjstDceov9yqu9"
   }
  ],
  "initialRefs": [
   "d4",
   "d4",
   "d4",
   "d4",
   "d4",
   "d4"
  ]
 }
].map((q,i)=>({...q,build(g,v){buildFromPlans(assembly(g,v),i)}}));
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
