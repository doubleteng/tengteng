import {a1,d4} from '../cases/artists-ateliers.js';
import {drive,spec,rectangle,glazingSpacer,zoneBox as box} from '../cases/five-wall.js';

const article='https://www.iuav.it/sites/default/files/2024-10/VesperNo.5_Moby-Dick_WEB_5_Barozzi-Trinari.pdf#page=7';
const pcs='https://pcsaluminium.com/case-studies/greenwich-design-london/';
const system='https://alucobond.in/storage/images/download/file/Alucobond-2019_Cal.pdf#page=30';
const face=.008, thickness=.004, steel='#64747a';
function variant(p){
 const first=p.id==='a1',W=first?12.6:12.4,small=first?5.4:5.2,big=first?10.8:10.6;
 const source=drive(p.sheets[0]),cuts=[0],id=p.id.toUpperCase();
 for(let u=first?.9:.7;u<W-.01;u+=.9)cuts.push(Number(u.toFixed(3)));cuts.push(W);
 const veneer=spec('estimated','4 mm total used for this illustration, with two 0.5 mm aluminium skins. Project gauges and composite core grade are unpublished.',first?pcs:article);
 const rivet=spec('drawing','Steel rivets identified by architect. Head, diameter, edge offsets and vertical spacing are estimated.',article);
 const wool=spec('drawing','Two layers of thermal/acoustic rock wool, each modeled at 80 mm. Individual thicknesses are estimated.',article);
 const profile=spec('product','Representative riveted vertical T rail. Modeled 120 mm face, 58 mm stem and 3 mm walls; the project rail schedule is unpublished.',system);
 const bracket=spec('estimated','Illustrative floor-edge angle and anchor, 235 mm stand-off. Its type and layout are unverified on this building.',system);
 function laminate(z,unit,x0,x1,y0,y1){
  const l=x0+.0025,r=x1-.0025,b=y0+.0025,t=y1-.0025;
  box(z,'finish',unit,'Exterior aluminium skin',veneer,l,r,b,t,face-.0005,face,p.metal);
  box(z,'panel',unit,'Bonded composite core',veneer,l,r,b,t,face-.0035,face-.0005,'#8b887d');
  box(z,'panel',unit,'Rear aluminium skin',veneer,l,r,b,t,face-thickness,face-.0035,'#a9b1ad');
  z.part('fixing',unit,'Face rivets through the outer sheet into the rail',rivet,g=>{
   const rows=Math.max(2,Math.ceil((t-b)/1.0));
   for(const u of [l+.023,r-.023])for(let j=0;j<=rows;j++){
    const v=b+.04+(t-b-.08)*j/rows;
    g.tube('Steel rivet shank',[u,v,-.007],[u,v,face],.0025,steel);
    g.tube('Steel rivet head',[u,v,face],[u,v,face+.002],.007,steel);
   }
  });
 }
 function backing(z,base,l,r,from,to){
  for(let k=0;k<2;k++){
   const name=(k?'Outer':'Inner')+' rock-wool insulation course';
   for(let x=l;x<r-.001;x+=1.2){
    const h=to-from, n=Math.ceil(h/.6);
    for(let j=0;j<n;j++)box(z,'backing',base+' insulation '+k,name,wool,x,Math.min(x+1.2,r),from+h*j/n,to-(n-j-1)*h/n,-.226+k*.080,-.146+k*.080,k?'#cfb378':'#b99c60');
   }
  }
 }
 function glazing(z,unit,l,r,b,t){
  const n=Math.max(1,Math.round((r-l)/.9)),rows=Math.round((t-b)/.9);
  const win=spec('drawing','Reynaers CW50 T-cover, 50 mm nominal sightline; IGU and profile depths are proportional. CS77 HI vents are identified in the project specification.',article);
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
   const a=l+(r-l)*i/n+.025,bb=l+(r-l)*(i+1)/n-.025,c=b+(t-b)*j/rows+.025,dd=b+(t-b)*(j+1)/rows-.025;
   const ref=unit+' / lite '+(i+1)+'-'+(j+1);
   box(z,'panel',ref,'Outer glass pane',win,a,bb,c,dd,-.092,-.086,'#74969e');
   box(z,'panel',ref,'Inner glass pane',win,a,bb,c,dd,-.114,-.108,'#7ca1a4');
   glazingSpacer(z,ref,win,a,bb,c,dd,-.108,-.092);
  }
  for(let i=0;i<=n;i++){const x=l+(r-l)*i/n;box(z,'joint',unit,'Reynaers curtain-wall mullion',win,x-.025,x+.025,b,t,-.16,-.061,steel);}
  for(let j=0;j<=rows;j++){const y=b+(t-b)*j/rows;box(z,'joint',unit,'Reynaers transom',win,l,r,y-.025,y+.025,-.155,-.06,steel);}
 }
 return {label:id+' · two storeys of the long elevation at the glazed corner',origin:[0,0,p.D],along:[1,0],outward:[0,1],
  extent:[0,W,0,8.4],skin:[-.235,.022],focus:[small+.9,4.19],detail:[2.05,1.65],source,
  captions:{
   3:id+' uses a nominal 900 mm aluminium panel module with a 5 mm open joint. Each sheet has its own face rivets; the illustrated T rail receives the two edges behind the seam.',
   4:(first?'A1’s supplier identifies a mirror-finished ALPOLIC composite.':'The architect specifies black ALUCOBOND C34 on D4.')+' The two aluminium skins and bonded core move as one panel. Two separate layers of rock wool sit behind the ventilated space.',
   5:'Follow a steel face rivet into the rail and the illustrated stand-off bracket at the concrete floor edge. The architect confirms the rivets and the inboard 250 × 600 mm piers. Bracket type and anchorage are product-based estimates.'
  },
  note:(first?'A1 uses the mirror composite identified by PCS.':'D4 uses the black ALUCOBOND C34 specified by the architect.')+' The 900 mm cladding rhythm crosses a much larger span between two concrete piers. Five-millimetre seams, face rivets, storey levels and two wool layers are documented. The T rails and floor-edge brackets illustrate a product-family load path. Their sections and locations are unverified.',
  build(z){
   const slab=spec('estimated','Levels 0, 4.2 and 8.4 m. Slab edge inset 245 mm and depth 260 mm modeled proportionally.',article);
   const columns=spec('drawing','250 × 600 mm concrete columns, positions scaled from the plan.',drive(p.plan));
   for(const x of [p.W*.088,p.W*.363])box(z,'primary',id+' column '+x.toFixed(1),'Concrete pier behind the rainscreen',columns,x-.30,x+.30,0,8.4,-p.D*.198-.125,-p.D*.198+.125,'#949995');
   for(const v of [0,4.2,8.4])box(z,'primary',id+' floor '+v,'Reinforced-concrete floor edge',slab,.245,W,v-.26,v,-p.D*.198-.32,-.245,'#b3b5b0');
   for(let band=0;band<2;band++){
    const v=band*4.2,gl=band?0:big,gr=band?small:W;
    glazing(z,id+' glazing '+band,gl,gr,v,v+3.6);
    for(let i=0;i<cuts.length-1;i++){
     const a=cuts[i],b=cuts[i+1],inside=(a+b)/2>gl&&(a+b)/2<gr;
     laminate(z,id+' · course '+(band+1)+' / sheet '+(i+1),a,b,inside?v+3.6:v,v+4.2);
    }
    if(gl>0)backing(z,'Left '+band,0,gl,v,v+4.2);
    if(gr<W)backing(z,'Right '+band,gr,W,v,v+4.2);
    backing(z,'Head '+band,gl,gr,v+3.6,v+4.2);
    for(let i=0;i<cuts.length;i++){
     const u=cuts[i],overOpening=u>gl+.01&&u<gr-.01,b=overOpening?v+3.6:v,t=v+4.2;
     const ref=id+' joint rail '+i+' / '+band;
     z.part('support',ref,'Vertical T rail receiving neighbouring sheet edges',profile,g=>{
      rectangle(g,'Front flange',u-.06,u+.06,b+.002,t-.002,.001,.004,'#74878a');
      rectangle(g,'Rail stem',u-.0015,u+.0015,b+.002,t-.002,-.054,.001,'#74878a');
     });
     for(const h of overOpening?[t-.09]:[v+.09,t-.09]){
      z.part('secondary',ref,'Illustrative angle linking rail to concrete floor edge',bracket,g=>{
       rectangle(g,'Slab angle backplate',u-.036,u+.036,h-.15,h+.09,-.245,-.239,steel);
       rectangle(g,'Cantilever blade',u-.003,u+.003,h-.034,h+.034,-.239,-.027,steel);
       g.tube('Rail-to-bracket bolt',[u-.012,h,-.035],[u+.012,h,-.035],.005,steel);
       // The upper bracket bolts land within this floor. The lower bracket uses the slab below.
       const boltV=Math.abs(h-v)<.11?v-.045:h;
       g.tube('Concrete edge anchor',[u+.024,boltV,-.324],[u+.024,boltV,-.236],.0055,steel);
      });
     }
    }
   }
  }
 };
}
const variants={a1:variant(a1),d4:variant(d4)};
export default {...variants.a1,variants};
