import {records} from '../cases/spiez.js';
const dr='https://www.bauzeit.com/upload/projects/356/BIbliothek_Spiez_Copyright_Holzbulletin_Lignum_2015.pdf#page=5';
const elev='https://bauzeit.com/de/projekte/bibliothek-ludothek-verwaltung-13';
const legno='https://bauzeit.com/upload/projects/356/BIbliothek_Spiez_Copyright_Legno_Architettura_2016.pdf#page=5';
const section='https://bauzeit.com/upload/projects/356/BIbliothek_Spiez_Copyright_Detail_2016.pdf#page=4';
const tip=[(550-222)/7.5,(111-194)/7.5],len=Math.hypot(...tip);
const along=tip.map(x=>-x/len),outward=[along[1],-along[0]].map(x=>-x);
const t0=.20,t1=.365,wide=(t1-t0)*len,level=48*10/116;
const origin=[tip[0]+t0*len*along[0],0,tip[1]+t0*len*along[1]];
export default {label:'North screen · opaque timber wall at the floor edge',origin,along,outward,extent:[0,wide,0,level],skin:[-.53,.1],focus:[wide*.55,level-.68],detail:[1.35,1.15],source:dr,note:'The course north elevation locates each screen member across an opaque stretch. Lignum’s wall and hollow-floor schedules supply the material thicknesses. Board, stud and connector pitches are proportional where the project detail gives no spacing.',
 captions:{
  "3": "Gaps between the 100 mm spruce screen timbers let air pass. The 20 mm boards and wind paper continue behind those gaps.",
  "4": "Remove the screen and the two crossed batten layers to reach the wind paper. Insulation fills the 280 mm stud depth, while taped OSB and a three-ply lining close the room side.",
  "5": "The screen bears on 60 × 60 × 20 mm polymer spacers. Follow the crossed battens back to the stud wall and the 320 mm floor-box rib. The drawings leave the screw pattern open."
},
 build(z){
  const spec=(basis,size,source=dr)=>({basis,size,source});
  const b=(layer,id,n,sp,u,v,d,w,h,t,c)=>z.part(layer,id,n,sp,g=>g.box(n,[u,v,d],[w,h,t],c));
  const studOuter=-.020-.020-.030-.030-.0004-.015;
  const studInner=studOuter-.280;
  const top=level-.532;
  const step=.625,bays=Math.ceil(wide/step);
  for(let i=0;i<=bays;i++){
   const x=Math.min(wide,i*step);
   b('primary','Stud '+(i+1),'280 mm bearing timber stud',spec('drawing','60 × 280 mm C24 studs at 625 mm centres. End bay trimmed.',legno),x,top/2,(studOuter+studInner)/2,.06,top,.28,'#ab825b');
  }
  for(let i=0;i<bays;i++){
   const pitch=Math.min(step,wide-i*step),x=i*step+.5*pitch,id='Wall bay '+(i+1);
   b('panel',id,'Insulation between bearing studs',spec('drawing','280 mm between timber studs.'),x,top/2,(studOuter+studInner)/2,pitch-.06,top,.28,'#dbbf84');
   b('backing',id,'Airtight taped OSB',spec('drawing','15 mm OSB.'),x,top/2,studInner-.0075,pitch,top,.015,'#a78a69');
   b('finish',id,'Interior three-ply lining',spec('drawing','19 mm three-ply wall lining.'),x,top/2,studInner-.015-.0095,pitch-.001,top,.019,'#d6bd96');
   b('backing',id,'Vapour-open fibreboard',spec('drawing','15 mm fibreboard.'),x,level/2,studOuter+.0075,pitch,level,.015,'#b1a27c');
   b('backing',id,'Wind paper continuous at cladding joints',spec('estimated','Wind paper identified in section; graphical gauge 0.4 mm.'),x,level/2,studOuter+.0152,pitch,level,.0004,'#5b7778');
   b('support',id,'Vertical ventilation batten',spec('estimated','30 mm documented depth, 45 mm indicative face.'),i*step+.0225,level/2,-.085,.045,level,.03,'#b4926a');
  }
  const rows=6;
  for(let k=0;k<=rows;k++){
   const y=.07+(level-.14)*k/rows;
   b('support','Cross-batten '+k,'Horizontal counter-batten behind boards',spec('estimated','30 mm depth. Row spacing indicative.'),wide/2,y,-.055,wide,.05,.03,'#bf9d77');
  }
  const boards=Math.ceil(wide/.145),w=wide/boards;
  for(let k=0;k<boards;k++)b('panel','Board '+(k+1),'Presilvered vertical spruce board',spec('estimated','20 mm documented depth. Individual board width approximately 145 mm.'),(k+.5)*w,level/2,-.030,w-.002,level,.02,'#a38969');
  const slats=records[0].levels[0].slats.filter(t=>t>t0&&t<t1);
  for(const [i,t] of slats.entries()){
   const x=(t-t0)*len,id='Screen timber '+(i+1);
   b('finish',id,'Individually replaceable outer spruce timber',spec('drawing','100 × 100 mm, centerline traced from north elevation.',elev),x,level/2,.050,.1,level-.05,.1,'#806b55');
   for(const k of [0,3,6]){
    const y=.07+(level-.14)*k/rows;
    b('fixing',id,'Polymer stand-off block behind screen timber',spec('estimated','60 × 60 × 20 mm per Lignum; number and vertical spacing indicative.'),x,y,-.01,.06,.06,.02,'#485b59');
   }
  }
  const depth=.81;
  b('primary','Floor edge','Floor-box lower three-ply skin',spec('drawing','40 mm bottom skin. Floor cut cropped to 810 mm.'),wide/2,top+.020,studOuter-depth/2,wide,.04,depth,'#b78f61');
  b('primary','Floor edge','Floor-box upper three-ply skin',spec('drawing','27 mm top skin.'),wide/2,top+.36+.0135,studOuter-depth/2,wide,.027,depth,'#d2ad7f');
  b('secondary','Floor edge','Timber edge rib above bearing wall',spec('estimated','320 mm rib depth. Face width 80 mm indicative.'),wide/2,top+.20,studOuter-.040,wide,.32,.08,'#ad845d');
  for(let i=0;i*.5+.10<wide;i++)b('secondary','Floor rib '+i,'Transverse hollow floor-box rib',spec('drawing','C24 100 × 320 mm ribs at 500 mm centres.',legno),.05+i*.5,top+.2,studOuter-(depth+.08)/2,.10,.32,depth-.08,'#b28b65');
 }
};
