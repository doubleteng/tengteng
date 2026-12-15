import {assembly} from '../assembly.js';
import {spans} from '../drawing-solids.js';
const ft=.3048,bay=27*ft,length=10*bay,width=70*ft,roof=44*ft;
export const taubmanDatums={bay,roof,width,length,edge:.44,levels:[14*ft,28.5*ft,roof],
 panel:9*ft,course:3*ft,film:.00025,scrim:.4572,west:128*width/153};
const {levels:[lab,loft,Y],west, panel:m}=taubmanDatums;
const cx=4*bay,cz=17.25,neck=13.84;
function buildFromPlans({g,v,P,F,G,Q,U,H,J,B,E,div,pairs,A,I,R,V,C,M,S,D,face}){
 const l=length,w=width;
 const groundOuter=[[305,50],[580,50],[580,143],[417,143],[416,156],[393,156],[393,121],[344,121],[344,163],[305,163]];
 const groundMap=([u,v])=>[(u-177)*l/(580-177),(v-50)*w/(177-50)];
 // Align the bar to the steel module. The lower floor steps back at the stair.
 const base=groundOuter.map(groundMap).map(([x,z])=>[x>29&&x<35?29.15:x,Math.max(2.1,z)]),second=[[3*bay,.29],[l,.29],[l,west-.29],[6*bay,west-.29],[6*bay,neck],[3*bay,neck]];
 const third=[[0,.29],[l,.29],[l,west-.29],[4.5*bay,west-.29],[4.5*bay,neck],[3.5*bay,neck],[3.5*bay,w-.29],[0,w-.29]];
 const cut=div(0,2*Math.PI,32).slice(1).map(t=>[1.66*bay+3*Math.cos(t+.55)-1.5*Math.sin(t+.55),16.45+3*Math.sin(t+.55)]);
 const hall=R(6*bay+.15,l-.15,.59,9.5);
 if(!v){
  P('Recessed base',base,0,.23);
  for(const [r,y,holes,name] of [[second,lab,[],'Laboratory deck'],[third,loft,[cut,hall],'Bridge deck'],[third,Y,[cut],'Roof deck']]){
   P(name,r,y,.18,C,holes);
   const top=y-.18;
   for(const a of holes)E('Opening header',a,top-.21,S,.18,.42);
   // Use the floor beams themselves as chords. No second edge member.
   const girder=(x,X,z,n='Edge girder')=>H(n,[x,z],[X,z],top-.26,S,.30,.52);
   girder(y===lab?3*bay:0,l,.44);
   if(y!==lab)girder(0,3.5*bay,w-.44,'Bridge chord');
   girder((y===lab?6:4.5)*bay,l,west-.44);
   girder((y===lab?3:3.5)*bay,(y===lab?6:4.5)*bay,neck-.15,'Landing girder');
   for(const [a,b] of spans([r,...holes],1,9.65))H('Spine girder',a,b,top-.26,S,.30,.52);
   const stations=div(0,l,30).map((x,i)=>i===0?.15:i===30?l-.15:x);
   if(y!==lab)stations.push(3.5*bay-.15,4.5*bay+.15);
   for(const [i,x] of stations.entries())for(const [a,b] of spans([r,...holes],0,x)){
    const primary=i%3===0||i>30;
    H(primary?'Transverse girder':'Secondary steel',a,b,top-(primary?.24:.16),S,primary?.26:.15,primary?.48:.32);
   }
  }
  const foot=(x,z)=>P('Column footing',R(x-.46,x+.46,z-.46,z+.46),0,.52);
  for(const k of [0,3,4,5,6,7,8,9,10]){
   const x=k===10?l-.15:k===0?.15:k*bay;
   for(const z of [.44,9.65,k<=3?w-.44:k<=5?neck-.15:west-.44]){
    const inset=k>=3&&(z===.44||z===west-.44);
    if(inset){
     const seat=z===.44?2.42:west-2.42;
     foot(x,seat);
     U([x,seat],0,lab-.66,S,.28,.28,'Inset column');
     U([x,z],lab-.18,Y-.18,S,.28,.28,'Upper column');
    }else{
     foot(x,z);
     U([x,z],0,Y-.18,S,.28,.28,'Steel column');
    }
   }
  }
  for(const z of [w-.44,9.65]){
   const x=2*bay;
   P('Raker footing',R(x-.9,x+.9,z-.62,z+.62),0,.58);
   for(const sign of [-1,1]){
    const a=x+sign*.28;
    g.plate('Steel raker',R(a-.18,a+.18,z-.15,z+.15).map(p=>A(p,0)),[sign*(m-.28),loft-.70,0],S);
   }
  }
  for(const z of [.44,w-.44])for(let i=0;i<9;i++){
   const a=i===0?.15:i*m,b=(i+1)*m;
   B('Bridge diagonal',[a,z],[b,z],i%2?Y-.56:loft-.32,i%2?loft-.32:Y-.56,S,.19,.20);
  }
  for(const x of [cx-.55,cx+.55]){
   U([x,neck+.12],lab-.62,Y-.18,S,.10,.54,'Stair suspension plate');
  }
 }else{
  F(base,(a,b,j,len)=>face(a,b,0,lab,Math.ceil(len/1.6),.23,.78,M));
  for(const [a,b,y,h] of [[3*bay,cx-.8,lab,loft],[cx+.8,6*bay,lab,loft],[3.5*bay,cx-.8,loft,Y],[cx+.8,4.5*bay,loft,Y]])
   face([b,neck],[a,neck],y,h,Math.ceil((b-a)/m),.12,.78,M);
  face([l-m,.29],[l,.29],lab,loft,2,.12,.65,M);
  F(second,(a,b,j,len)=>{if(j!==0&&j!==2&&j!==4)face(a,b,lab,loft,Math.ceil(len/m),.86,.91,M)});
  F(third,(a,b,j,len)=>{if(j!==0&&j!==2&&j!==6&&j!==4)face(a,b,loft,Y,Math.ceil(len/m),.86,.91,M)});
  P('Roof membrane',third,Y+.075,.075,D,[cut]);
  E('Rooflight curb',cut,Y+.08,S,.11,.16);
  P('Stair rooflight',cut,Y+.15,.15,V);
 }
 shroud(g,v,S);
}
// Five closed laminate shells. The access cut straddles the inside seam.
function shroud(g,v,S){
 const tau=Math.PI*2,r=h=>1.24+1.86*Math.sin(Math.PI*(.16+.87*h));
 const point=(a,h,d=0)=>[cx+(r(h)+d)*Math.sin(a),.25+h*Y,cz-(r(h)+d)*Math.cos(a)];
 if(!v){
  for(const y of [lab,loft]){
   const h=(y-.25)/Y;
   for(let i=0;i<40;i++)g.beam('Landing ring',point(i*tau/40,h,-.055),point((i+1)*tau/40,h,-.055),.076,.082,S);
   for(const x of [cx-.55,cx+.55])g.box('Landing tie',[x,y,14.63],[.1,.12,1.3],S);
  }
  return;
 }
 for(let j=0;j<5;j++){
  const angle=(i,h)=>{
   const gap=Math.asin(.75/r(h))*Math.min(1,h*15,Math.max(0,(.89-h)*15));
   return (j+i)*tau/5+(j===0?(1-i)*gap:j===4?-i*gap:0);
  };
  for(const mode of [0,1,2]){
   const pts=[],faces=[],N=mode?1:10,L=24;
   for(let k=0;k<=L;k++)for(let i=0;i<=N;i++)for(let b=0;b<2;b++){
    const h=k/L,t=mode?(mode===1?0:1):i/N;
    pts.push(point(angle(t,h)+(mode?(mode===1?1:-1)*i*.006/r(h):0),h,mode?-.051*b:.00635*b));
    const p=pts.length-1,q=2*(N+1);
    if(k&&i)faces.push([p-q-2,p-q,p,p-2].map((x,n,a)=>b?x:a[3-n]));
    if(b&&k&&(i===0||i===N)){
     const f=[p-q-1,p-q,p,p-1];faces.push(i?f.reverse():f);
    }
    if(b&&i&&(k===0||k===L)){
     const f=[p-3,p-1,p,p-2];faces.push(k?f:f.reverse());
    }
   }
   g.mesh(mode?'Moulded joint flange':'Glass fibre shroud',pts,faces,'#c3c5c1');
  }
  for(let i=0;i<52;i++){
   const h=(i+.5)/52;if(!j&&h<.92)continue;
   const t=j*tau/5;
   g.tube('Flange bolt',point(t-.014/r(h),h,-.026),point(t+.014/r(h),h,-.026),.00476,S);
  }
 }
}
const record={
 "title": "A. Alfred Taubman Complex · Lawrence Technological University",
 "architect": "Morphosis and Albert Kahn Associates",
 "system": "Steel frame, insulated metal panels and offset ETFE screen",
 "sources": [
  {
   "label": "ID3 course drawings · frame, 27 ft bay, 9 ft panels, girt overlay",
   "url": "https://drive.google.com/drive/folders/1aXZOSDyJiaHzyprbi7x9OG6BLw9zH9ij"
  },
  {
   "label": "Morphosis · exploded building, east elevation and transverse section",
   "url": "https://www.archdaily.com/798177/taubman-complex-at-lawrence-tech-morphosis-architects"
  },
  {
   "label": "FlexFacades · ETFE screen and outer frame",
   "url": "https://www.flexfacades.com/projects/taubman-complex-lawrence-technological-university"
  },
  {
   "label": "Metl-Span CF · representative horizontal joint / concealed clip",
   "url": "https://metlspan.com/wp-content/uploads/2022/11/MetlSpan-CF-Horizontal-ApplicationTechBull_v2.pdf"
  },
  {
   "label": "Morphosis · dimensioned west elevation",
   "url": "https://drive.google.com/file/d/1-peNNUWjm1BNXXNB7SUuV6H0TThbD4uD/view"
  },
  {
   "label": "Morphosis · dimensioned east elevation",
   "url": "https://drive.google.com/file/d/1AZj8CnJqPN5lDo79N9TUJ3necyPNANUa/view"
  },
  {
   "label": "Morphosis · section through the orb",
   "url": "https://drive.google.com/file/d/117HxofTxuw1rh9HThuxVXnluQ8bo_mTM/view"
  },
  {
   "label": "CONSTRUCT / CompositesWorld · five moulded glass-fibre panels, laminate, opening and flanges",
   "url": "https://static1.squarespace.com/static/6148b5e340eea973016fea86/t/6171dc523a072d6b03d9587b/1634851924253/CW%2BJUL%2B16%2BFOD-CONSTRUCT-LTU%2BTaubman%2BStairwell%2BShroud%2BLayout.pdf#page=2"
  },
  {
   "label": "Morphosis · plan 2.1",
   "url": "https://drive.google.com/file/d/1X8DP6hM_1ytJbBuHu7byIM-_yruWI8r1/view"
  },
  {
   "label": "Morphosis · plan 2.2",
   "url": "https://drive.google.com/file/d/1yxwYZ-etH4rK5x28fS7kwf8NEoSANJFV/view"
  },
  {
   "label": "Morphosis · plan 2.3",
   "url": "https://drive.google.com/file/d/1HnWa7XGgvrPuHkbsmDF23yVf0iSVT98Y/view"
  },
  {
   "label": "Morphosis · longitudinal section",
   "url": "https://drive.google.com/file/d/1Yzu9nd3eXOeJ2RdFUbzCfHha5h-sypWP/view"
  }
 ]
};
export default {...record,taubman:true,build(g,v){buildFromPlans(assembly(g,v))}};
