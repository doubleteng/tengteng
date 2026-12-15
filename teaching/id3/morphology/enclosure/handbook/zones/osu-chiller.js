const pci='https://pci.org/PCI/Project_Resources/Project_Profile/Project_Profile_Details.aspx?ID=23289';
const axon='https://drive.google.com/file/d/1EtMYQnyxk28lfRfhBUg_ktYobxnh8HiX/view';
const glassDrawing='https://drive.google.com/file/d/1gPLLuYXRuzYZpewPxM5xK5jTf42iUbDz/view';
const sectionType='https://www.pci.org/PCI_Docs/Design_Resources/Building_Engineering_Resources/Connection%20Types.pdf#page=4';
const glassMaker='https://www.goldrayglass.com/portfolio/educational/ohio-state-university-chiller-plant/';
const pitch=60.1/21,H=9.144,t=.3048,steel='#727e83';
const spec=(basis,size,source)=>({basis,size,source});
const cast=spec('drawing','Typical 1 ft thick, 30 ft tall. PCI gives nominal 9 ft width. Zone pitch follows the west elevation.',axon);
const lug=spec('estimated','Conceptual support where PCI confirms a shop-attached frame connection. Seat plate, embed and dimensions illustrative.',sectionType);
function box(g,n,x,u,y,v,d,f,col){g.box(n,[(x+u)/2,(y+v)/2,(d+f)/2],[u-x,v-y,f-d],col);}
const width=26.1,length=60.1;
const elevations={west:[[0,length],[0,0],21],east:[[width,0],[width,length],21],south:[[width,length],[0,length],9],north:[[0,0],[width,0],9]};
const finArrays={
 west:{ox:18,oy:132,slope:-.42,w:118,h:103,p:[[124,100,42],[57,119,25],[68,123,33],[90,131,25],[130,131,25],[74,146,33],[28,148,25],[101,157,17],[88,164,48],[130,165,25],[45,166,25],[62,167,25],[113,172,16],[56,186,25],[23,200,25],[40,210,17]]},
 east:{ox:711,oy:345,slope:.42,w:119,h:102,p:[[777,366,17],[788,370,25],[799,382,25],[721,389,25],[828,388,24],[760,390,17],[816,401,41],[782,406,17],[788,412,25],[802,414,13],[734,416,20],[743,431,24],[782,440,25],[732,444,25],[737,458,17]]},
 south:{ox:39,oy:349,slope:-.42,w:54,h:105,p:[[44,355,16],[80,359,25],[50,365,25],[62,378,25],[71,389,20],[44,397,25],[80,401,34],[62,420,17],[50,424,25]]},
 north:{ox:567,oy:153,slope:.42,w:55,h:103,p:[[622,167,25],[580,169,25],[593,190,44],[605,200,20],[622,201,33],[586,213,16],[616,224,16]]}
};
// Elevation registers, one character per panel from grade upwards.
// W is a wide light, h/l a high/low light, s a slit and a an air opening.
const openings={
 west:['ss..ssWsW....ssWW...s','s..hss.WWWl...s.....l','.shsshlLLLLs....s.h..','.sahaashaasaasaassaA.'],
 east:['s...hssssW.W.hWWss..s','.l.hss.s....s...sl..s','...s...........sh...h','.aAAsahsaasaAassAaas.'],
 south:['..WWss...','.hWhsssL.','s.l.ssH..','aa...ssA.'],
 north:['..sssssss','..WsHh..s','.hs.hh.l.','...ssaa..']
};
function precast(z,id,w,h,opening,base,start,end){
 const left=.012-start,right=w-.012+end;
 z.part('panel',id,'Polished architectural precast',cast,g=>{
  box(g,'Concrete body with cast pockets',left,right,.009,h-.009,-t,0,'#898782');
  if(!opening||opening==='.')return;
  const air=base===3,span=({s:.33,W:.76,h:.57,H:.66,l:.56,L:.76,a:.68,A:.54})[opening]*w;
  const low=({h:.53,H:.27,A:.32})[opening]||.064,high=({l:.49,L:.51,a:.78})[opening]||.93;
  const a=w/2-span/2,b=w/2+span/2,u=low*h,v=high*h;
  // The same opening solid cuts the concrete at every level of detail.
  g.plate('Aperture tool',[[a,u,-.34],[b,u,-.34],[b-(air?.12:0),v,-.34],[a+(air?.27:0),v,-.34]],[0,0,.4],steel);
  if(!air){
   for(const c of [a,b-.055])box(g,'Window jamb',c,c+.055,u,v,-.27,-.15,steel);
   for(const y of [u,v-.055])box(g,'Window rail',a+.055,b-.055,y,y+.055,-.27,-.15,steel);
   box(g,'Recessed glazing',a+.055,b-.055,u+.055,v-.055,-.222,-.198,'#94aeb4');
  }
 });
 for(const [j,x] of [.22,w-.22].entries()){
  const uid=id+' / bearing '+(j+1);
  z.part('support',uid,'Steel hanger at the upper frame',lug,g=>{
   box(g,'Cast-in plate at rear face',x-.09,x+.09,h-.41,h-.13,-.33,-.24,steel);
   box(g,'Panel hanger',x-.075,x+.075,h-.27,h-.23,-.422,-.33,steel);
   box(g,'Bearing seat welded to receiver',x-.09,x+.09,h-.3,h-.27,-.45,-.342,steel);
  });
  z.part('fixing',uid,'Lower lateral tie to frame',lug,g=>{
   box(g,'Insert at rear face',x-.074,x+.074,.08,.24,-.33,-.24,steel);
   box(g,'Bent restraint plate',x-.06,x+.06,.14,.16,-.43,-.33,steel);
   box(g,'Return at primary frame',x-.06,x+.06,base?-.145:.08,.16,-.45,-.43,steel);
  });
 }
}
function fin(z,j,id){
 const x=0,y=j*1.524+.009;
 const laminate=spec('product','Most fins 3 × 5 ft. Overall laminate gauge and constituent thickness are modeled estimates.',glassMaker);
 const clamp=spec('estimated','Three stainless steel clamp locations per fin, traced from the axonometric. Clamp and pin diameters proportional.',glassDrawing);
 z.part('panel',id,'Laminated low-iron glass assembly',laminate,g=>{
  box(g,'First glass lite',x-.0095,x-.00065,y,y+1.506,-.064,.85,'#a1baba');
  box(g,'Second glass lite',x+.00065,x+.0095,y,y+1.506,-.064,.85,'#a6b8a6');
 });
 z.part('finish',id,'Dichroic interlayer between glass lites',laminate,g=>box(g,'Optical film',x-.00065,x+.00065,y,y+1.506,-.064,.85,'#b4a2bf'));
 for(const rel of [.10,.5,.90]){
  const yy=(j+rel)*1.524;
  z.part('joint',id,'Pair of stainless steel clamp cheeks',clamp,g=>{
   for(const s of [-1,1]){const c=x+s*.017;
    box(g,'Clamp cheek through panel notch',c-.0075,c+.0075,yy-.049,yy+.049,-.119,.307,steel);
    box(g,'Backing leg embedded at precast edge',c-.0075+(s<0?-.045:0),c+.0075+(s>0?.045:0),yy-.056,yy+.056,-.169,-.119,steel);
   }
  });
  z.part('fixing',id,'Clamp pin through glass',clamp,g=>g.tube('Stainless pin',[x-.033,yy,.230],[x+.033,yy,.230],.016,steel));
 }
}
const origin=[-.55,18.288,length-12*pitch];
export default {singleSource:true,origin,along:[0,-1],outward:[-1,0],extent:[0,2*pitch,0,H],skin:[-.45,.88],focus:[pitch,4.572],detail:[2.85,3.14],source:pci,
 label:'West chiller hall · precast and projecting glass',
 note:'The steel frame supports the precast. The joint detail shows three clamp positions per fin. Hanger layout, sections and opening profiles are schematic.',
 captions:{3:'Stainless clamps sit in recesses cast into the edges of adjoining panels.',4:'Two glass lites enclose a dichroic film. The thickness of each layer is estimated.',5:'Follow the clamps into the precast, then find the hangers and lower ties on the steel frame. The steel connections are illustrative.'},
 build(z){
  for(const [side,[a,b,n]] of Object.entries(elevations)){
   const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),w=len/n,ar=finArrays[side];
   for(let k=0;k<4;k++){
    const h=k===3?10.668:H,featured=side==='west'&&k===2;
    function at(i){
     const locate=([u,y,d])=>{
      const x=a[0]+((i*w+u)*dx+(.55+d)*dz)/len;
      const Z=a[1]+((i*w+u)*dz-(.55+d)*dx)/len;
      return [origin[2]-Z,k*H+y-origin[1],origin[0]-x];
     };
     return {part(layer,id,name,spec,draw){
      z.part(layer,id,name,spec,receiver=>{
       const g=Object.create(receiver);
       g.mesh=(name,v,f,c)=>receiver.mesh(name,v.map(locate),f,c);
       draw(g);
      });
     }};
    }
    const prefix='side/'+side+'/'+k+'/';
    for(let i=0;i<n;i++){
     const id=featured&&(i===12||i===13)?'West / middle course / panel '+(i+1):prefix+'panel '+(i+1);
     precast(at(i),id,w,h,openings[side][k][i],k,
      i===0?(dx?.235:.55):0,i===n-1?(dx?.235:.55):0);
    }
    // Register the four exploded fin fields to vertical panel joints.
    const fins=new Set();
    for(const [x,y,size] of ar.p){
     const i=Math.max(1,Math.min(n-1,Math.round((x-ar.ox)*n/ar.w)));
     const high=38.1*(1-(y-ar.oy-(x-ar.ox)*ar.slope)/ar.h);
     for(let j=0;j<Math.round(h/1.524);j++){
      const mid=k*H+(j+.5)*1.524;
      if(mid<=high&&mid>high-size*38.1/ar.h)fins.add(i*10+j);
     }
    }
    if(featured)for(let j=0;j<6;j++)fins.add(130+j);
    for(const index of fins){
     const i=Math.floor(index/10),j=index%10;
     fin(at(i),j,featured&&i===13?'West joint / optical fin '+(j+1):prefix+'joint '+i+' / optical fin '+(j+1));
    }
   }
  }
 }};
