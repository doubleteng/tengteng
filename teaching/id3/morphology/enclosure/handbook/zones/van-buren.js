const project='https://www.riversidegroup.net/projects/van-buren-u-s-land-point-of-entry/';
const extrusion='https://www.riversidegroup.net/wp-content/uploads/2022/06/R4-500-June17.22-2.jpg';
const product='https://www.riversidegroup.net/systems/';
const pattern='https://drive.google.com/open?id=1lFnTRQmFXxBPTGtfraDV0Cme8tBqf3z5';
const axon='https://drive.google.com/open?id=1Lp5aovqjBKmH6JtkqWAPWflowON-w59O';
const scale=.3048*160/112,axis=[-60,177],dist=Math.hypot(...axis),along=axis.map(v=>v/dist),outward=[-along[1],along[0]];
const length=dist*scale*.555, unit=length/(915-158), h=7, split=h*.415, x0=281,x1=439;
const origin=[(530-412)*scale+along[0]*(x0-158)*unit,0,along[1]*(x0-158)*unit];
const lowOpen=[[283,303],[318,333],[358,377],[403,413],[428,438]];
const highOpen=[[313,318],[413,418]];
const faceBoundaries=[281,283,303,313,318,333,338,358,377,398,403,413,418,428,438,439];
const precastEnds=[281,318,369,418,439];
const colors=['#484e4e','#5b605c','#373f41','#505855'];
const U=x=>(x-x0)*unit;
function box(z,layer,id,name,a,b,lo,hi,d,e,col,size,basis,source){
 if(b<=a||hi<=lo||d>=e)return;
 z.part(layer,id,name,{basis,size,source},g=>g.box(name,[(a+b)/2,(lo+hi)/2,(d+e)/2],[b-a,hi-lo,e-d],col));
}
function isOpen(arr,x){return arr.some(([a,b])=>x>a&&x<b)}
function edge(z,id,x,lo,hi,right){
 const s=right?-1:1,offset=.0095,w=U(x)+s*offset;const inward=.025;
 const name='R4-500 aluminium perimeter extrusion';
 // Folded shapes follow the manufacturer's section. Cross-section dimensions are diagrammatic.
 const line=[[0,-.003175],[s*.023,-.003175],[s*.023,-.007],[s*.004,-.007],[s*.004,-.053],[s*inward,-.053],[s*inward,-.058],[0,-.058]].map(([u,d])=>[u+w,lo,d]);
 z.part('support',id,name,{basis:'product',size:'R4-500 skin projects ¼–½ in beyond its perimeter extrusion. ⅜ in used here. Extrusion section dimensions estimated.',source:product},g=>g.plate(name,line,[0,hi-lo,0],'#8b9693'));
}
function field(z,row,lo,hi,open){
 let group=0;
 for(let i=1;i<faceBoundaries.length;i++){
  const a=faceBoundaries[i-1],b=faceBoundaries[i],mid=(a+b)/2;group++;
  const g0=isOpen(open,mid),id=(g0?'Glass':'Plate')+' '+row+'.'+group;
  if(g0){
    for(const j of [a,b]){
     const e=U(j),left=j===a;
     for(const y of [lo+(hi-lo)*.24,lo+(hi-lo)*.76])box(z,'support',id,'Window jamb bearing at precast opening',e-(left?.043:.006),e+(left?.006:.043),y-.033,y+.033,-.13,-.077,'#6a7779','Indicative jamb support between the flush frame and the concrete return.','estimated',axon);
    }
    box(z,'panel',id,'Flush patterned glazing',U(a)+.008,U(b)-.008,lo+.012,hi-.012,-.022,-.00020,'#96b1b2','Project pattern-register. Glass thickness and silk-screen dot pitch are unresolved.','estimated',pattern);
    for(const x of [a,b])box(z,'support',id,'Flush window frame · exposed edge',U(x)-.008,U(x)+.008,lo+.008,hi-.008,-.077,-.004,'#54615f','Frame footprint diagrammatic. Visible glazing face registers with metal.','estimated',pattern);
    continue;
  }
  const gap=.008;box(z,'panel',id,'Anodised aluminium face plate · ⅛ in',U(a)+gap,U(b)-gap,lo+.007,hi-.007,-.003175,0,colors[(i+row)%4],'3.175 mm solid aluminium. Individual widths follow the registered facade diagram; open reveal width estimated.','product',project);
  if(U(b)-U(a)<.13){
   const m=(U(a)+U(b))/2;
   box(z,'support',id,'Narrow edge return',m-.009,m+.009,lo+.014,hi-.014,-.06,-.003175,'#88928d','Edge of model cuts through the backing of an end strip. Width proportional.','estimated',extrusion);
   for(const y of [lo+(hi-lo)*.22,lo+(hi-lo)*.78])box(z,'support',id,'End strip seat',m-.008,m+.008,y-.04,y+.04,-.13,-.06,'#778681','End seat shown to the precast surface. Fastener positions are indicative.','estimated',extrusion);
   continue;
  }
  edge(z,id,a,lo+.014,hi-.014,false);edge(z,id,b,lo+.014,hi-.014,true);
  for(const y of [lo+.017,hi-.017])box(z,'support',id,'R4-500 horizontal perimeter extrusion',U(a)+.0345,U(b)-.0345,y-.006,y+.006,-.060,-.003175,'#88928d','Manufacturer perimeter frame. Extrusion dimensions illustrative.','product',extrusion);
 }
}
export default{
 label:'Patterned plate wall · straight face of the long wing',
 origin,along,outward,extent:[0,U(x1),0,h],skin:[-.32,.01],focus:[U(368),split],detail:[2.05,1.85],source:pattern,
 note:'The architect’s assembly diagram registers the low/high glazing slots, metal strips and precast backing separately. Riverside confirms solid ⅛ in plate and recessed perimeter extrusions. Its general R4-500 section establishes the receiver geometry; the project-specific anchors and insulation specification are unresolved.',
 captions:{
  "3": "Upper and lower metal strips frame staggered slots of flush glazing. The face plate projects past its perimeter extrusion, leaving a shadow line at the neighboring plate.",
  "4": "Each ⅛ in anodised aluminium plate sits on a perimeter extrusion outside the precast concrete backup. The concrete joints follow a different register from the narrower metal strips.",
  "5": "The R4-500 perimeter extrusion engages a concealed receiver behind the joint. The project axon identifies the precast backing, while the manufacturer’s section supplies the receiver geometry; the project anchor and spacing remain unresolved."
},
 build(z){
  const width=U(x1);
  box(z,'primary','Floor structure','Concrete floor at precast base',0,width,-.13,0,-1.4,-.125,'#abb0a6','Local edge cropped at the precast backup. Slab thickness proportional.','estimated',axon);
  box(z,'secondary','Roof structure','Steel edge of roof framing',0,width,h-.32,h,-.45,-.15,'#707977','Plan/axon locates the perimeter framing. Section dimensions indicative.','estimated',axon);
  for(const [r,lo,hi,open] of [[0,0,split,lowOpen],[1,split,h,highOpen]]){
   // The shadow line in the metal does not force a seam in the concrete behind it.
   for(let j=1;j<precastEnds.length;j++){
    const l=precastEnds[j-1],rr=precastEnds[j],cuts=[...new Set([l,rr,...open.flat().filter(v=>v>l&&v<rr)])].sort((a,b)=>a-b);
    for(let k=1;k<cuts.length;k++){
     const a=cuts[k-1],b=cuts[k];
     if(isOpen(open,(a+b)/2))continue;
     box(z,'backing','Precast backup '+j,'Precast concrete bay with window notch',U(a)+.002,U(b)-.002,lo,hi,-.30,-.13,'#adb0a5','Concrete wall confirmed by the architect’s exploded axon. The model uses a 170 mm illustrative wall thickness.','estimated',axon);
    }
   }
   field(z,r,lo,hi,open);
   for(const x of faceBoundaries.slice(1,-1)){
    const a=U(x),lop=isOpen(open,x-.2),rop=isOpen(open,x+.2);
    if(lop||rop)continue;
    const id='Receiver at joint '+x;
    box(z,'joint',id,'Recessed reveal behind two metal edges',a-.031,a+.031,lo+.007,hi-.007,-.067,-.060,'#424d4e','R4-500 joint diagram identifies the recessed frame behind the floating face. Reveal and leg dimensions illustrative.','product',extrusion);
    for(const y of [lo+(hi-lo)*.22,lo+(hi-lo)*.78]){
     box(z,'fixing',id,'Concealed receiver flange against precast',a-.055,a+.055,y-.040,y+.04,-.130,-.123,'#879490','System attachment to backing. Project-specific anchor type and spacing unresolved.','estimated',extrusion);
     box(z,'support',id,'Projecting receiver leg',a-.006,a+.006,y-.040,y+.04,-.123,-.062,'#778681','Load path from concealed receiver to perimeter extrusion. Leg depth proportional.','estimated',extrusion);
     box(z,'fixing',id,'Receiver return under perimeter rail',a-.043,a+.043,y-.039,y+.039,-.065,-.054,'#879490','Section geometry follows manufacturer diagram. Local site fit is unverified.','product',extrusion);
    }
   }
  }
 }
};
