import {ground as basePlan,upper} from '../cases/south-mountain.js';
const facade='https://drive.google.com/open?id=17nL2xqXDgKnrA-zB2DFeZoevEPcW1all';
const plan='https://drive.google.com/open?id=145C2fauFo9RWE7PP3TS8RqsoDlPp75xL';
const ground='https://drive.google.com/open?id=1AqiRDQ8Ok3rj0WsNpZZaCuCQDFTReTHX';
const award='https://www.bdcnetwork.com/building-team/architects/news/55152981/6-award-winning-library-projects';
const steelSource='https://www.metalarchitecture.com/articles/top-honors-an-architectural-oasis/';
const scale=6.096/46,H=5.29,L=73*scale,back=37*scale;
const u=x=>(x-292)*L/550;
const copper=['#a6654c','#a46143','#b07b60','#9a604b','#b87956'],metal='#596361',glass='#a2bcbc';
const planks=[[319,329,.85],[356,386,.62],[422,467,.68],[468,485,.44],[486,499,.72],[500,536,.55],[536,556,.89],[557,569,.40],[590,603,.67],[629,651,.84],[652,671,.49],[699,710,.38],[710,729,.64],[746,766,.70],[766,786,.45],[797,815,.75],[816,825,.66]];
export {planks};
function b(z,layer,id,name,a,b,lo,hi,d,e,col,size,basis='estimated',source=facade){
 if(b<=a||hi<=lo||e<=d)return;
 z.part(layer,id,name,{basis,size,source},g=>g.box(name,[(a+b)/2,(lo+hi)/2,(d+e)/2],[b-a,hi-lo,e-d],col));
}
function sheet(z,id,x,w,y,h,depth,col){
 const t=.0011,r=x+w,f=.031;
 const profile=[[x,0],[r,0],[r,-depth],[r-f,-depth],[r-f,t-depth],[r-t,t-depth],[r-t,-t],
                [x+t,-t],[x+t,t-depth],[x+f,t-depth],[x+f,-depth],[x,-depth]];
 z.part('panel',id,'Folded copper plank',{basis:'estimated',size:'Returned copper. Gauge, hems and hidden fastenings illustrative.',source:facade},
   g=>g.plate('Folded copper plank',profile.map(([a,d])=>[a,y,d]),[0,h,0],col));
 z.part('fixing','Mount/'+id,'Four edge fixings',{basis:'estimated',size:'Indicative shanks through the return into a carrier.',source:steelSource},g=>{
  for(const a of [x+.017,r-.017])for(const v of [y+.075,y+h-.075])
   g.tube('Copper hem fixing',[a,v,-depth+.006],[a,v,-depth-.022],.004,metal);
 });
}
function carrier(z,id,x,r,depth){
 for(const a of [x+.017,r-.017]){
  b(z,'support',id,'Vertical plank carrier',a-.015,a+.015,.008,H-.008,-.155,-depth,metal,'Estimated continuous support behind the seam.');
 }
}
export default{singleSource:true,
 label:'Main entrance · copper screen across the recessed vestibule',
 origin:[(591-222)*scale+.42,H,(317-96)*scale],along:[0,-1],outward:[1,0],extent:[0,L,-H,H],skin:[-.30,.01],focus:[u(469),H*.59],detail:[2.40,2.0],source:facade,
 note:'The opaque walls use a schematic ventilated cavity, insulation, air barrier, sheathing, studs and lining. The photograph records folded copper strips, staggered transverse seams, narrow openings, a dark top rail and independent overhead shade blades. Glass behind the open screen closes the entrance. The public set does not specify the copper gauge, end bracket, or concealed fastening sequence.',
 captions:{
  "3": "Folded copper planks meet at staggered horizontal seams. Full-height gaps and slender framed mesh strips interrupt the copper above the recessed entrance.",
  "4": "Each plank returns at its sides. The air space remains open across the entrance, while the glazing at the back of the vestibule closes the occupied interior.",
  "5": "Two carriers span between the head and sill rails. Four modelled fixings retain each folded strip. The photo shows the head rail but the concealed support detail is inferred."
},
 build(z){
  walls(z);
  const frame='Entrance frame';
  for(const [name,l,h] of [['Head rail',H-.385,H-.265],['Sill rail',.005,.125]]){
   b(z,'support',frame,name,.14,L-.14,l,h,-.28,-.155,metal,'Photo shows head rail. Receiver sections illustrative.');
  }
  for(const a of [.30+(L-.60)*.5/29,L-.30-(L-.60)*.5/29])b(z,'support',frame,'Sill lug',a-.035,a+.035,-.13,.125,-.29,-.28,metal,'Lower rail tied back to shade support.');
  for(const [j,[a,c,split]] of planks.entries()){
   const x=u(a)+.004,w=u(c-a+292)-.008,cut=split*H,deep=.085+(j%3)*.016,id='Copper plank '+(j+1);
   carrier(z,'Frame/'+id,x,x+w,deep);
   sheet(z,id+' lower',x,w,.01,cut-.013,deep,copper[j%5]);
   sheet(z,id+' upper',x,w,cut+.003,H-cut-.013,deep,copper[(j+2)%5]);
  }
  for(const [j,[a,c]] of [[329,356],[603,629],[729,746],[786,797]].entries()){
   const x=u(a),r=u(c),id='Open screen strip '+(j+1);
   for(const t of [x,r-.017])b(z,'support',id,'Side frame at infilled strip',t,t+.017,.005,H-.265,-.155,-.034,metal,'Edge framing located from photograph; sections undimensioned.');
   for(const y of [.10,H*.58,H-.10])b(z,'joint',id,'Transverse bar within infilled strip',x+.017,r-.017,y-.019,y+.019,-.089,-.034,metal,'Photo-located transverse bar; dimensions proportional.');
   // The full-size photo shows open mesh in these narrow strips. Render its openings through the depth.
   z.part('finish',id,'Open mesh infill in copper strip',{basis:'estimated',size:'Opening pattern simplified for display. Actual aperture, strand profile and alloy are unresolved.',source:facade},g=>{
     const nw=7,nh=55;
     for(let k=1;k<nw;k++)g.box('Vertical mesh strand',[x+(r-x)*k/nw,H/2,-.032],[.004,H-.18,.004],'#aa8d77');
     for(let k=1;k<nh;k++)g.box('Horizontal mesh strand',[(x+r)/2,.09+(H-.18)*k/nh,-.028],[r-x-.034,.004,.004],'#aa8d77');
   });
  }
  for(let i=0;i<30;i++){
   const x=.30+i*(L-.60)/29,id='Entrance shade blade '+(i+1);
   b(z,'finish',id,'Independent shade blade over entrance walk',x-.028,x+.028,-.076,0,-back-.42,back-.42,'#8a9290','Photograph shows projecting rectangular blades running to the recessed vestibule. Spacing and depth proportional.');
  }
  // Fasteners are visible on the copper return of the portal below the screen, where the photo resolves their rows.
  for(let side=0;side<2;side++){
   const x=side?L-.19:.19,inside=side?-1:1;
   const backFace=x-inside*.05;
   b(z,'support','Entrance frame','Return panel backing',Math.min(x,backFace),Math.max(x,backFace),-H,-.22,-back-.26,-.57,metal,'Extent of receiving surface behind the visible return. Internal build-up and anchors not published.');
   for(const d of [-back+.03,-.84]){
    const a=x-inside*.05,c=x-inside*.06;
    b(z,'support','Entrance frame','Portal anchor',Math.min(a,c),Math.max(a,c),-.85,-.74,d,d+.14,metal,'Connection to entrance girder.');
   }
   for(let k=0;k<4;k++)for(let row=0;row<2;row++){
    const d0=-back-.26+((back-.31)/4)*k+.003,d1=-back-.26+((back-.31)/4)*(k+1)-.003;
    const y0=-H+(H-.22)*row/2+.004,y1=y0+(H-.22)/2-.008,id='Entrance return '+(side+1)+'.'+(k+1)+'.'+(row+1);
    const n='Copper panel lining recessed entrance';
    z.part('panel',id,n,{basis:'estimated',size:'The entrance photo locates the returning copper panels and horizontal joint. Sheet gauge estimated at 1.1 mm.',source:facade},g=>g.plate(n,[[x,y0,d0],[x,y1,d0],[x,y1,d1],[x,y0,d1]],[inside*.0011,0,0],copper[(k+row)%5]));
    z.part('fixing',id,'Exposed fixings beside return-panel edges',{basis:'estimated',size:'Head positions constrained by the repeated rows in the entry photo. Head diameter, shank and concealed receiver are unresolved.',source:facade},g=>{
     for(const y of [y0+.06,(y0+y1)/2,y1-.06])for(const d of [d0+.05,d1-.05])
       g.tube('Fixing through copper return',[x-inside*.025,y,d],[x+inside*.0051,y,d],.009,'#b08b71');
    });
   }
  }
  const d=-back-.42;
  for(let i=0;i<8;i++){
   const a=.21+i*(L-.42)/8,c=.21+(i+1)*(L-.42)/8,id='Vestibule glazing '+(i+1);
   b(z,'panel',id,'Glazing line at recessed vestibule',a+.028,c-.028,-H+.055,-.795,d-.014,d+.014,glass,'Entrance glazing, indicative thickness.');
   for(const x of [a,c-.028])b(z,'support',id,'Aluminium mullion at enclosed facade',x,x+.028,-H,-.74,d-.06,d+.06,metal,'Paired entrance jambs.');
   for(const y of [-H,-.795])b(z,'support',id,'Vestibule rail',a+.028,c-.028,y,y+.055,d-.06,d+.06,metal,'Head and sill.');
  }
 }
};

