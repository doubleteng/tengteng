const copper=['#a6654a','#aa6d50','#915a49','#ae7758','#975c40'], steel='#515955', roof='#adb0a5',glass='#88acaf';
const unit=6.096/46, H=5.29;
const coords=(x,z)=>[(x-222)*unit,(z-96)*unit];
const ground=[[334,96],[554,96],[554,170],[628,170],[628,244],[554,244],[554,317],[591,317],[591,527],[480,527],[480,465],[443,465],[443,427],[370,427],[370,465],[295,465],[295,427],[258,427],[258,390],[222,390],[222,317],[258,317],[258,244],[222,244],[222,170],[258,170],[258,132],[334,132]];
const upper=[[222,96],[591,96],[591,170],[628,170],[628,244],[591,244],[591,465],[443,465],[443,427],[370,427],[370,465],[205,465],[205,428],[222,428]];
const singleStorey=[[480,465],[591,465],[591,527],[480,527]];
const wells=[[296,170,332,206],[480,193,516,229],[296,332,332,369],[458,354,496,391]];
// These grey stair wells sit beside occupied landings. The hatched entry shades have no floor.
const stairs=[[222,244,259,317],[259,244,278,296],[307,299,333,317],[480,244,501,297],[481,298,554,317],[554,244,591,317],[370,355,390,395],[392,408,442,427]];
// Roof plan, checked in the SE and NE elevations. The fifth low monitor
// lights an occupied room, so there are still only four upper-floor voids.
const lanterns=[[296,170,369,244,5.25],[443,170,516,244,2.62],[296,318,369,391,2.62],[443,318,516,391,5.25],[517,390,591,465,2.62],[369,244,443,318,2.62]];
const roofOpenings=[...lanterns.slice(0,5),[554,244,591,317],[222,244,259,317]];
function interior(x,z,poly){
 let yes=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [a,b]=poly[i],[u,v]=poly[j];
   if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes;
 }
 return yes;
}
function rectDeck(g,name,outline,holes,h,depth,color){
 const xs=[...new Set([...outline.map(p=>p[0]),...holes.flatMap(q=>[q[0],q[2]])])].sort((a,b)=>a-b);
 const zs=[...new Set([...outline.map(p=>p[1]),...holes.flatMap(q=>[q[1],q[3]])])].sort((a,b)=>a-b);
 for(let j=1;j<zs.length;j++){
  const z0=zs[j-1],z1=zs[j],midz=(z0+z1)/2;let start=null;
  for(let i=1;i<xs.length;i++){
    const x0=xs[i-1],x1=xs[i],midx=(x0+x1)/2;
    const yes=interior(midx,midz,outline)&&!holes.some(([a,b,c,d])=>midx>a&&midx<c&&midz>b&&midz<d);
    if(yes&&start===null)start=x0;
    if(start!==null&&(!yes||i===xs.length-1)){
      const end=yes?x1:x0;const [x,z]=coords((start+end)/2,midz);
      g.box(name,[x,h,z],[(end-start)*unit,depth,(z1-z0)*unit],color);start=null;
    }
  }
 }
}
function steelGrid(g,outline,openings,y){
 const extent=[205,628,96,465];
 const inside=(x,z)=>interior(x,z,outline)&&!openings.some(([a,b,c,d])=>a<x&&x<c&&b<z&&z<d);
 function frameLine(horizontal,station,cut0,cut1,name){
   const all=[cut0,cut1,...outline.map(p=>p[horizontal?0:1]),...openings.flatMap(r=>horizontal?[r[0],r[2]]:[r[1],r[3]])];
   const stops=[...new Set(all.filter(v=>v>=cut0&&v<=cut1))].sort((a,b)=>a-b);
   let start=null;
   for(let i=1;i<stops.length;i++){
    const mid=(stops[i-1]+stops[i])/2;
    const solid=[-.14,.14].some(d=>horizontal?inside(mid,station+d):inside(station+d,mid));
    if(solid&&start==null)start=stops[i-1];
    if(start!=null&&(!solid||i===stops.length-1)){
     const end=solid?stops[i]:stops[i-1];
     const [a,b]=horizontal?coords(start,station):coords(station,start);
     const [u,v]=horizontal?coords(end,station):coords(station,end);
     if(end>start)g.wideFlange(name,[a,y,b],[u,y,v],.18,.28,.008,.012,steel);
     start=null;
    }
   }
 }
 for(const x of [222,296,370,443,517,591])frameLine(false,x,extent[2],extent[3],'Grid-line floor or roof girder · proportional steel section');
 for(const z of [96,170,244,317,390,465])frameLine(true,z,extent[0],extent[1],'Transverse steel beam on recorded plan axis');
 for(const [x0,z0,x1,z1] of openings){
  for(const x of [x0,x1])if(![222,296,370,443,517,591].includes(x))frameLine(false,x,z0,z1,'Steel opening trimmer around stair or light well');
  for(const z of [z0,z1])if(![96,170,244,317,390,465].includes(z))frameLine(true,z,x0,x1,'Steel opening header around stair or light well');
 }
}
function framing(g){
 rectDeck(g,'Ground slab · stepped footprint',ground,[],0,.19,'#b7b6a9');
 rectDeck(g,'Roof deck of the projecting one-storey hall',singleStorey,[],H,.24,roof);
 rectDeck(g,'Upper floor · stairs and light wells',upper,[...wells,...stairs],H,.27,'#b4b1a6');
 rectDeck(g,'Roof plate around five daylight wells and beneath central mechanical room',upper,roofOpenings,2*H,.19,roof);
 steelGrid(g,upper,[...wells,...stairs],H-.27/2-.14);
 steelGrid(g,upper,roofOpenings,2*H-.19/2-.14);
 for(const [x0,z0,x1,z1,extra] of lanterns){
   const [a,b]=coords(x0,z0),[u,v]=coords(x1,z1);
   const h=2*H+extra,w=u-a,d=v-b;
   g.box(x0===369?'Opaque roof of central mechanical room':'Roof of raised daylight monitor',[(u+a)/2,h,(b+v)/2],[w,.17,d],roof);
   const corners=[[a,b],[u,b],[u,v],[a,v]];
   for(const [j,[x,z]] of corners.entries()){
     const [x2,z2]=corners[(j+1)%4];
     g.box('Monitor corner framing · axis',[x,2*H+extra/2,z],[.11,extra,.11],steel);
     g.beam('Monitor head framing beneath roof cap · section proportional',[x,h-.14,z],[x2,h-.14,z2],.13,.16,steel);
   }
 }
 for(const [x,z] of [[296,170],[296,244],[296,317],[296,390],[517,170],[517,390],[443,96],[370,96],[296,96],[222,96],[222,390],[370,465],[517,465],[222,465],[222,170],[222,244],[259,244],[370,244],[443,244],[517,244],[554,244],[222,317],[259,317],[370,317],[443,317],[517,317],[554,317],[517,96],[591,170],[591,317],[370,390],[443,390],[591,390],[591,465],[370,170],[443,170]]){
   const [u,v]=coords(x,z);g.box('Steel support · plan axis, section unresolved',[u,H,v],[.24,H*2,.24],steel);
 }
}
function skinBetween(g,p,q,low,high,role,col,deep=0){
 const [a,b]=coords(...p),[u,v]=coords(...q),len=Math.hypot(a-u,b-v);
 if(len<.001)return;
 const n=[(v-b)/len,0,(a-u)/len],diff=[n[0]*.042,0,n[2]*.042];
 const at=(x,y,z)=>[x+deep*n[0],y,z+deep*n[2]];
 g.plate(role,[at(a,low,b),at(u,low,v),at(u,high,v),at(a,high,b)],diff,col);
}
function ring(g,poly,low,high,zones,isUpper){
 const wlist=[3,5,2,7,4,3,8,2,4,6,3,7];
 for(let i=0;i<poly.length;i++){
 let p=poly[i];const q=poly[(i+1)%poly.length];
 if(isUpper&&p[0]===591&&p[1]===244&&q[1]===465){
   // The entrance photograph records a copper screen in front of the recessed glazing.
   const spans=[[319,329],[356,386],[422,467],[468,485],[486,499],[500,536],[536,556],[557,569],[590,603],[629,651],[652,671],[699,710],[710,729],[746,766],[766,786],[797,815],[816,825]];
   const z=pixel=>317-(pixel-292)*73/550;
   for(const [j,[a,b]] of spans.entries())
     skinBetween(g,[591,z(a)],[591,z(b)],H,2*H,'Folded entrance screen plank',zones?'#b37550':copper[j%5]);
   skinBetween(g,[591,244],[591,317],2*H-.40,2*H-.245,'Entrance screen head rail',steel,-.10);
   p=[591,317];
 }
 const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);
 const midx=(p[0]+q[0])/2,midz=(p[1]+q[1])/2;
 const entry=!isUpper&&((midx<279&&midz>243&&midz<318)||(midx>535&&midz>243&&midz<318)||(midz>426&&midx>369&&midx<445));
 const insetGlazing=(isUpper&&((midx>588&&midz>244&&midz<318)||(midx<225&&midz>240&&midz<318)))||(!isUpper&&midz>500);
 const at=t=>[p[0]+dx*t,p[1]+dz*t];
 if(entry||insetGlazing){
  skinBetween(g,p,q,low,high,'Recessed curtain wall',zones?'#438d9a':glass);
  for(let j=0;j<len;j+=10)skinBetween(g,at(j/len),at(Math.min(j+.7,len)/len),low,high,'Curtain-wall mullion',steel,.055);
  continue;
 }
 let start=0,j=0;
 while(start<len){
   const w=wlist[(j+i)%wlist.length],end=Math.min(start+w,len);
   const slit=(j+i)%7===1||((j+2*i)%13===5);
   skinBetween(g,at(start/len),at(Math.max(start+.02,end-.13)/len),low,high,slit?'Narrow glazed interstice':'Bent copper rainscreen plank',slit?(zones?'#438d9a':glass):(zones?'#b37550':copper[(j+i)%5]),slit?-.08:0);
   start=end;j++;
 }
 }
}
function envelope(g,zones){
 ring(g,ground,0,H,zones,false);ring(g,upper,H,2*H,zones,true);
 rectDeck(g,'Low roof over the projecting hall',singleStorey,[],H+.10,.12,roof);
 rectDeck(g,'Roof between lanterns',upper,roofOpenings,2*H,.16,roof);
 for(const [a,b,c,d,extra] of lanterns){
   const points=[[a,b],[c,b],[c,d],[a,d]];
   for(let i=0;i<4;i++){
     const p=points[i],q=points[(i+1)%4];
     if(a===369){skinBetween(g,p,q,2*H,2*H+extra,'Opaque wall of central rooftop mechanical room',zones?'#a98a64':'#a49a86');continue;}
     skinBetween(g,p,q,2*H,2*H+extra,'Glazed daylight lantern',zones?'#74b7ba':'#a3c4bf');
     for(let j=0;j<8;j++){
       const t=j/8,v=(j+.08)/8;
       skinBetween(g,[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],[p[0]+(q[0]-p[0])*v,p[1]+(q[1]-p[1])*v],2*H,2*H+extra,'Monitor mullion',steel,.02);
     }
   }
   rectDeck(g,'Monitor cap',points,[],2*H+extra,.15,roof);
 }
}
function plank(g,name,x,w,y,h,z,col){
 g.box(name,[x+w/2,y+h/2,z],[w,h,.005],col);
 for(const xx of [x,x+w])g.box('Folded side return · depth proportional',[xx,y+h/2,z-.043],[.005,h,.09],col);
}
function local(g,v){
 if(v===3){
  let x=0;for(const [j,w] of [.27,.12,.46,.19,.34].entries()){
   plank(g,'Bent copper plank · varying face width',x,w,.02,1.7,0,copper[j]);x+=w+.022;
  }return;
 }
 if(v===4){
  for(const [x,w] of [[0,.28],[.55,.16],[.85,.37]])plank(g,'Copper shading plank in open screen',x,w,0,2.0,.18,copper[0]);
  g.box('Glazing at occupied enclosure beyond copper',[.61,1.03,-.36],[1.30,2.06,.025],glass);
  for(const x of [-.045,.61,1.265])g.box('Curtain-wall mullion',[x,1.03,-.34],[.038,2.06,.09],steel);
  return;
 }
 plank(g,'Copper face at edge of occupied floor',0,.48,0,1.85,0,copper[2]);
 plank(g,'Neighbouring copper face',.50,.32,0,1.85,0,copper[0]);
 g.box('Steel perimeter support · position schematic',[.5,.91,-.68],[.16,1.85,.17],steel);
 g.box('Floor at perimeter · sectional cut',[.5,.3,-.96],[1.03,.16,.72],'#a8aaa2');
 g.box('Enclosed drainage route · diameter and profile unresolved',[.17,.90,-.20],[.083,1.8,.083],'#8e806d');
}
export default{
 title:'South Mountain Community Library',architect:'Richärd + Bauer / Richärd Kennedy Architects',system:'Bent copper rainscreen and glazed daylight monitors',
 sources:[
 {label:'Architect · upper-floor plan',url:'https://drive.google.com/open?id=145C2fauFo9RWE7PP3TS8RqsoDlPp75xL'},
 {label:'Architect · site and roof plan',url:'https://drive.google.com/open?id=1Xq2Lsb4cXMSZ5faH06bbX7bQ3-EmXqi1'},
 {label:'Architect · northwest and southwest elevations',url:'https://drive.google.com/open?id=1fqUR7h18xked-bZHwtxiJ1585KHRZxtE'},
 {label:'Architect · southeast and northeast elevations',url:'https://drive.google.com/open?id=1Ha3q1WII30NnOgcGBSp9PlrEirLR9qze'},
 {label:'Project · weathered copper at the southwest corner',url:'https://drive.google.com/open?id=1HpY9bWEosq49b7k79xosG24muw6Wn0tv'},
 {label:'Architect · drainage, structure and photos',url:'https://www.architectmagazine.com/design/buildings/south-mountain-community-library_o/'},
 {label:'AIA/ALA award · bent-plank rainscreen',url:'https://www.archdaily.com/380125/2013-aia-ala-library-building-awards-announced'},
 {label:'Metal Architecture · steel frame and naturally ventilated skin',url:'https://www.metalarchitecture.com/articles/top-honors-an-architectural-oasis/'}],
 views:[
 {title:'Floor plates and roof monitors',direction:[1,0.8,1.22],note:'Four upper-floor wells and cutbacks around the stairs are traced from the plan. The sections distinguish five glazed monitors from the enclosed central rooftop mechanical room. Steel on the plan axes frames these openings. Beam sizes, bay-by-bay bracing and foundations remain unresolved.',source:0},
 {title:'Copper shell, five lanterns and rooftop plant',direction:[1,0.62,1.52],note:'The two-storey enclosure steps around opposing entries and projecting rooms. Five glazed roof lanterns admit daylight around an opaque mechanical volume. Individual plank widths are proportional to the elevation rhythm.',source:1},
 {title:'Copper, recessed glass and lanterns',direction:[1,0.62,1.52],note:'Copper marks the screened or opaque perimeter, blue the recessed windows and entry glazing, and pale turquoise the monitor glazing. Field boundaries follow the paired elevation sheets.',source:3},
 {title:'Five bent copper planks',direction:[0.82,0.5,1.5],note:'Narrow and broad planks create different shadow lines at the photographed return. The model separates adjacent folds. Joint gaps and fold depths are proportional to the photograph.',source:4},
 {title:'Screen in front of a glazed field',direction:[1.22,0.67,1.4],note:'In the open portion of the facade, separate copper planks shade the glazing behind them. The model isolates this documented condition. Glass makeup, concealed backup and insulation thicknesses are unresolved.',source:4},
 {title:'Rainscreen at a floor edge',direction:[1.35,0.66,1.1],note:'The design account locates the steel frame and concealed drainage behind the naturally ventilated copper skin. Their spacing is illustrative. The published material does not identify the bracket between copper and frame.',source:5}],
 build(g,v){if(v===0)return framing(g);if(v<3)return envelope(g,v===2);local(g,v)}
};
