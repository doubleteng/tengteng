import {assembly} from '../assembly.js';
const unit=6.096/46, H=5.29;
const coords=(x,z)=>[(x-222)*unit,(z-96)*unit];
export const ground=[[334,96],[554,96],[554,170],[628,170],[628,244],[554,244],[554,317],[591,317],[591,527],[480,527],[480,465],[443,465],[443,427],[370,427],[370,465],[295,465],[295,427],[258,427],[258,390],[222,390],[222,317],[259,317],[259,244],[222,244],[222,170],[258,170],[258,132],[334,132]];
export const upper=[[222,96],[591,96],[591,170],[628,170],[628,244],[591,244],[591,465],[443,465],[443,427],[370,427],[370,465],[205,465],[205,428],[222,428]];
const singleStorey=[[480,465],[591,465],[591,527],[480,527]];
const wells=[[296,170,332,206],[480,193,516,229],[296,332,332,369],[458,354,496,391]];
// Positions on the 1000 px plan. Cut to the inside of the framing at openings.
const stairs=[[259,244,278,296],[307,299,333,317],[480,244,501,297],[481,298,554,317],[370,355,390,395],[392,408,442,427]];
const monitors=[[296,170,370,244,5.25],[443,170,517,244,2.62],[296,317,370,390,2.62],[443,317,517,390,5.25],[517,390,591,465,2.62],[370,244,443,317,2.62]];
const portals=[[222,244,259,317],[554,244,591,317]];
const X=[222,296,370,443,517,591],Z=[96,170,244,317,390,465];
function buildFromPlans({v,g,C,S,M,V,R,F,div,pairs,P,B,H:beam,J,E,U,Q,wall,G,ribs}){
 const p=q=>coords(...q),to=r=>r.map(p),ring=([a,b,c,d],offset=0)=>{
  const [x,z]=coords(a,b),[u,w]=coords(c,d);
  return R(x+offset,u-offset,z+offset,w-offset);
 };
 const roof=to(upper),top=2*H,t=.22,bh=.52;
 const openings=monitors.slice(0,5).map(q=>ring(q,.26));
 const recesses=portals.map(q=>ring(q));
 const marks=[
  [370,96],[443,96],[517,96],
  ...[170,244,317,390].flatMap(z=>X.map(x=>[x,z])),
  [259,244],[259,317],[554,244],[554,317],
  [296,465],[370,465],[443,465],[517,465],[591,465]
 ];
 // The four freestanding porch supports are inboard of the upper outline.
 const offsets=[[241,115,222],[296,105,296],[573,115,591],[241,446,222]];
 if(!v){
  P('Ground slab',to(ground),0,.22,C);
  function column(q,h,name){
   const [x,z]=p(q);
   P('Column footing',R(x-.64,x+.64,z-.64,z+.64),-.26,.42,C);
   U([x,z],-.26,h,S,.28,.28,name);
  }
  for(const q of marks)column(q,top-t-bh,'Steel column');
  for(const [x,z,a] of offsets){
   column([x,z],H-t-bh,'Porch column');
   const b=x===573?517:370;
   beam('Overhang girder',p([Math.min(a,b)-1.2,z]),p([Math.max(a,b)+1.2,z]),H-t-bh/2,S,.32,bh);
   U(p([a,z]),H-t,top-t-bh,S,.28,.28,'Upper column');
   beam('Roof return',p([Math.min(a,b),z]),p([Math.max(a,b),z]),top-t-bh/2,S,.29,bh);
  }
  for(const [y,holes] of [[H,[...wells,...stairs].map(q=>ring(q,.16))],[top,openings]]){
   const high=y===top,h=y-t,level=high?'Roof':'Floor';
   P(level+' deck',roof,y,t,C,[...holes,...recesses]);
   // Merge grid and perimeter lines before cutting the web at shafts.
   const lines=new Map();
   function add(a,b){
    const k=a[0]===b[0]?0:1,id=k+':'+a[k];
    if(!lines.has(id))lines.set(id,{k,axis:a[k],spans:[]});
    lines.get(id).spans.push([Math.min(a[1-k],b[1-k]),Math.max(a[1-k],b[1-k])]);
   }
   F(upper,add);
   for(const x of X){if(!high&&x===517)add([x,96],[x,298]);else add([x,96],[x,465]);}
   if(!high)add([517,317],[517,465]);
   for(const z of Z){
    if(z===465){add([205,z],[370,z]);add([443,z],[591,z]);}
    else add([222,z],[z===170||z===244?628:591,z]);
   }
   for(const x of [259,554])add([x,244],[x,317]);
   for(const {k,axis,spans} of lines.values()){
    const runs=[];
    for(const [a,b] of spans.sort((a,b)=>a[0]-b[0])){
     const last=runs.at(-1);
     if(last&&a<=last[1])last[1]=Math.max(last[1],b);else runs.push([a,b]);
    }
    const at=a=>p(k?[a,axis]:[axis,a]);
    for(const [a,b] of runs)beam(level+' girder',at(a),at(b),h-bh/2,S,.28,bh);
   }
   for(const q of holes)E(level+' trimmer',q,h-.21,S,.16,.42);
   // Extend the jamb beams to the main grid on either side of each shaft.
   if(!high)for(const [a,b,c,d] of [...wells,...stairs]){
    for(const x of [a+.16/unit,c-.16/unit]){
     const lo=Z.filter(z=>z<=b).at(-1),hi=Z.find(z=>z>=d);
     if(b-lo>2&&!(x>370&&x<443&&b===408))beam('Well header',p([x,lo]),p([x,b+.16/unit]),h-.21,S,.16,.42);
     if(hi-d>2&&!(x>370&&x<443&&d===427))beam('Well header',p([x,d-.16/unit]),p([x,hi]),h-.21,S,.16,.42);
    }
   }
   pairs(Z,(a,b)=>{
    for(const raw of div(a,b,4).slice(1,-1)){
     const z=raw<116?119:raw>445?442:Math.abs(raw-299)<2?294:Math.abs(raw-409)<2?403:raw;
     let segments=[[222,z>170&&z<244?628:591]];
     for(const q of [...recesses,...(high?monitors.slice(0,5).map(q=>ring(q)):holes),ring([370,427,443,465])]){
      const u=q[0][0]/unit+222,r=q[2][0]/unit+222,hz=p([222,z])[1];
      if(hz<=q[0][1]||hz>=q[2][1])continue;
      segments=segments.flatMap(([l,h])=>[[l,Math.min(h,u)],[Math.max(l,r),h]]).filter(([l,h])=>h-l>1.8);
     }
     for(const [l,r] of segments)J(level+' joist',p([l,z]),p([r,z]),h-.17,.16,.34);
    }
   });
  }
  // Secondary rails under the projecting floor pick up the recessed walls.
  for(const [a,b] of [[[258,132],[334,132]],[[258,132],[258,170]],[[334,96],[334,132]],[[554,96],[554,170]],[[258,390],[258,427]],[[258,427],[296,427]],[[480,390],[480,465]]])
   beam('Recess header',p(a),p(b),H-t-.18,S,.24,.36);
  // Perimeter bracing is documented. Locations and profiles are illustrative.
  for(const [a,b] of [[[370,96],[443,96]],[[591,317],[591,390]],[[222,317],[222,390]],[[517,465],[591,465]]]){
   for(const y of [0,H])B('Perimeter diagonal',p(a),p(b),y,y+H-t-bh,S,.13,.13);
  }
  P('Hall roof',to(singleStorey),H,t);
  for(const x of [480,591]){
   column([x,527],H-t-bh,'Hall post');
   if(x===480)column([x,465],H-t-bh,'Hall post');
   beam('Hall beam',p([x,465]),p([x,527]),H-t-bh/2,S,.28,bh);
  }
  for(const z of div(465,527,4).slice(1))beam('Hall cross beam',p([480,z]),p([591,z]),H-t-bh/2,S,.28,bh);
  for(const x of [222,591,259,554])
   beam('Shade support',p([x,244]),p([x,317]),H-.148,S,.26,.144);
  for(const z of [427,465])beam('Courtyard header',p([370,z]),p([443,z]),H-.16,S,.26,.20);
 }else{
  P('Roof membrane',roof,top+.065,.065,M,[...openings,...recesses]);
  P('Hall membrane',to(singleStorey),H+.065,.065,M);
  for(const [x,u] of [[198,259]])for(let i=0;i<30;i++){
   const z=244+(i+.5)*73/30;
   beam('West shade blade',p([x,z]),p([u,z]),H-.038,M,.055,.076);
  }
  for(let i=0;i<30;i++){
   const x=370+(i+.5)*73/30;
   beam('Courtyard shade blade',p([x,427]),p([x,485]),H-.03,M,.06,.06);
  }
 }
 for(const [j,q] of monitors.entries()){
  const r=ring(q,.13),y=top+q[4],mech=j===5;
  if(!v){
   E('Monitor curb',r,top-.02,S,.2,.4);
   for(const a of r)U(a,top+.18,y-.44,S,.16,.16,mech?'Plant post':'Lantern post');
   E(mech?'Plant head':'Lantern head',r,y-.30,S,.18,.28);
   for(const z of div(r[0][1],r[2][1],4).slice(1,-1))J('Monitor joist',[r[0][0],z],[r[2][0],z],y-.29,.15,.26);
   P(mech?'Plant lid':'Lantern lid',r,y,.16);
  }else{
   if(mech)wall(r,top+.18,y-.44,M,.13,'Mechanical room');
   else F(r,(a,b)=>{
    const n=8;
    G(a,b,top+.18,y-.44,n,V,S,'Daylight monitor',[],0,.06,.12);
    for(const off of [-.032,.032])for(let i=0;i<n;i++){
     const at=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],gap=.03/Math.hypot(a[0]-b[0],a[1]-b[1]);
     Q(at(i/n+gap),at((i+1)/n-gap),top+.21,y-.47,V,.008,'Monitor outer lite',off-.004);
    }
   });
   P('Monitor roof',r,y+.065,.065,M);
  }
 }
}
const record={
 "title": "South Mountain Community Library",
 "architect": "Richärd + Bauer / Richärd Kennedy Architects",
 "system": "Bent copper rainscreen and glazed daylight monitors",
 "sources": [
  {
   "label": "Architect · upper-floor plan",
   "url": "https://drive.google.com/open?id=145C2fauFo9RWE7PP3TS8RqsoDlPp75xL"
  },
  {
   "label": "Architect · site and roof plan",
   "url": "https://drive.google.com/open?id=1Xq2Lsb4cXMSZ5faH06bbX7bQ3-EmXqi1"
  },
  {
   "label": "Architect · northwest and southwest elevations",
   "url": "https://drive.google.com/open?id=1fqUR7h18xked-bZHwtxiJ1585KHRZxtE"
  },
  {
   "label": "Architect · southeast and northeast elevations",
   "url": "https://drive.google.com/open?id=1Ha3q1WII30NnOgcGBSp9PlrEirLR9qze"
  },
  {
   "label": "Project · weathered copper at the southwest corner",
   "url": "https://drive.google.com/open?id=1HpY9bWEosq49b7k79xosG24muw6Wn0tv"
  },
  {
   "label": "Architect · drainage, structure and photos",
   "url": "https://www.architectmagazine.com/design/buildings/south-mountain-community-library_o/"
  },
  {
   "label": "AIA/ALA award · bent-plank rainscreen",
   "url": "https://www.archdaily.com/380125/2013-aia-ala-library-building-awards-announced"
  },
  {
   "label": "Metal Architecture · steel frame and naturally ventilated skin",
   "url": "https://www.metalarchitecture.com/articles/top-honors-an-architectural-oasis/"
  }
 ]
};
export default {...record,mountain:true,build(g,v){buildFromPlans(assembly(g,v),0)}};
