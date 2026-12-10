import {calgaryFieldPoint,calgaryFieldPieces,hanger} from '../cases/calgary-library.js';
const p0=calgaryFieldPoint(14,6),p1=calgaryFieldPoint(20,6),span=Math.hypot(p1[0]-p0[0],p1[2]-p0[2]);
const side=[(p1[0]-p0[0])/span,(p1[2]-p0[2])/span],normal=[-side[1],side[0]];
if(normal[1]<0){normal[0]*=-1;normal[1]*=-1;}
const full=9.3;
const src='https://www.travelgumbo.com/calgarys-central-library-where-gumbo-was-346/';
const hoist='https://www.calgarymlc.ca/articles/new-central-library-curtain-wall-installation-begins';
const glass='https://projects.vitroglazings.com/calgary-central-library';
const metal='https://projects.vitroglazings.com/project-assets/files/879/Vitro-Calgary%20Central%20Library-Case%20Study-Concierge.pdf';
const detail='https://hueck.blaetterkatalog.de/app_documents/catalogs/Katalog_Trigon_Unit_L/pdf/complete.pdf#page=113';
const project='https://ferguson.ca/projects/new-central-library/';
const plan='https://drive.google.com/drive/folders/1gingdnhjuaZcOEGqQyhlTaLl0PS23R7B';
const spec=(basis,size,source)=>({basis,size,source});
function loc(k,n,d=0){
 const p=calgaryFieldPoint(k,n),x=p[0]-p0[0],z=p[2]-p0[2];
 return [x*side[0]+z*side[1],p[1]-p0[1],x*normal[0]+z*normal[1]+d];
}
export default {
 principal:name=>/asymmetric street motif|Adjacent curtain-wall volume/i.test(name),label:'Curved street front · six adjoining factory cassettes',origin:p0,along:side,outward:normal,extent:[0,span,0,full],skin:[-.51,.04],focus:[span*.50,4.72],detail:[2.75,2.10],source:hoist,note:'The six cassette boundaries cut through the photographed Y-shaped infill. Their alignment on the curved plan is proportional. Vitro identifies two 6 mm lites, the third lite and each opaque-panel gauge remain indicative. HUECK’s system suspension is a reference for the installed product family.',
 captions:{
  "3": "Follow a diagonal through the neighboring cassettes, then find where the rectangular jamb and horizontal stack joint interrupt it. The diagonal is an infill boundary inside the factory frame.",
  "4": "The photographed pale fields are modeled as insulated metal infill. In the glazed fields, a Starphire centre lite sits between Solarban 72 and Solarban 60, with two separate cavities.",
  "5": "A split jamb receives paired hanger cheeks and backplates beside the slab edge. The Trigon Unit L detail shows the adjustment and bearing, while Ferguson records individually engineered seats around the curved building."
},
 build(z){
  const section=spec('product','Trigon Unit L reference: 108 dpi digitisation of 1:2 manufacturer section; individual curved-building seats varied.',detail);
  const jamb=spec('estimated','Proportional 37 mm split-jamb face per unit; 150 mm visible rear body follows Trigon Unit L.',detail);
  const compound=(layer,id,name,sp,fn)=>z.part(layer,id,name,sp,fn);
  for(let col=0;col<3;col++)for(let row=0;row<2;row++){
   const left=14+2*col,right=left+2,top=3*row,bot=top+3;
   const id='Cassette '+(col+1)+' / '+(2-row);
   let infillUnit='';
   function glassPlate(part,name,th,d,color,sp,layer){
    const p=part.polygon,m=p.reduce((s,a)=>[s[0]+a[0]/p.length,s[1]+a[1]/p.length],[0,0]);
    const points=p.map(a=>loc(m[0]+(a[0]-m[0])*.992,m[1]+(a[1]-m[1])*.992,d));
    compound(layer,infillUnit,name,sp,g=>g.plate(name,points,[0,0,-th],color));
   }
   for(const [i,part] of calgaryFieldPieces(left,right,top,bot).entries()){
    infillUnit=id+' · '+(part.mat==='light'?'Metal infill':part.mat==='frit'?'Fritted IGU':'Vision IGU')+' '+(i+1);
    const p=part.polygon,mid=p.reduce((s,a)=>[s[0]+a[0]/p.length,s[1]+a[1]/p.length],[0,0]);
    const shifted=(a,delta)=>loc(mid[0]+(a[0]-mid[0])*.992,mid[1]+(a[1]-mid[1])*.992,delta);
    for(let e=0;e<p.length;e++){
     const a=p[e],b=p[(e+1)%p.length];
     if(Math.hypot(b[0]-a[0],b[1]-a[1])<.035)continue;
     if(part.mat!=='light')for(const depth of [-.013,-.033]){
      const label='IGU peripheral spacer · '+part.cell;
      compound('joint',infillUnit,label,spec('estimated','A separate spacer closes each cavity; 9 mm sightline and 14 mm depth are indicative.',glass),g=>g.beam(label,shifted(a,depth),shifted(b,depth),.009,.014,'#667c7e'));
     }
     const id2='Field receiver '+col+'/'+row+'/'+i+'/'+e;
     compound('support',id2,'Glazing or metal-infill rebate at Y-pattern boundary',spec('estimated','30 mm nominal aluminum receiving rail. The visible joint follows the street photograph; exact extrusion and rubber profile are unresolved.',project),g=>g.beam('Infill receiving rebate',shifted(a,-.065),shifted(b,-.065),.037,.030,'#778d8e'));
    }
    if(part.mat==='light'){
     const sp=spec('estimated','Insulating metal panel documented; exterior 1.5 mm, core 48 mm, liner 0.8 mm indicative.',metal);
     glassPlate(part,'Iridescent aluminum outer skin · '+part.cell,.0015,.0,'#d8dad1',sp,'finish');
     glassPlate(part,'Opaque insulated panel core · '+part.cell,.048,-.0015,'#c9ad77',sp,'panel');
     glassPlate(part,'Opaque unit inner liner · '+part.cell,.0008,-.0495,'#b2bfc0',sp,'backing');
    }else{
     const glassName=part.mat==='frit'?'Fritted':'Vision';
     glassPlate(part,glassName+' Solarban 72 outer lite · '+part.cell,.006,0,part.mat==='frit'?'#a6bec1':'#779da9',spec('estimated','Solarban 72 confirmed. 6 mm nominal outer thickness used; 14 mm cavities proportional.',glass),'finish');
     glassPlate(part,'Starphire center lite · '+part.cell,.006,-.020,'#b5ccd2',spec('drawing','Vitro lists a 6 mm Starphire Ultra-Clear center lite.',glass),'panel');
     glassPlate(part,'Solarban 60 room-side lite · '+part.cell,.006,-.040,'#8fadb6',spec('drawing','Vitro lists 6 mm Solarban 60 on Starphire.',glass),'backing');
    }
   }
   for(const [n,label] of [[top,'Unit head'],[bot,'Unit sill']]){
    compound('joint',id,label+' stack transom',jamb,g=>g.beam(label,loc(left,n,-.072),loc(right,n,-.072),.14,.040,'#70858a'));
   }
   for(const k of [left+.018,right-.018]){
    compound('support',id,'Unitized jamb, hollow aluminum chamber',jamb,g=>{
     const base=loc(k,bot,-.08),head=loc(k,top,-.08),x=base[0],h=head[1]-base[1],v=(head[1]+base[1])/2,d=base[2];
     for(const dx of [-.014,.014])g.box('Jamb chamber side',[x+dx,v,d],[.0022,h,.145],'#7d9499');
     for(const dz of [-.071,.071])g.box('Jamb chamber back or face',[x,v,d+dz],[.030,h,.0022],'#70858b');
    });
   }
  }
  for(const [n,y] of [[0,21.2],[3,16.6],[6,12]]){
   const v=y-p0[1];
   compound('primary','Floor '+y,'Cropped structural slab at curtain-wall edge',spec('estimated','Floor heights from registered architectural plans. 230 mm deck depth proportional.',plan),g=>{
    const a=loc(14,n,-.26),b=loc(20,n,-.26);
    g.plate('Curved slab edge cut',[[a[0],v,a[2]],[b[0],v,b[2]],[b[0],v,b[2]-.65],[a[0],v,a[2]-.65]],[0,-.23,0],'#aab2a9');
   });
   if(n===6)continue;
   for(const k of [16,18]){
    const at=loc(k,n),base=[at[0],v,at[2]],id='Suspension '+k+' / '+n;
    function move(p){return p.map((a,i)=>a+base[i]);}
    for(const layer of ['fixing','support']){
     compound(layer,id,layer==='fixing'?'Paired hangers, backplate fixings and adjustment pins':'Edge angle supporting paired cassette seats',section,g=>{
      function keep(name){return layer==='support'?name.includes('Slab-edge angle'):/hanger cheek|Backing plate|Backing-plate|Suspension seat|adjustment screw|Seat fixing/.test(name);}
      hanger({
       box(n,c,s,col){if(keep(n))g.box(n,move(c),s,col);},
       tube(n,a,b,r,col){if(keep(n))g.tube(n,move(a),move(b),r,col);},
       plate(n,p,off,col){if(keep(n))g.plate(n,p.map(move),off,col);}
      });
     });
    }
   }
  }
 }
};