// Wall runs in plan order. Glazing follows the perimeter openings, with
// independent copper returns at the two recessed entry bays.
function walls(z){
 const east=(591-222)*scale+.42,south=(317-96)*scale;
 const widths=[.36,.54,.78,.47,.32,.71,.51,.64,.42,.83];
 for(const [level,plan] of [basePlan,upper].entries()){
  const runs=[];
  plan.forEach(([x,a],i)=>{
   const [u,b]=plan[(i+1)%plan.length];
   if(x===u&&((x===591&&level&&a===244)||(x===222&&level))){
    if(x===591)runs.push([591,317,591,b]);
    else runs.push([222,a,222,317],[222,244,222,b],[259,317,259,244]);
   }else if(!level&&x===554&&u===554&&a===244) return;
   else if(!level&&a===b&&a===244&&u===554)runs.push([628,244,591,244]);
   else if(!level&&a===b&&a===317&&x===554)return;
   else runs.push([x,a,u,b]);
  });
  for(const [k,[x,a,u,b0]] of runs.entries()){
   const distance=Math.hypot(u-x,b0-a),dx=(u-x)/distance,dz=(b0-a)/distance,len=distance*scale;
   const inset=!level&&[1,2,9,11,13,14,15,16,18,19,20,22,23,24,25].includes(k);
   const height=inset?H-.78:H;
   const id='ax/'+dz+'/0/'+(-dx)+'/'+level+'/'+k+'/';
   const local={part(layer,key,name,spec,draw){
    z.part(layer,id+key,name,spec,receiver=>{
     const g=Object.create(receiver);
     g.mesh=(n,v,f,c)=>receiver.mesh(n,v.map(([s,h,d])=>[
      south-((a-96)*scale+s*dz-(d+.49)*dx),h*height/H+(level-1)*H,
      (x-222)*scale+s*dx+(d+.49)*dz-east]),f,c);
     draw(g);
    });
   }};
   const corner=(a,b)=>a&&b&&(a[2]-a[0])*(b[3]-b[1])-(a[3]-a[1])*(b[2]-b[0])<0;
   const prev=runs[(k+runs.length-1)%runs.length],next=runs[(k+1)%runs.length];
   const start=corner(prev,runs[k])?.495:dx?-.49:.012;
   const end=len-(corner(runs[k],next)?.495:dx?-.49:.012);
   if(end<=start)continue;
   const glassRun=x===259&&u===259||a===527&&b0===527||a===427&&b0===427||
    x===258&&u===258&&a>390;
   const n=Math.max(1,Math.round((end-start)/(glassRun?1.24:.57)));
   const edges=dx&&!glassRun?Math.min(.38,(end-start)/5):0;
   const steps=Array.from({length:n},(_,j)=>glassRun?1:widths[(j+k)%widths.length]);
   const factor=(end-start-edges*2)/steps.reduce((a,b)=>a+b);
   let l=start;
   for(const [j,step] of steps.entries()){
    const r=l+step*factor+(j===0?edges:0)+(j===n-1?edges:0),key='Bay '+j;
    const glazed=glassRun||(level&&a===96&&b0===96&&(j<8||j>n-10||Math.abs(j-n/2)<4))||(!level&&a===96&&j>4&&j<12)||(x===222&&a===390&&j<5)||
     (level&&a===465&&j<5)||(level&&x===591&&b0===465&&j>=3&&j<=7);
    const put=(layer,name,x,X,y,Y,d,D,color)=>b(local,layer,key,name,x,X,y,Y,d,D,color,'Indicative wall section registered to the plan.','estimated',steelSource);
    const left=l+.006,right=r-.006;
    if(glazed){
     for(const s of [l,r-.032])put('panel','Window jamb',s,s+.032,.008,H-.008,-.335,-.155,metal);
     for(const y of [.008,H-.07])put('panel','Window rail',l+.032,r-.032,y,y+.062,-.335,-.155,metal);
     put('panel','Facade glazing',l+.032,r-.032,.07,H-.07,-.253,-.223,glass);
    }else{
     const h=H*[.43,.69,.57,.76,.32][(j+k)%5],depth=.065+.012*(j%4);
     sheet(local,key+' lower',left,right-left,.008,h-.016,depth,copper[j%5]);
     sheet(local,key+' upper',left,right-left,h+.008,H-h-.016,depth,copper[(j+2)%5]);
     carrier(local,key,left,right,depth);
     put('backing','Exterior insulation',l,r,.008,H-.008,-.247,-.177,'#c6ac75');
     put('backing','Air and water barrier',l,r,.008,H-.008,-.249,-.247,'#505956');
     put('backing','Sheathing',l,r,.008,H-.008,-.265,-.249,'#b9aa8b');
     put('backing','Room lining',l,r,.008,H-.008,-.35,-.335,'#cfcec0');
     for(const s of [l,r-.039])put('backing','Wall stud',s,s+.039,.008,H-.008,-.335,-.265,metal);
    }
    // Top outriggers to edge steel and lower shoes over the slab edge.
    // Keep the end seats within the length of the receiving frame.
    const s=Math.max(.03,l),e=Math.min(len-.03,r);
    const lo=Math.min(s,l+.02),hi=Math.max(e,r-.02);
    if(inset){
     put('support','Head cleat',lo,hi,H-.12,H,glazed?-.355:-.177,glazed?-.335:-.155,metal);
     }else{
     put('support','Head cleat',lo,hi,H-.43,H-.37,glazed?-.355:-.177,glazed?-.335:-.155,metal);
    }
    const m=Math.min(len-.07,Math.max(.07,(lo+hi)/2));
    put('support','Header leg',m-.035,m+.035,inset?H-.10:H-.43,inset?H:H-.37,-.49,glazed?-.355:-.177,metal);
    if(inset)put('support','Header upstand',m-.035,m+.035,H,H+.60,-.49,-.443,metal);
    put('support','Sill shoe',lo,hi,0,.008,-.57,glazed?-.155:-.11,metal);
    l=r;
   }
  }
 }
}
