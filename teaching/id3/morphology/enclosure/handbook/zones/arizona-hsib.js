import {planPrism,hollowJamb} from '../structural-plates.js';
import {p2,codes} from '../cases/arizona-hsib.js';
const ft=.3048, pitch=5*ft, story=15*ft, depth=90*ft+12.1, wide=3*pitch;
const design='https://coarchitects.com/news/p/the-making-of-an-undulating-terracotta-facade/';
const product='https://static1.squarespace.com/static/5d14eae46f8add00017cf2fc/t/60e75a8f93a9c20ad2723b91/1625774745473/BVTC-University-of-Arizona-CaseStudy_Digital.pdf#page=4';
const vit='https://projects.vitroglazings.com/university-of-arizona-health-sciences-innovation-building-hsib';
const frame='https://aciexcellence.secure-platform.com/a/gallery/rounds/79/details/5103';
const ceramic='#b9684f',glass='#89afbd',rail='#73898d';
const conv=(11.625*.0254)/410;
// Simplify the digitized contour within 0.8 raster pixels (about 0.58 mm).
// Internal openings remain separate rings, including the narrow rectangular cells.
function simplify(points){
 const a=points[0],b=points.at(-1),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
 let best=.8,split=-1;
 for(let i=1;i+1<points.length;i++){
  const p=points[i],distance=Math.abs(dx*(a[1]-p[1])-(a[0]-p[0])*dy)/len;
  if(distance>best){best=distance;split=i;}
 }
 if(split<0)return [a,b];
 return [...simplify(points.slice(0,split+1)).slice(0,-1),...simplify(points.slice(split))];
}
const rings=p2.map(r=>{
 const opposite=r.reduce((best,p,i)=> Math.hypot(p[0]-r[0][0],p[1]-r[0][1])>
  Math.hypot(r[best][0]-r[0][0],r[best][1]-r[0][1])?i:best,0);
 const t=[...simplify(r.slice(0,opposite+1)).slice(0,-1),...simplify([...r.slice(opposite),r[0]]).slice(0,-1)];
 return t.map(([u,w])=>[(u-76)*conv,(265-w)*conv]);
});
// The contour triangulation includes all eight holes and indexes the same vertices as each wall.
const profile=rings.flat();
const capFaces=[[102,113,114],[112,113,102],[104,105,94],[96,97,86],[88,89,78],[80,81,70],[72,73,42],[42,41,40],[40,39,38],[38,37,36],[33,32,31],[31,30,29],[25,24,23],[23,22,21],[9,8,7],[7,6,5],[5,4,3],[3,2,1],[1,0,42],[42,56,43],[48,49,50],[50,51,52],[52,53,54],[54,55,66],[57,58,59],[61,62,63],[42,73,74],[69,70,81],[77,78,89],[85,86,97],[93,94,105],[101,102,114],[112,102,103],[104,94,95],[96,86,87],[88,78,79],[80,70,71],[71,72,42],[42,40,38],[33,31,29],[25,23,21],[9,7,5],[5,3,1],[1,42,43],[48,50,52],[61,63,64],[56,42,74],[68,69,81],[76,77,89],[84,85,97],[92,93,105],[100,101,114],[80,71,42],[33,29,28],[26,25,21],[10,9,5],[1,43,44],[48,52,54],[56,74,67],[68,81,82],[76,89,90],[84,97,98],[92,105,106],[100,114,107],[79,80,42],[34,33,28],[11,10,5],[5,1,44],[68,82,75],[76,90,83],[84,98,91],[92,106,99],[88,79,42],[35,34,28],[5,44,45],[65,67,68],[87,88,42],[36,35,28],[5,45,46],[65,68,75],[96,87,42],[36,28,27],[5,46,47],[65,75,76],[95,96,42],[5,47,48],[65,76,83],[104,95,42],[11,5,48],[65,83,84],[103,104,42],[11,48,54],[65,84,91],[112,103,42],[12,11,54],[65,91,92],[111,112,42],[13,12,54],[65,92,99],[111,42,38],[14,13,54],[65,99,100],[110,111,38],[15,14,54],[64,65,100],[110,38,36],[16,15,54],[64,100,107],[109,110,36],[16,54,66],[61,64,107],[108,109,36],[17,16,66],[61,107,108],[108,36,27],[18,17,66],[61,108,27],[19,18,66],[61,27,26],[19,66,57],[61,26,21],[20,19,57],[60,61,21],[21,20,57],[59,60,21],[21,57,59],[55,56,67],[65,66,67],[66,55,67]];
const capBoundary=new Set();
for(const face of capFaces)for(let k=0;k<3;k++){
 const a=face[k],b=face[(k+1)%3],opposite=b+'/'+a;
 if(capBoundary.has(opposite))capBoundary.delete(opposite);else capBoundary.add(a+'/'+b);
}
// Reduced tessellation for the distant repeats. Retain the twin raised ribs,
// open cells, same pivot, end planes and mounting datums at both resolutions.
const coarseRings=[
 [[0,0],[.269,0],[.269,.017],[.295275,.017],[.295275,.04],[.21,.04],[.178,.072],[.148,.04],[.088,.04],[.053,.12],[.03,.128],[.018,.117],[0,.04]],
 ...rings.slice(3).map(r=>{
  const xs=r.map(p=>p[0]),a=Math.min(...xs),b=Math.max(...xs);
  return [[a,.013],[a,.025],[b,.025],[b,.013]];
 }),
 [[.02,.044],[.036,.092],[.062,.044]],
 [[.164,.043],[.178,.056],[.192,.043]]
];
const reduced=coarseRings.flat(), countReduced=reduced.length;
const coarseCaps=planPrism(coarseRings.map(r=>[...r,r[0]]),[0,1])[1].filter(q=>q.length===3&&q.every(i=>i<countReduced));
function sweep(g,name,x,y,d,h,aa,bb,profile,capFaces,rings,capBoundary){

 const steps=aa===bb?1:profile===reduced?2:5,count=profile.length,vertices=[],faces=[];
 for(let j=0;j<=steps;j++){
  const f=j/steps,a=(aa+(bb-aa)*f)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  for(const [u,w] of profile)vertices.push([x+u*c+(.129-w)*s,y+h*f,d+u*s+w*c]);
 }
 for(const f of capFaces){
  faces.push(f,f.map(i=>steps*count+i).reverse());
 }
 let start=0;
 for(const ring of rings){
  for(let k=0;k<ring.length;k++){
   const i=start+k,j=start+(k+1)%ring.length;
   for(let slice=0;slice<steps;slice++){
    const lo=slice*count,hi=lo+count;
    if(capBoundary.has(i+'/'+j))faces.push([i+lo,i+hi,j+hi],[i+lo,j+hi,j+lo]);
    else faces.push([i+lo,j+hi,i+hi],[i+lo,j+lo,j+hi]);
   }
  }
  start+=ring.length;
 }
 g.mesh(name,vertices,faces,ceramic);
}
const coarseEdges=new Set();
for(const f of coarseCaps)for(let j=0;j<3;j++){
 const a=f[j],b=f[(j+1)%3];
 if(!coarseEdges.delete(b+'/'+a))coarseEdges.add(a+'/'+b);
}
export default {singleSource:true,label:'East porch · six terracotta and glass curtain-wall units',origin:[16*pitch,3*story,depth],along:[1,0],outward:[0,1],extent:[0,wide,0,2*story],skin:[-.37,.41],focus:[1.5*pitch,story],detail:[1.6,1.65],source:design,
 note:'Bays 17–19 over two tiers follow the architect’s two-digit openness matrix. Each 5 ft unit contains three nominal 60 in vertical lengths. The P2 cross-section preserves its internal cells; other proprietary die sections, attachment shapes and the slab anchor schedule remain unresolved.',
 captions:{
  "3": "The 5 ft curtain-wall jamb is an assembly edge. Within each bay, two horizontal joints divide the twisting louver into three nominal 60 in pieces.",
  "4": "The fired clay cuts glare before light reaches the Solarban glazing. A section through the P2 fin exposes the hollow cells that continue along the twist.",
  "5": "The custom louver supports belong to the prefabricated curtain-wall unit. Each clay length has an illustrated lower seat and upper restraint. Both jambs connect to the concrete porch slab. Concealed hardware is inferred."
},
 build(z){
  const s=(basis,size,source)=>({basis,size,source});
  const sp=s('product','P2: 11⅝ in wide × 5¹⁄₁₆ in deep, cut from the manufacturer’s section. Three nominal 60 in pieces per storey.',product);
  const solid=s('estimated','Nominal 12 × 60 in fixed zone. P2 represents a published hollow-profile type; exact fixed-panel die assignment unverified.',product);
  const b=(layer,id,n,sp,x,y,d,w,h,t,c)=>z.part(layer,id,n,sp,g=>g.box(n,[x,y,d],[w,h,t],c));
  const glassSpec=s('estimated','Vitro Solarban 90 Starphire. Two nominal 6 mm glass lites, 16 mm interspace; project makeup not dimensioned here.',vit);
  const extrusion=s('estimated','Closed, hollow receiving section. Indicative 55 × 150 mm outer envelope and 2.5 mm wall; custom Kovach die unpublished.',design);
  for(let r=-1;r<6;r++)for(let col=-16;col<29;col++){
   if((col<-6&&(r===3||r===4))||(col>=19&&(r===0||r===1)))continue;
   const detailed=r>=0&&r<2&&col>=0&&col<3;
   const specimen=(...args)=>detailed?sweep(...args,profile,capFaces,rings,capBoundary):sweep(...args,reduced,coarseCaps,coarseRings,coarseEdges);
   const row=5-r,code=codes[row][16+col],n=Math.min(+code[0],+code[1])+1,id='Bay '+(17+col)+' / tier '+(3+r)+' · '+code,left=col*pitch;
   for(const [i,d] of [[0,-.10],[1,-.122]])b(i?'backing':'panel',id,i?'Interior insulating-glass lite':'Solarban 90 Starphire exterior lite',glassSpec,left+pitch/2,(r+.5)*story,d,pitch-.0485,story-.064,.006,i?'#b2c7cc':glass);
   const spacer=s('estimated','Sealed cavity of the modeled IGU. Spacer material and sightline are unpublished.',vit);
   for(const x of [left+.03,left+pitch-.03])b('joint',id,'IGU edge spacer',spacer,x,(r+.5)*story,-.111,.010,story-.064,.016,rail);
   for(const yy of [r*story+.037,(r+1)*story-.037])b('joint',id,'IGU edge spacer',spacer,left+pitch/2,yy,-.111,pitch-.07,.010,.016,rail);
   for(const x of [left+.013,left+pitch-.013]){
    z.part('support',id,'Split aluminum jamb of unitized curtain wall',extrusion,g=>{
     hollowJamb(g,'Hollow split-jamb extrusion',x,-.182,r*story,(r+1)*story,.0225,.150,.0025,rail);
    });
   }
   for(const yy of [r*story+.016,(r+1)*story-.016])b('joint',id,'Stack transom between prefabricated units',extrusion,left+pitch/2,yy,-.178,pitch-.0485,.032,.158,rail);
   for(let k=0;k<3;k++){
    const t=r*story+k*pitch+.007,h=pitch-.014,idTile=id+' · length '+(k+1);
    for(let j=0;j<n;j++)z.part('finish',idTile+' · fixed '+(j+1),'Hollow ceramic fixed field '+(j+1),solid,g=>specimen(g,'Hollow P2 section · fixed field',left+j*ft,t,.04,h,0,0));
    const asc=+code[1]>+code[0],a=asc?0:90,last=90-a;
    z.part('panel',idTile+' · transition','Transition louver · one part of the 90° twist',sp,g=>specimen(g,'Hollow P2 cross-section along the transition',left+n*ft,t,.04,h,a+(last-a)*k/3,a+(last-a)*(k+1)/3));
    // A lower bearing and a separate upper restraint meet the end faces.
    // Neither fitting cuts a hole in the glass. Kovach shop geometry unavailable.
    const q=s('estimated','Illustrative edge fittings and transom. Exact factory hardware unpublished.',product);
    for(const top of [false,true]){
     const angle=(a+(last-a)*(k+Number(top))/3)*Math.PI/180;
     const yy=top?t+h+.003:t-.003;
     const hardware=id+' · ceramic fittings '+(k+1);
     b('support',hardware,'Ceramic carrier rail',q,left+pitch/2,yy,-.065,pitch-.026,.006,.06,rail);
     for(const u of [left+.013,left+pitch-.013])
      b('support',hardware,'Carrier end shoe',q,u,yy,-.101,.018,.006,.012,rail);
     for(let slot=0;slot<=n;slot++){
      const alpha=slot===n?angle:0,c=Math.cos(alpha),sn=Math.sin(alpha);
      const xx=left+slot*ft+.079*c+.110*sn;
      const end=.04+.104*sn+.038*c;
      b('support',hardware,top?'Ceramic head restraint':'Ceramic bearing clip',q,xx,yy,(end-.035)/2,.083,.006,end+.035,'#957762');
     }
    }
   }
   const mount='Mount/'+id;
   const anchor=s('estimated','Two illustrative jamb brackets land on cast-in plates at the concrete slab. Anchor layout unpublished.',frame);
   for(const sign of [-1,1]){
    const x=left+(sign<0?.013:pitch-.013),y=(r+1)*story-.15;
    b('support',mount,'Unit jamb bracket',anchor,x-sign*.028,y,-.3025,.074,.115,.091,rail);
    b('fixing',mount,'Slab embed plate',anchor,x-sign*.045,y,-.354,.11,.17,.012,rail);
    for(const dy of [-.052,.052])z.part('fixing',mount,'Cast-in anchor',anchor,g=>
     g.tube('Cast-in anchor',[x-sign*.048,y+dy,-.36],[x-sign*.048,y+dy,-.51],.009,rail));
   }
  }
 }
};
