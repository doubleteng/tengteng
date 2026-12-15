import {bays} from '../cases/pavillon-le-corbusier.js';
const survey='https://www.stadt-zuerich.ch/content/dam/stzh/kultur/Deutsch/Ausschreibung%20Le%20Corbusier/Pavillon%20Le%20Corbusier%20ZH_Bauprojektdokumentation_170323.pdf';
const enamel=survey+'#page=15',frame=survey+'#page=16',elevation='https://drive.google.com/file/d/1QetZQm09jq5GJAja4Qmk8ub1EFt550Ui/view';
const mod=2.38,steel='#485253',carrier='#76817c',rubber='#393f3c';
const makeSpec=(basis,size,source)=>({basis,size,source});
function box(g,n,l,r,b,t,inside,outside,c){
 g.box(n,[(l+r)/2,(b+t)/2,(inside+outside)/2],[r-l,t-b,outside-inside],c);
}
function ring(g,n,a,b,c,d,w,d0,d1,col){
 box(g,n,a,a+w,c,d,d0,d1,col);box(g,n,b-w,b,c,d,d0,d1,col);
 box(g,n,a+w,b-w,c,c+w,d0,d1,col);box(g,n,a+w,b-w,d-w,d,d0,d1,col);
}
function infill(z,id,rect,colour,glazing,axis){
 const [a,b,c,d]=rect,sp=(size)=>makeSpec('estimated',size,enamel);
 const ca=a+.002,cb=b-.002,cc=c+.002,cd=d-.002;
 z.part('support',id,'Metal mounting frame',sp('Original carrier is documented. Estimated 25 mm wide, 1.5 mm sheet, 48 mm deep.'),g=>{
  ring(g,'Carrier outer flange',ca,cb,cc,cd,.025,.003,.0045,carrier);
  ring(g,'Carrier folded edge',ca,cb,cc,cd,.0015,-.044,.003,carrier);
 });
 z.part('joint',id,glazing?'Neoprene glazing channel and lock strip':'Corrugated neoprene at steel-frame contact',sp(glazing?'Rebate approximately 23 mm. Nylon lock-strip diameter approximately 5 mm.':'Estimated 8 mm perimeter gasket. Three compressed ribs represent the surveyed corrugated neoprene.'),g=>{
  if(glazing){
   ring(g,'Glazing channel body',a+.012,b-.012,c+.012,d-.012,.025,.0045,.032,rubber);
   ring(g,'Nylon lock strip',a+.023,b-.023,c+.023,d-.023,.005,.032,.035,'#727a73');
  }else for(const q of [-.021,-.010,.001])ring(g,'Seal rib between carrier and steel',a,b,c,d,.003,q-.002,q+.002,rubber);
 });
 z.part('fixing',id,'Carrier screws to the steel opening',sp('Screwed installation confirmed. Approximate 5 mm shanks and illustrative fixing positions.'),g=>{
  for(const [x,sign] of [[a,1],[b,-1]])for(const frac of [.2,.8]){
   // Stagger opposing fixings and screws arriving from the return wall.
   const v=c+(d-c)*frac+sign*.009+(axis==='z'?.042:0);
   g.tube('Carrier-to-frame screw at edge',[x+sign*.0038,v,-.015],[x-sign*(Math.abs(x-.06)<.0001||Math.abs((x+.06)/1.19-Math.round((x+.06)/1.19))<.0001?.059:.014),v,-.015],.0025,steel);
  }
 });
 if(glazing){
  z.part('panel',id,'Insulating glass in a separate carrier',makeSpec('drawing','6 mm glass + 12 mm insulating space + 6 mm glass.',enamel),g=>{
   for(const d0 of [.008,.026])box(g,'Glass lite',a+.037,b-.037,c+.037,d-.037,d0,d0+.006,'#98b8c0');
   ring(g,'Insulating glass perimeter spacer',a+.037,b-.037,c+.037,d-.037,.009,.014,.026,carrier);
  });return;
 }
 z.part('panel',id,'Factory-enamelled steel pan with turned edges',sp('Double-sided enamelled steel confirmed. Estimated 1.5 mm base sheet and 32 mm return. Coloured surface follows the elevation.'),g=>{
  box(g,'Enamelled pan',a+.005,b-.005,c+.005,d-.005,.0335,.035,colour);
  ring(g,'Pan fixing lip',a+.0065,b-.0065,c+.0065,d-.0065,.017,.0045,.006,colour);
  ring(g,'Returned edge of enamel pan',a+.005,b-.005,c+.005,d-.005,.0015,.0045,.0335,colour);
 });
 z.part('joint',id,'Seal between pan flange and carrier',sp('Sealed external joint is recorded. The 4 mm seal section is approximate.'),g=>ring(g,'Outer seal',a+.0065,b-.0065,c+.0065,d-.0065,.0025,.006,.0085,rubber));
 z.part('backing',id,'Bituminous primer and rigid acoustic backing',sp('Rigid panel and bituminous primer are documented. Estimated 12 mm board and 0.5 mm primer.'),g=>{
  box(g,'Bituminous primer',a+.011,b-.011,c+.011,d-.011,.033,.0335,'#645f51');
  box(g,'Rigid acoustic backing panel',a+.011,b-.011,c+.011,d-.011,.021,.033,'#baa17b');
 });
 z.part('backing',id,'Insulation packed into pan cavity',makeSpec('drawing','Approximately 40 mm measured. The survey leaves its chemical composition open.',enamel),g=>box(g,'Insulating core',a+.03,b-.03,c+.03,d-.03,-.019,.021,'#d6bf80'));
 z.part('backing',id,'Interior vapour-control sheet',sp('Polyethylene sheet recorded. The displayed thickness is 0.2 mm.'),g=>box(g,'Polyethylene vapour barrier',ca+.002,cb-.002,cc+.002,cd-.002,-.0192,-.019,'#70928d'));
 z.part('finish',id,'Site-installed oak-veneered particleboard',sp('Internal screwed lining is documented. Board thickness estimated at 19 mm.'),g=>box(g,'Oak-veneered particleboard',ca+.002,cb-.002,cc+.002,cd-.002,-.0382,-.0192,'#b79066'));
 z.part('fixing',id,'Screws join pan return and carrier',sp('Returned sheet screwed to mounting frame at factory. Approximate 4.5 mm shanks.'),g=>{
  for(const x of [a+.016,b-.016])for(const v of [c+.14,d-.14])
   g.tube('Pan-to-carrier screw',[x,v,.0085],[x,v,-.004],.00225,steel);
 });
}
export default {singleSource:true,
 captions:{3:'A separate perimeter carrier receives each enamel pan. The corrugated neoprene gasket bears against the cruciform steel frame. The visible six-millimetre slit belongs to the frame itself.',4:'The factory unit contains the enamel pan, acoustic backing, approximately 40 mm of insulation and a vapour barrier. The installers add the oak-veneered inner board after fastening the unit.',5:'The pan return screws to its carrier. Installation screws fix that carrier into the steel opening across a corrugated neoprene gasket. The installation screws are staggered at corners. Four angles form the receiving post.'},
 principal:name=>name.startsWith('Poolside ·'),
 label:'Poolside wall · west three modules', origin:[0,0,0],along:[1,0],outward:[0,-1],
 extent:[0,3*mod,0,2*mod],skin:[-.05,.068],focus:[2.38,3.55],detail:[1.2,1.25],source:enamel,
 note:'The ground-floor glass and upper coloured pans follow the poolside elevation. Zürich’s conservation survey records the 2.38 m grid, 2.26 m clear modules, 6–12–6 glass, steel angles and original assembly sequence. Secondary profiles and fixing positions are estimated. The oak-veneered lining was screwed on inside after the factory-built panel was installed.',
 build(z){
  let n=0;
  bays((k,axis,ori,[x,z0],width,panels,kind)=>{
   const featured=z0===0&&axis==='x',prefix=featured?'':'face/'+n+'/';n++;
   const locate=([a,h,d])=>axis==='x'?[x+a,h,-z0-ori*d]:[x+ori*d,h,-z0-a];
   const local={part(layer,id,name,spec,draw){
    z.part(layer,prefix+id,name,spec,receiver=>{
     const g=Object.create(receiver);
     g.mesh=(name,v,f,c)=>receiver.mesh(name,v.map(locate),f,c);
     draw(g);
    });
   }};
   const y=k*mod,vertical=panels[0][3]-panels[0][2]>=1;
   const split=vertical?width/2:y+mod/2;
   if(panels.length>1)local.part('support','divider-'+x+'-'+y,'Secondary divider within the steel module',makeSpec('estimated','Estimated 35 × 44 mm steel section.',elevation),g=>{
    if(vertical)box(g,'Intermediate upright',split-.0175,split+.0175,y+.06,y+mod-.06,-.04,.004,steel);
    else box(g,'Intermediate rail',.06,width-.06,split-.0175,split+.0175,-.04,.004,steel);
   });
   const colors={R:'#ba4835',G:'#527e6c',W:'#e5e0d0',Y:'#dfbc35',B:'#394348',C:'#92958f'};
   panels.forEach((data,h)=>{
    const tint=data[4],glass=tint==='T',i=Math.round(x/mod);
    const rect=[.06,width-.06,y+.06,y+mod-.06];
    if(panels.length>1)rect[(vertical?0:2)+(h?0:1)]=split+(h?.0175:-.0175);
    infill(local,(glass?'glass':'enamel')+'-'+i+'-'+h,rect,colors[tint],glass,axis);
   });
  });
 }
};
