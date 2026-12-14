const wcte='https://www.moelven.com/contentassets/45063567b84944dab52c6d890dceb38f/wcte2023-mjostarnet.-the-worlds-tallest-timber-building.pdf#page=2';
const install='https://www.bygg.no/bildekarusell-hedmark-hent/har-montert-40-veggelementer-pa-mjostarnet-pa-en-uke/622349';
const finish='https://www.woodsafe.com/en/project-information-mj%C3%B8stornet';
const wall='https://gottsteintrust.org/upload/documents/projects-reports/240911091828_240428_Strang_GottsteinFundReport.pdf#page=15';
const elevation='https://drive.google.com/file/d/1S_kEYXLW5MI0vHtymRHZ4RFT_OiVnD3Y/view';
const cornerPhoto='https://image.bygg.no/623080.webp?format=jpg&imageId=623080&width=1600';
const report='https://www.swedishwood.com/publications/wood-magazine/2019-2/wooden-showcase-from-local-resources-and-sustainable-raw-materials/';
const s=(basis,size,source)=>({basis,size,source});
const span=[.72,14.58],yp=p=>(793-p)*68.8/571,base=yp(684);
const openings=[[562,584],[590,612],[620,642],[649,671]].map(pair=>pair.map(p=>-.6+(p-545)*16.5/141));
const wood='#c39261',pine='#a77754';
function bx(g,n,x,r,y,t,a,b,c){if(r-x>1e-5&&t-y>1e-5&&b>a)g.box(n,[(x+r)/2,(y+t)/2,(a+b)/2],[r-x,t-y,b-a],c);}
function ring(g,n,x,r,y,t,e,d0,d1,c){
 bx(g,n,x,x+e,y,t,d0,d1,c);bx(g,n,r-e,r,y,t,d0,d1,c);
 bx(g,n,x+e,r-e,y,y+e,d0,d1,c);bx(g,n,x+e,r-e,t-e,t,d0,d1,c);
}
function cassette(z,row){
 const [bottom,top,sill,head]=row===0?[684,651,680,663]:[651,617,647,630];
 const y=yp(bottom)-base+.014,t=yp(top)-base-.014,lo=yp(sill)-base,hi=yp(head)-base;
 const [a,b]=span,id='RVT-'+(row+1),spec=(size,source=wall)=>s('estimated',size,source);
 const solid=(g,n,x,r,d0,d1,c)=>{
  if(!openings.some(([l,h])=>h>x&&l<r)){bx(g,n,x,r,y,t,d0,d1,c);return;}
  bx(g,n,x,r,y,lo,d0,d1,c);bx(g,n,x,r,hi,t,d0,d1,c);
  let left=x;
  for(const [l,h] of openings){
   if(h<=x||l>=r)continue;
   bx(g,n,left,Math.max(left,l),lo,hi,d0,d1,c);left=Math.max(left,h);
  }
  bx(g,n,left,r,lo,hi,d0,d1,c);
 };
 const boardSpec=spec('Woodify supplied WFX-impregnated Thermowood-D. Nominal 122 mm board pitch and 19–25 mm thickness are estimates.',finish);
 const screwSpec=spec('Visible heads at two sampled batten lines. Estimated 5 mm head; the shank type is unresolved.',cornerPhoto);
 for(let i=0,x=a;x<b;i++,x=a+.122*i){
  const r=Math.min(x+.118,b),face=i%3===0?.121:.115,col=i%3===0?'#906347':pine;
  const aperture=openings.find(([l,h])=>x>=l&&r<=h);
  const pieces=aperture?[['sill',y,lo],['head',hi,t]]:[['board',y,t]];
  for(const [suffix,bottom,top] of pieces){
   const boardId=id+'/board-'+i+'-'+suffix;
   z.part('finish',boardId,'Thermowood-D facing board',boardSpec,g=>{
    if(aperture)bx(g,'Vertical cladding board',x,r,bottom,top,.096,face,col);
    else solid(g,'Vertical cladding board',x,r,.096,face,col);
   });
   z.part('fixing',boardId,'Visible board heads at batten lines',screwSpec,g=>{
    const cx=(x+r)/2;
    for(const v of [y+.12,y+.12+Math.floor((t-y-.23)/.64)*.64]){
     if(v<bottom||v>top||(v>lo&&v<hi&&openings.some(([l,h])=>cx>l&&cx<h)))continue;
     g.tube('Visible head of facing attachment',[cx,v,face],[cx,v,face+.0007],.0025,'#615a4e');
    }
   });
  }
 }
 z.part('support',id,'Timber battens in the ventilated zone',spec('Ventilated space is recorded. The 19 mm counterbatten and 22 mm face batten and their spacing are estimated.'),g=>{
  for(let x=a;x<b;x+=.6)solid(g,'Vertical counterbatten',x,Math.min(x+.045,b),.055,.074,wood);
  for(let at=y+.1;at<t;at+=.64){
   let u=a;for(const [l,h] of openings){if(at<lo||at>hi)break;bx(g,'Horizontal board support',u,l,at,at+.045,.074,.096,wood);u=h;}
   bx(g,'Horizontal board support',u,b,at,at+.045,.074,.096,wood);
  }
 });
 z.part('backing',id,'Exterior gypsum sheathing',spec('Fire- and water-resistant gypsum identified. Model board thickness estimated at 12.5 mm.'),g=>solid(g,'Exterior gypsum board',a,b,.0425,.055,'#b4ada2'));
 // Cut studs and insulation to the four window frames and the top/bottom rails.
 function frameField(g,name,left,right,color){
  const breaks=[left,right,...openings.flatMap(([l,r])=>[l-.045,r+.045]).filter(x=>x>left&&x<right)].sort((a,b)=>a-b);
  for(let i=1;i<breaks.length;i++){
   const a=breaks[i-1],b=breaks[i],x=(a+b)/2;
   const runs=openings.some(([l,r])=>x>l-.045&&x<r+.045)?[[y+.045,lo-.045],[hi+.045,t-.045]]:[[y+.045,t-.045]];
   for(const [bottom,top] of runs)bx(g,name,a,b,bottom,top,-.115,.0425,color);
  }
 }
 z.part('panel',id,'Factory cassette timber framing',spec('One four-window framed element is visible in erection photographs. Individual studs, header sizes and 600 mm pitch are estimated.',install),g=>{
  for(const v of [y,t-.045])bx(g,'Continuous cassette edge rail',a,b,v,v+.045,-.115,.0425,wood);
  for(let x=a;x<b-.045;x+=.6)frameField(g,'Timber wall stud',x,Math.min(b-.045,x+.045),wood);
  for(const [x,r] of openings)ring(g,'Framing around factory-fitted window',x-.045,r+.045,lo-.045,hi+.045,.045,-.115,.0425,wood);
  bx(g,'End stud',b-.045,b,y+.045,t-.045,-.115,.0425,wood);
 });
 z.part('backing',id,'Mineral wool within the timber frame',spec('Mineral wool is confirmed. Approximately 158 mm framing depth and stud pitch are reconstructed.'),g=>{
  for(let x=a;x<b;x+=.6){const r=Math.min(b-.045,x+.6);if(x+.045<r)frameField(g,'Insulation between timber studs',x+.045,r,'#c7b273');}
 });
 z.part('backing',id,'Interior vapour and air control membrane',spec('Membrane recorded on warm side. Displayed thickness 0.20 mm.'),g=>solid(g,'Air and vapour control layer',a,b,-.1152,-.115,'#6b9389'));
 z.part('finish',id,'Inner plasterboard lining',spec('Plasterboard identified in wall report. Model thickness estimated at 12.5 mm.'),g=>solid(g,'Interior gypsum',a,b,-.1277,-.1152,'#ded8c8'));
 for(const [i,[x,r]] of openings.entries())z.part('panel',id+'/window-'+i,'Factory-installed window',spec('Sizes follow end elevation A. The 65 mm frame sightline and 28 mm glazing depth are approximate.',elevation),g=>{
  ring(g,'Prefitted window frame',x,r,lo,hi,.065,-.047,.083,'#646b68');
  bx(g,'Factory-fitted glass unit',x+.065,r-.065,lo+.065,hi-.065,.034,.062,'#8dacb3');
 });
 z.part('joint',id,'Horizontal joint between wall elements',spec('Acid-resistant fittings between floors are recorded. The 1 mm folded flashing and its splayed drip are proportional. Its fastening is unresolved.',report),g=>{
  bx(g,'Flashing upstand at back of drained cavity',a,b,y-.007,y+.045,-.004,-.003,'#89918b');
  bx(g,'Folded metal sill over the cassette below',a,b,y-.008,y-.007,-.004,.122,'#89918b');
  g.plate('Angled drip edge',[[a,y-.008,.122],[b,y-.008,.122],[b,y-.021,.130],[a,y-.021,.130]],[0,-.0007,-.0007],'#89918b');
 });
}
export default {
 captions:{3:'Four windows and dozens of pine boards travel in one storey-high cassette. The floor-level drip distinguishes the joint between crane lifts from the much finer board seams.',4:'The ventilated board layer covers exterior gypsum, a mineral-wool timber frame and an air and vapour membrane behind the interior lining. The chapter confirms the sequence; individual wall-layer gauges are estimated.',5:'A Trä8 floor flange rests on the B1 glulam perimeter beam. The wall cassette mounts outside the timber skeleton. The open corner shows the face fixings and battens. The final cassette-to-frame anchor is concealed.'},
 label:'End A · two storey-height office cassettes',origin:[-.4,base,0],along:[0,1],outward:[-1,0],
 extent:[.72,14.58,0,yp(617)-base],skin:[-.15,.14],focus:[7.62,yp(651)-base],detail:[2.45,1.55],source:install,
 note:'Each element carries four prefitted windows. Apertures follow end elevation A. Their grouping follows the erection image, with the exact joint assignment reconstructed. RVT reports units up to 56 m², special transport trailers and about 200 units overall. The 625 × 439 mm B1 beam receives the Trä8 deck behind the wall. The cassette-to-glulam anchor detail remains unpublished.',
 build(z){
  cassette(z,0);cassette(z,1);
  const ys=[13.2,17.2,21.2].map(y=>y-base);
  for(const [i,u] of [0,7.65,15.3].entries()){
   const wide=i===1?.63:1.485;
   z.part('primary','Column '+i,i===1?'C2 intermediate column':'C1 corner column',s('drawing',i===1?'625 × 630 mm glulam.':'625 × 1485 mm glulam.',wcte),g=>bx(g,'Glulam column',u-wide/2,u+wide/2,-.35,ys[2]+.25,-.7125,-.0875,wood));
  }
  for(const [i,y] of ys.entries()){
   z.part('primary','B1-'+i,'B1 glulam edge beam',s('drawing','625 × 439 mm B1 timber-floor beam. Top flange of the Trä8 deck overlaps the beam.',wcte),g=>{
    for(const [a,b] of [[.7425,7.335],[7.965,14.5575]])bx(g,'B1 beam between columns',a,b,y-.470,y-.031,-.7125,-.0875,'#ad835d');
   });
   z.part('secondary','deck-'+i,'Trä8 floor edge and cantilevered top flange',s('drawing','439 mm total, 31 mm LVL-C top flange, 66 × 360 mm joists at 600 mm centres. Cut shows 1.25 m depth.',wcte),g=>{
    bx(g,'LVL top flange seated on glulam beam',.74,14.56,y-.031,y,-1.98,-.44,'#d1ad7d');
    for(let u=.8;u<14.56;u+=.6)bx(g,'Glulam floor joist',u-.033,u+.033,y-.391,y-.031,-1.98,-.713,wood);
    for(let u=.8;u<14.56;u+=.6)bx(g,'148 × 48 mm timber lower flange',u-.074,u+.074,y-.439,y-.391,-1.98,-.713,'#d6b583');
   });
  }
 }
};
