import {assembly} from '../assembly.js';
const story=34*5/67, bay=5/67, len=267*bay, dep=145*bay;
const front=[[.043,.15,.29],[.070,.166,.266,.357,.466,.574,.686,.812],[.094,.195,.292,.365,.502,.581,.693,.779,.915],
 [.043,.155,.30,.393,.466,.606,.722,.812,.90],[.097,.191,.253,.361,.498,.585,.722,.783,.921],[.069,.18,.253,.39,.474,.611,.668,.812,.895]];
const back=[[.045,.175,.34,.49,.69,.86],[.088,.22,.37,.57,.74,.90],[.050,.17,.32,.52,.70,.86],[.070,.20,.37,.57,.73,.91],[.045,.17,.33,.51,.69,.86],[.087,.21,.37,.56,.74,.905]];
function buildFromPlans({g,C,P,Q,U,E,R,wall,stair}){
 const x=q=>(q-127)*bay,z=q=>(254-q)*bay,r=R(0,len,0,dep),head=R(.55*len,.95*len,.39*dep,.88*dep);
 const y=story*7,holes=[[217,112,245,163],[276,139,304,168],[363,169,392,193]].map(([a,b,c,d])=>R(x(a),x(c),z(d),z(b)));
 const entry=R(len*.34,len*.87,-3.06,0);

  for(let j=0;j<=7;j++){
   P('Concrete slab',r,j*story,.15,C,j===0?[]:j<7?holes:[holes[1]]);
   if(j<6)stair(x(217),x(245),z(163),z(112),j*story,(j+1)*story,C,.77);
   if(j>0&&j<7)for(let a of holes)E('Trimmer',a,j*story-.15,C,.15,.3);
   if(j<6){
    let a=x(363),b=x(384),l=j*story,m=l+story/2,u=z(193),w=z(169),c=(u+w)/2;
    P('East landing',R(b,x(392),u,w),m,.13);
    for(let [s,t,h,H] of [[u,c,l,m],[c,w,l+story,m]])g.plate('East stair',[[a,h,s],[a,h,t],[b,H,t],[b,H,s]],[0,-.13,0],C);
   }
  }
  for(let i of [158,187,216,246,275,304,334,363])for(let j of [113,167,196,249])
   if(!(j===167&&[246,275].includes(i)))U([x(i),z(j)],0,y-.15,C,2.4*bay,6*bay);
  for(let a of [276,290,304])Q([x(a),z(168)],[x(a),z(139)],0,y,C,.13);
  Q([x(276),z(139)],[x(304),z(139)],0,y,C,.13);
  for(let a of [0,len])for(let [l,h] of [[0,62],[82,145]])Q([a,z(109+l)],[a,z(109+h)],0,y,C,.28);
  P('Entrance canopy',entry,story,.16);
  P('Entrance landing',R(len*.34-.15,len*.87+.15,-3.21,0),0,.17);
  for(let p of entry)U(p,0,story-.16,C,.19);
  wall(head,y,y+1.25);P('Lift room',head,y+1.4,.15);

}
export {front,back,story,len,dep};
const record={
 "title": "CRAC Building",
 "architect": "URBAN architectes + Lejuste Architecte",
 "system": "Prefabricated timber retrofit cassettes",
 "sources": [
  {
   "label": "Architect · typical floor plan",
   "url": "https://drive.google.com/open?id=150hDRnoQndpbJx-T4WVtlnq9wl2S273M"
  },
  {
   "label": "Architect · four elevations",
   "url": "https://drive.google.com/open?id=1Xhn8AOvq4FZUdt7_igzr809LF_l4i1Ca"
  },
  {
   "label": "Architect · cassette jamb and folded profile, sheet 06",
   "url": "https://drive.google.com/open?id=1pGtyzqI4ML9_Ud0l_fY3yswgX1_c3Qxi"
  },
  {
   "label": "MBS · factory-built cassettes and installation",
   "url": "https://machielsbuildingsolutions.be/fr/project/namur-renovation-immeuble-de-bureaux-crac/"
  },
  {
   "label": "Architect · transverse section",
   "url": "https://drive.google.com/open?id=1d5MtU4RZ12OosIzvmEexXB7TcLEA_jsW"
  },
  {
   "label": "Architect · installation sequence",
   "url": "https://drive.google.com/open?id=1_7asm_2qz3RSrINVEhhMsEXLGSsC43Yk"
  },
  {
   "label": "Infosteel · existing concrete structure and engineer EURECA",
   "url": "https://www.infosteel.eu/fr/projet-acier/208-magazines/4277-nieuwe-gevels-voor-het-crac-in-jambes"
  }
 ]
};
const notes={
 'Steel post plate':'The steel support aligns with the existing reinforced concrete post behind the former balcony.',
 'Diagonal steel tie':'The inclined link joins the outer end of the arm to a higher point on the post plate.',
 'Balcony edge steel arm':'The arm carries the sill seat back to the post or return wall.',
 'Gable wall plate':'The end wall receives this bracket directly. The street elevation uses concrete posts.',
 'Sill bearing shelf':'The timber sill bears on the horizontal shelf at the foot of the lug.',
 'Cassette fixing lug':'This vertical leg connects the bearing shelf and timber sill to the steel arm.',
 'Head restraint clip':'The clip represents a possible out-of-plane restraint at the head of the cassette.',
 'Head restraint arm':'The upper arm spans the gap from the head clip to the structural edge.',
 'Head restraint plate':'The plate connects the restraint to the upper floor or concrete end wall.',
 'Visor batten cleat':'This cleat fixes the site-installed yellow blade to the horizontal timber batten.',
 'Batten screw through sheathing':'The screw crosses the fibre-cement board and enters the timber stud.',
 'Timber cassette sill':'One timber member spans the full lift below its window openings and bears on steel shelves.',
 'Timber cassette head':'The head links the studs and window jambs across a single lift.'
};
export default {...record,compiled:true,retrofit:true,
 build(g){buildFromPlans(assembly(g,0))},
 explainMember({name}){
   if(notes[name])return {title:name,detail:'Schematic connection',use:notes[name]};
 },
 installedDepth:r=>r.localBox.hi[2]
};
