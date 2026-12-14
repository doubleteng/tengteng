import {assembly} from '../assembly.js';
const copper=['#a6654a','#aa6d50','#915a49','#ae7758','#975c40'], steel='#515955', roof='#adb0a5',glass='#88acaf';
const unit=6.096/46, H=5.29;
const coords=(x,z)=>[(x-222)*unit,(z-96)*unit];
const ground=[[334,96],[554,96],[554,170],[628,170],[628,244],[554,244],[554,317],[591,317],[591,527],[480,527],[480,465],[443,465],[443,427],[370,427],[370,465],[295,465],[295,427],[258,427],[258,390],[222,390],[222,317],[258,317],[258,244],[222,244],[222,170],[258,170],[258,132],[334,132]];
const upper=[[222,96],[591,96],[591,170],[628,170],[628,244],[591,244],[591,465],[443,465],[443,427],[370,427],[370,465],[205,465],[205,428],[222,428]];
const singleStorey=[[480,465],[591,465],[591,527],[480,527]];
const wells=[[296,170,332,206],[480,193,516,229],[296,332,332,369],[458,354,496,391]];
const stairs=[[222,244,259,317],[259,244,278,296],[307,299,333,317],[480,244,501,297],[481,298,554,317],[554,244,591,317],[370,355,390,395],[392,408,442,427]];
const lanterns=[[296,170,369,244,5.25],[443,170,516,244,2.62],[296,318,369,391,2.62],[443,318,516,391,5.25],[517,390,591,465,2.62],[369,244,443,318,2.62]];
const roofOpenings=[...lanterns.slice(0,5),[554,244,591,317],[222,244,259,317]];
function buildFromPlans({v,g,C,S,M,V,R,A,I,d,F,div,pairs,P,B,H:beam,J,E,U,Q,wall,G,face,line,ribs}){
 const p=q=>coords(...q),to=r=>r.map(p),ring=([a,b,c,d])=>to(R(a,c,b,d)),roof=to(upper);
 const marks=[[296,170],[296,244],[296,317],[296,390],[517,170],[517,390],[443,96],[370,96],[296,96],[222,96],[222,390],[370,465],[517,465],[222,465],[222,170],[222,244],[259,244],[370,244],[443,244],[517,244],[554,244],[222,317],[259,317],[370,317],[443,317],[517,317],[554,317],[517,96],[591,170],[591,244],[591,317],[370,390],[443,390],[591,390],[591,465],[370,170],[443,170]];
 if(!v){
  P('Ground slab',to(ground),0,.19);
  // The porch columns outside the recessed window line bear at grade.
  for(const q of marks){
   const [x,z]=p(q);
   P('Steel column footing',R(x-.47,x+.47,z-.47,z+.47),0,.19,C);
  }
  P('Hall roof',to(singleStorey),H,.24);
  for(let q of marks)U(p(q),0,2*H-.19,S,.24,.24,'Steel column');
  for(const z of [244,317])beam('Entrance header',p([554,z]),p([591,z]),H-.25,S,.19,.38);
  // At the entrance the frame turns in behind the copper. The lower
  // cross member supports the shade blades, with the receiver above them.
  const inside=591-.315/unit;
  for(const [name,y] of [['Upper screen header',2*H-.35],['Canopy cross member',H-.282]]){
   beam(name,p([inside,244]),p([inside,317]),y,S,.25,.32);
   for(const z of [244,317])beam('Header end return',p([inside,z]),p([591,z]),y,S,.19,.32);
  }
  for(const x of [480,591]){
   U(p([x,527]),0,H-.24,S,.22,.22,'Hall post');
   beam('Hall beam',p([x,465]),p([x,527]),H-.45,S,.21,.42);
  }
  beam('Hall end beam',p([480,527]),p([591,527]),H-.45,S,.21,.42);
  for(let [y,t,op] of [[H,.27,[...wells,...stairs]],[2*H,.19,roofOpenings]]){
   const holes=op.map(ring),Y=y-t-.14;
   P('Steel deck',roof,y,t,C,holes);E('Edge beam',roof,Y,S,.18,.28);
   const xs=[222,296,370,443,517,591].map(u=>coords(u,0)[0]),zs=[96,170,244,317,390,465].map(u=>coords(0,u)[1]);
   ribs(roof,0,xs,Y,S,.18,.28,'Long beam',holes);
   ribs(roof,1,zs,Y,S,.18,.28,'Cross beam',holes);
   for(let hole of holes)E('Trimmer',hole,Y,S,.18,.28);
  }
 }else{
  for(const [r,y] of [[ground,0],[upper,H]])F(r,(a,b,k)=>{
   const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,l=p(a),u=p(b),len=d(l,u);
   if((!y&&x===554&&z===280.5)||(y&&x===591&&z>244&&z<317))return;
   const glass=(x<279||x>535)&&z>=244&&z<=318||!y&&z>490;
   if(glass)G(l,u,y,y+H,len/1.28,V,S,'Recessed glass',[y+3.15]);
   else{
    const arr=[.42,.71,.29,.94,.58,.37,1.01,.39,.55,.84];
    let cursor=0,j=0;
    while(cursor<len-.0001){
     const end=Math.min(len,cursor+arr[(k+j)%10]);
     const slit=(k+j)%7===1;
     const left=I(l,u,cursor/len),right=I(l,u,end/len);
     if(slit)G(left,right,y,y+H,1,V,S,'Glass strip',[],.09,.034,.14);
     else{
      const seam=y+H*[.43,.69,.57,.86,.32][(k+j)%5];
      for(const [lo,hi] of [[y,seam-.006],[seam+.006,y+H]]){
       Q(left,right,lo,hi,copper[(k+j+(lo>y?1:0))%5],.003,'Copper facing',.18);
       for(const f of [0,1])Q(I(left,right,f?.945:0),I(left,right,f?1:.055),lo,hi,copper[(k+j)%5],.105,'Folded copper return',.075);
      }
      Q(left,right,y,y+H,M,.075,'Insulated wall',0);
     }
     cursor=end;j++;
    }
   }
  });
  P('Roof membrane',roof,2*H+.085,.085,M,roofOpenings.map(ring));
  P('Lower roof finish',to(singleStorey),H+.085,.085,M);
  for(const q of wells)line(ring(q),0,H-.27,1.22,.3,.27,M);
 }
 for(const q of lanterns){
  const r=ring(q),y=2*H+q[4];
  if(!v){
   for(let u of r)U(u,2*H-.19,y-.15,S,.13,.13,'Monitor post');
   E('Monitor head',r,y-.23,S,.14,.16);P('Monitor deck',r,y,.15);
  }else{
   if(q[0]===369)wall(r,2*H,y,M,.13,'Mechanical room');
   else F(r,(a,b)=>G(a,b,2*H,y,8,V,S,'Daylight monitor'));
   P('Monitor roof',r,y+.08,.08,M);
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
export default {...record,build(g,v){buildFromPlans(assembly(g,v),0)}};
