const detail='https://drive.google.com/open?id=1pGtyzqI4ML9_Ud0l_fY3yswgX1_c3Qxi';
const plan='https://drive.google.com/open?id=150hDRnoQndpbJx-T4WVtlnq9wl2S273M';
const installation='https://drive.google.com/open?id=1cqVDGm4PMve7rNEChgw4iRpxfRUwwd_c';
const elevation='https://drive.google.com/open?id=1Xhn8AOvq4FZUdt7_igzr809LF_l4i1Ca';
const lift='https://machielsbuildingsolutions.be/fr/project/namur-renovation-immeuble-de-bureaux-crac/';
const scale=5/67,L=267*scale+1.2,H=34*scale;
const first=.094*L-.6,originX=first-.76;
const localX=[.094,.195,.292,.365,.502,.581].map(u=>u*L-.6-originX);
const seam=(localX[2]+.57+localX[3])/2;
const width=(localX[5]+.57+.693*L-.6-originX)/2;
const rib=[[-0.03,0.0],[0.0,0.0],[0.0167,0.05],[0.02569,0.05],[0.03982,0.0],[0.09376,0.0],[0.10917,0.05],[0.13872,0.05],[0.15798,0.0],[0.19266,0.0],[0.23376,0.05],[0.24147,0.05],[0.25945,0.0],[0.3211,0.0],[0.33651,0.05],[0.34679,0.05],[0.36862,0.0],[0.40587,0.0],[0.42514,0.05],[0.45853,0.05],[0.4778,0.0],[0.52275,0.0],[0.53945,0.05],[0.54844,0.05],[0.56899,0.0],[0.6011,0.0],[0.64477,0.05],[0.65248,0.05],[0.67174,0.0],[0.7,0.0]];
const metal='#b0b7b6',wood='#ae8259',insulation='#cdba77',concrete='#a7a79c';
function rect(z,layer,unit,name,a,b,low,high,d0,d1,color,basis,size,source=detail){
 if(b<=a||high<=low||d1<=d0)return;
 z.part(layer,unit,name,{basis,size,source},g=>g.box(name,[(a+b)/2,(low+high)/2,(d0+d1)/2],[b-a,high-low,d1-d0],color));
}
function sheet(z,start,min,max,unit){
 let points=[];
 // The side lap follows the last corrugation of the underlying sheet.
 const last=rib.at(-3),flat=rib.at(-2),edge=.670;
 const atEdge=last[1]+(flat[1]-last[1])*(edge-last[0])/(flat[0]-last[0]);
 const pathPoints=[[-.030,atEdge],[flat[0]-.700,flat[1]],...rib.slice(1)];
 for(let i=0;i<pathPoints.length;i++){
  const [x,d]=pathPoints[i];
  if(start+x<min)continue;
  if(start+x<=max){points.push([start+x,-.05+d+(x<=0?.00085:0)]);continue}
  if(!i)break;
  const [last,prev]=pathPoints[i-1], t=(max-start-last)/(x-last);
  if(t>0)points.push([max,-.05+prev+t*(d-prev)]);break;
 }
 if(points.length<2)return;
 const t=.0008,path=[...points,...points.slice().reverse().map(([x,d])=>[x,d-t])];
 const name='Roll-formed Aluzinc sheet · overlapping side hem';
 z.part('panel',unit,name,{basis:'drawing',size:'730 mm sheet width, 700 mm effective cover and 50 mm profile depth. Sheet gauge shown at an estimated 0.8 mm.',source:detail},g=>g.plate(name,path.map(([x,d])=>[x,.012,d]),[0,H-.032,0],metal));
}
export default {
 label:'Street elevation · occupied-office retrofit cassette',
 origin:[originX,3*H,-.70],along:[1,0],outward:[0,-1],extent:[0,width,0,H],skin:[-.345,.34],focus:[localX[1]-.32,H*.48],detail:[1.70,1.14],source:detail,
 note:'Six street windows register to the third occupied course. Two adjacent transport cassettes illustrate Machiels’ documented average of three windows per lift. Their shipping seam is placed provisionally halfway between openings; the elevation does not mark its exact position. The sampled openings follow the elevation and the jamb construction follows sheet 06. Fastener gauges and bracket profiles are undimensioned.',
 captions:{
  "3": "Two 730 mm wide Aluzinc sheets overlap by 30 mm, leaving 700 mm of useful cover. The sheets belong to a larger timber cassette that travels with its windows.",
  "4": "The folded metal bears on crossed 38 × 63 mm timber battens. A 14 mm fibre-cement board covers 200 mm of mineral wool between timber studs, with polyethylene on the room side.",
  "5": "The cladding bears on the battens and the timber cassette. The metal fixing lug at the cassette sill reaches the reinforcement at the existing concrete balcony post; the anchor and weld dimensions remain unresolved."
},
 build(z){
  const base=-.05-.0008;
  rect(z,'primary','frame','Existing balcony slab edge',0,width,-.075,.075,-1.48,-.70,concrete,'drawing','Slab thickness proportional to the transverse section. The front edge is at the building slab datum.',plan);
  for(const px of [158,187,216,246,275,304,334,363]){
    const u=(px-127)*scale-originX;if(u<-.11||u>width+.11)continue;
    const d=-.70-4*scale;
    rect(z,'primary','frame','Existing concrete perimeter post',u-1.2*scale,u+1.2*scale,0,H,d-3*scale,d+3*scale,concrete,'drawing','Typical-plan post footprint under the balcony. Dimensions scaled from the plan.',plan);
    const unit='Frame • receiving structure';
    rect(z,'support',unit,'Steel reinforcement at existing concrete post',u-.038,u+.038,.004,.045,d+3*scale,-.34,'#69777a','estimated','Depth follows the surveyed offset. Plate section and anchor pattern are unavailable.',detail);
    rect(z,'fixing',unit,'Cassette fixing lug at steel reinforcement',u-.073,u+.073,.004,.048,-.345,-.3,'#738285','estimated','Sheet 06 identifies the fixing lug. Its envelope is indicative.',detail);
  }
  const intervals=[];
  for(const [c,ends] of [[0,[0,seam]],[1,[seam,width]]]){
    let start=ends[0];
    for(const u of localX.slice(c*3,c*3+3)){intervals.push([start,u,c]);start=u+.57;}
    intervals.push([start,ends[1],c]);
  }
  for(const [j,[a,b,c]] of intervals.entries()){
   const prefix=c?'Cassette B':'Cassette A',cassette=prefix+' • opaque field '+(j+1);
   let sheetNo=0;
   for(let u=a;u<b-.005;u+=.70)sheet(z,u,a,b,prefix+' • folded sheet '+(j+1)+'.'+(++sheetNo));
   for(const h of [.06,H*.50,H-.08])rect(z,'support',cassette,'Horizontal counter-batten',a,b,h-.0315,h+.0315,base-.038,base,wood,'drawing','38 × 63 mm timber. Intermediate batten stations are illustrative.');
   let positions=[a+.0315,b-.0315];
   if(b-a>1.05)positions.splice(1,0,(a+b)/2);
   for(const u of positions)rect(z,'support',cassette,'Vertical timber batten',u-.0315,u+.0315,0,H-.02,base-.076,base-.038,wood,'drawing','38 × 63 mm timber.');
   rect(z,'backing',cassette,'Fibre-cement sheathing',a,b,0,H-.02,base-.09,base-.076,'#9cA29b','drawing','14 mm board; 1 mm fitting clearance in the component key.');
   for(const [k,u] of positions.entries()){
    rect(z,'support',cassette,'Timber stud inside the factory cassette',u-.022,u+.022,.044,H-.066,base-.290,base-.09,wood,'drawing','200 mm frame depth. Stud face shown at an estimated 44 mm.');
    if(k<positions.length-1)rect(z,'backing',cassette,'Mineral wool between studs',u+.022,positions[k+1]-.022,.045,H-.065,base-.290,base-.09,insulation,'drawing','200 mm mineral wool, conductivity 0.035 W/(m·K).');
   }
   for(const y of [.022,H-.042])rect(z,'support',cassette,'Timber cassette head or sill',a,b,y-.022,y+.022,base-.290,base-.09,wood,'estimated','200 mm frame depth. Head and sill framing thickness proportional to assembly axon.',installation);
   rect(z,'backing',cassette,'Polyethylene vapour-control layer',a,b,0,H-.02,base-.2902,base-.290,'#c1ab76','drawing','Polyethylene specified; model membrane gauge 0.2 mm is illustrative.');
  }
  for(const [j,a] of localX.entries()){
   const b=a+.57,win=(j<3?'Cassette A':'Cassette B')+' • window '+(j+1),sill=H*.24,top=H-.02;
   rect(z,'finish',win,'Dark exterior spandrel below glazing',a,b,.01,sill,-.15,-.10,'#50595b','drawing','Spandrel height follows the selected course of the street elevation.',elevation);
   for(const u of [a,b-.026])rect(z,'support',win,'Aluminium jamb',u,u+.026,sill,top,-.17,-.082,'#606c6d','estimated','Jamb at timber-frame opening; profile width and depth indicative.');
   for(const y of [sill,top-.026])rect(z,'support',win,'Aluminium window head or sill',a+.026,b-.026,y,y+.026,-.17,-.082,'#606c6d','estimated','Profile dimensions illustrative.');
   for(const [k,d] of [-.154,-.13,-.106].entries())rect(z,'panel',win,'Insulating glass lite '+(k+1),a+.026,b-.026,sill+.026,top-.026,d,d+.004,'#9fbfc4','estimated','Triple glazing documented. Shown with 4 mm lites and enlarged visibility of individual glass edges.',lift);
   for(const d of [-.150,-.126]){
    const desc='Triple glazing documented. Sealed spacer shape and 10 mm sightline are indicative.';
    for(const x of [a+.026,b-.036])rect(z,'joint',win,'IGU edge spacer',x,x+.010,sill+.026,top-.026,d,d+.020,'#6b7778','estimated',desc,lift);
    for(const yy of [sill+.026,top-.036])rect(z,'joint',win,'IGU edge spacer',a+.036,b-.036,yy,yy+.010,d,d+.020,'#6b7778','estimated',desc,lift);
   }
   for(const u of [a-.019,b])rect(z,'finish',win,'Multiplex return at recessed window',u,u+.019,0,top,-.89,-.14,'#c9a27c','drawing','19 mm multiplex. Measured jamb detail shows deep liner into the service space.');
   rect(z,'finish',win,'Yellow aluminium sun visor attached after lifting',a-.009,a+.009,.012,top,-.054,.313,'#eab421','estimated','Yellow blade fixed to battens. Colour and location documented, sheet thickness and projection proportional.',installation);
  }
 }
};
