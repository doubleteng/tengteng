import {wall,piercedSlab,blend} from './facade-solid-helpers.js';
const ft=.3048,pitch=5*ft,story=15*ft,L=45*pitch,loft=90*ft,porch=12.1,rc='#b8b2a3',clay='#ae614c',steel='#617982',glass='#8aafbc';
const cores=[[[110,294],[110,258],[209,258],[231,291],[213,297]],[[247,295],[247,262],[328,262],[333,295]],[[348,294],[359,266],[373,266],[405,275],[405,295]],[[433,295],[423,265],[488,248],[503,248],[516,295]],[[539,295],[532,275],[545,258],[620,258],[620,295]],[[659,295],[659,258],[739,258],[739,295]]];
const coord=([x,z])=>[(x-110)*L/655,(z-295)*loft/248];
const apexes=[.097,.294,.493,.694,.893];
function taperedLeg(g,name,a,b){
  const ring=(p,w,d)=>[[p[0]-w,p[1],p[2]-d],[p[0]+w,p[1],p[2]-d],[p[0]+w,p[1],p[2]+d],[p[0]-w,p[1],p[2]+d]];
  const vs=[...ring(a,.24,.30),...ring(b,.50,.47)],fs=[[0,1,2],[0,2,3],[4,6,5],[4,7,6]];
  for(let j=0;j<4;j++){const k=(j+1)%4;fs.push([j,k,k+4],[j,k+4,j+4]);}
  g.mesh(name,vs,fs,rc);
}
function shellCore(g,i,height){
  const ring=cores[i].map(coord);
  for(let n=0;n<ring.length;n++)wall(g,'West cast enclosure · level 7 traced footprint',ring[n],ring[(n+1)%ring.length],0,height,.508,rc);
}
function primary(g){
  const height=9*story;
  const toXZ=([u,v])=>[(u-110)*L/655,v<=543?(v-295)*loft/248:loft+(v-543)*(porch-.25)/(667-543)];
  const rect=(x,y,u,v)=>[[x,y],[u,y],[u,v],[x,v]].map(toXZ);
  // Distinct west stair/service masses. The three spaces marked 18 in the plan
  // are mechanical enclosures, not additional circulation cores.
  for(let c=0;c<6;c++){
    const ring=cores[c].map(coord),mechanical=c>=1&&c<=3;
    if(!mechanical){
      for(let i=0;i<ring.length;i++)wall(g,'West stair/service cast wall · surveyed polygon '+(c+1),ring[i],ring[(i+1)%ring.length],0,height,.508,rc);
    }else{
      for(const tier of [6,7,8]){
        const bottom=tier*story,top=bottom+story;
        for(let i=0;i<ring.length-1;i++)wall(g,'West mechanical enclosure · upper-level cast return',ring[i],ring[i+1],bottom,top,.24,'#a6a799');
      }
    }
  }
  const eastShafts=[rect(438,546,475,594),rect(478,547,505,593),rect(542,547,571,593)];
  for(const [j,ring] of eastShafts.entries()){
    for(let i=0;i<4;i++){
      const a=ring[i],b=ring[(i+1)%4];
      if((j===1&&i===1)||(j===2&&i===3)||j===0&&i===2){
        for(const [s,t] of [[0,.16],[.43,.57],[.82,1]])wall(g,'Elevator or stair core · opening toward lobby',blend(a,b,s),blend(a,b,t),0,height,.30,rc);
      }else wall(g,j===0?'East concrete stair enclosure at elevator lobby':'Concrete elevator shaft bank '+j,a,b,0,height,.32,rc);
    }
    if(j>0)wall(g,'Middle wall separating two elevator hoistways',blend(ring[0],ring[3],.50),blend(ring[1],ring[2],.50),0,height,.20,rc);
  }
  // JAMA specifies a 25 ft module independently of the service wall stations.
  const girderX=Array.from({length:10},(_,i)=>i*25*ft);
  const loftRing=[[0,0],[L,0],[L,loft],[0,loft]];
  const regularPorch=[[0,loft],[L,loft],[L,loft+porch-.25],[0,loft+porch-.25]];
  const level7=[[110,543],[765,543],[765,550],[719,550],[719,614],[693,614],[693,667],[261,667],[261,665],[110,665]].map(toXZ);
  const westMarks=[110,190,251,329,350,405,471,540,615,684,749].map(u=>toXZ([u,295])[0]);
  const eastMarks=[111,159,193,254,332,392,441,507,572,613,676,757].map(u=>toXZ([u,543])[0]);
  for(const x of westMarks)g.box('West loft bearing visible in level-7 plan',[x,height/2,-.08],[.46,height,.46],rc);
  for(const x of eastMarks)g.box('East porch / steel-loft bearing line',[x,(height+2*story)/2,loft+.12],[.52,height-2*story,.56],rc);
  for(const t of apexes)for(const sign of [-1,1])taperedLeg(g,'Two-storey V-column · cast concrete',[L*t,0,loft+porch-1.5],[L*(t+sign*.068),2*story,loft+porch-.20]);
  for(let floor=1;floor<=9;floor++){
    const y=floor*story;
    if(floor<9)piercedSlab(g,'Composite teaching-loft slab · 8 in + 3 in poured topping',[loftRing],y-11*.0254,11*.0254,'#abb7b4');
    if(floor>=2){
      const outside=floor===6?level7:regularPorch;
      const rings=floor===9?[outside]:[outside,...eastShafts];
      piercedSlab(g,floor===6?'Level 7 east porch · balcony cut and three shaft openings':'East porch floor · persistent elevator and stair penetrations',rings,y-.32,.32,rc);
      g.beam('East concrete edge beam linking girder seats',[0,y-.44,loft],[L,y-.44,loft],.41,.50,rc);
    }
    g.beam('West concrete receiving beam across service cores',[0,y-.43,0],[L,y-.43,0],.46,.52,rc);
    if(floor===1)g.beam('Loft receiver at Forum edge · assumed section',[0,y-.44,loft],[L,y-.44,loft],.41,.50,rc);
    if(floor<9)for(const x of girderX){
      const center=y-11*.0254-.30;
      g.wideFlange('90 ft plate girder · 25 ft centres',[x,center,0],[x,center,loft],.30,.60,.017,.026,'#657a7e');
    }
  }
  sawtooth(g,false);
}
// The western photograph records the repeating profile. Truss webs, roof
// rise and end conditions are proportional, not shop-drawing dimensions.
function sawtooth(g,skin){
 const base=story*9, pitch=L/5, rise=1.85;
 for(let j=0;j<5;j++){
  const a=j*pitch,b=a+pitch;
  if(skin){
   g.plate('Pitched roof deck',[[a,base+rise,0],[b,base+.32,0],[b,base+.32,loft],[a,base+rise,loft]],[0,.10,0],'#a5a99f');
   g.box('Vertical clerestory glazing',[a,base+(rise+.32)/2,loft/2],[.045,rise-.32,loft],glass);
   continue;
  }
  for(const [top,depth] of [[rise,.21],[-.25,.23]]){
   g.wideFlange('Long-span roof truss chord · section indicative',[a,base+top,0],[a,base+top,loft],.19,depth,.013,.019,steel);
  }
  for(let i=0;i<=8;i++){
   const z=i*loft/8;
   g.beam('Roof truss vertical · illustrative web',[a,base-.25,z],[a,base+rise,z],.11,.11,steel);
   if(i<8)g.beam('Roof truss web · indicative triangulation',[a,base+(i%2?rise:-.25),z],[a,base+(i%2?-.25:rise),z+loft/8],.105,.105,steel);
   g.beam('Roof slope between truss lines',[a,base+rise-.12,z],[b,base+.2,z],.12,.24,steel);
  }
 }
 if(!skin){
  g.beam('Roof edge chord at last sawtooth',[L,base+.16,0],[L,base+.16,loft],.24,.32,steel);
  for(const z of [0,loft])g.beam('End bearing at roof edge',[L,base-.25,z],[L,base,z],.24,.24,steel);
 }
}
function fin(g,name,x,y,z,h,width,a,b,shade){
  const vertices=[],faces=[],N=8;
  for(let k=0;k<=N;k++){
    const angle=(a+(b-a)*k/N)*Math.PI/180;
    for(const [u,v] of [[0,0],[width,0],[width,.032],[0,.032]])vertices.push([x+u*Math.cos(angle)-v*Math.sin(angle),y+k*h/N,z+u*Math.sin(angle)+v*Math.cos(angle)]);
    if(k)for(let j=0;j<4;j++){const s=(k-1)*4+j,t=(k-1)*4+(j+1)%4;faces.push([s,t,t+4],[s,t+4,s+4]);}
  }
  faces.push([0,2,1],[0,3,2],[N*4,N*4+1,N*4+2],[N*4,N*4+2,N*4+3]);
  g.mesh(name,vertices,faces,shade);
}
function module(g,code,x,y,z,zone,local=false){
  const hi=Number(code[0]),lo=Number(code[1]),solid=(Math.min(hi,lo)+1)*ft, a=lo>hi?0:90,b=90-a;
  g.box('Insulating glass inside unitized curtain wall',[x+pitch/2,y+story/2,z-.12],[pitch-.016,story-.025,.028],zone?'#488da0':glass);
  for(let n=0;n<(local?3:1);n++){
    const h=story/(local?3:1),r=local?n/3:0;
    g.box('Fixed terra-cotta field',[x+solid/2,y+(n+.5)*h,z],[solid-.016,h-.012,.07],zone?'#c67e57':'#b26750');
    fin(g,'Twisted edge · transition '+code,x+solid,y+n*h+.005,z+.035,h-.010,ft,a+(b-a)*r,local?a+(b-a)*(r+1/3):b,zone?'#ac5345':clay);
  }
}
function envelope(g,zone){
  const front=loft+porch;
  const base=story;
  for(let r=0;r<8;r++)for(let c=0;c<45;c++)module(g,codes[r][c],pitch*c,base+(7-r)*story,front,zone,true);
  const h=9*story;
  // Mechanical rooms above the stair towers must not become full-height cores.
  for(const i of [0,4,5])shellCore(g,i,h);
  for(const [a,b] of [[209,539],[620,659],[739,765]]){
    const x0=coord([a,295])[0],x1=coord([b,295])[0];
    for(let r=0;r<6;r++)g.box('West infill between service masses · extent indicative',[(x0+x1)/2,story*(r+.5),-.28],[x1-x0,story-.035,.055],glass);
  }
  for(let n=0;n<9;n++){
    for(const [x,s] of [[0,-1],[L,1]]){
      g.box(s===1?'North glazed elevation':'South fritted glazing',[x,n*story+story*.55,front/2],[.041,story*.79,front],zone?'#79abb7':glass);
      g.box('Recessed metal spandrel',[x-s*.14,n*story+.19,front/2],[.065,.38,front],steel);
      if(s<0)g.box('Projecting south solar shade',[x-.25,n*story+story*.91,front/2],[.52,.08,front],girtColor);
    }
  }
  g.box('Recessed Forum glazing',[L/2,base*.48,front-2.0],[L,base*.96,.04],glass);
  for(const t of apexes)for(const sign of [-1,1])taperedLeg(g,'Porch support · five V-column pairs',[L*t,0,front-1.5],[L*(t+sign*.068),2*story,front-.20]);
  sawtooth(g,true);
}
const girtColor='#6b7b7c';
function cut(g,v){
  if(v===3){module(g,'12',0,0,0,false,true);module(g,'23',pitch,0,0,false,true);return;}
  const offset=v===4?.32:0;
  const rings=p2.map(r=>r.map(([u,w])=>[(u-76)*(11.625*.0254)/410,(265-w)*(11.625*.0254)/410+offset]));
  piercedSlab(g,'Boston Valley P2 · actual hollow extrusion',rings,0,.68,clay);
  g.box('Solarban 90 Starphire · exterior lite',[.39,.33,-.13-offset],[.76,.66,.006],glass);
  g.box('Inner lite · insulating glass unit',[.39,.33,-.155-2*offset],[.76,.66,.006],'#a6c4c7');
  if(v===5){
    g.box('Unitized curtain-wall mullion · envelope of profile',[0,.37,-.23],[.055,.85,.15],steel);
    g.box('Unitized curtain-wall transom',[.39,0,-.23],[.81,.065,.15],steel);
    g.box('Cast concrete porch floor edge',[.39,.0,-.70],[.93,.16,.66],rc);
  }
}
export default{title:'Health Sciences Innovation Building',architect:'CO Architects with Swaim Associates',system:'Twisted terra-cotta fins on a unitized curtain wall',
sources:[{label:'Baker / ACI · five V-columns, west cores and 90 ft steel girders',url:'https://aciexcellence.secure-platform.com/a/gallery/rounds/79/details/5103'},{label:'CO Architects · 5 ft modules and east elevation design matrix',url:'https://coarchitects.com/news/p/the-making-of-an-undulating-terracotta-facade/'},{label:'Boston Valley · P2 dimensioned section and fabrication',url:'https://static1.squarespace.com/static/5d14eae46f8add00017cf2fc/t/60e75a8f93a9c20ad2723b91/1625774745473/BVTC-University-of-Arizona-CaseStudy_Digital.pdf'},{label:'Vitro · orientation-specific facade construction',url:'https://projects.vitroglazings.com/university-of-arizona-health-sciences-innovation-building-hsib'},{label:'CO Architects · level 7 plan and scale',url:'https://drive.google.com/file/d/1N_Q1QuU_4NLZk2oHAmXkyVAwu8XYzMy8/view'},{label:'MWG · 20 in shear walls and two-storey V columns',url:'https://www.mwgstructural.com/portfolio-items/university-of-arizona-health-sciences-innovation-building/'}],
views:[{title:'Concrete porch and column-free steel loft',source:0,note:'The level 7 plan distinguishes western mechanical rooms from circulation, and cuts the eastern stair, four lift shafts and edge void out of the porch. Concrete receivers support the 90 ft steel loft. The individual girder sections, other non-typical openings and foundations remain unresolved.'},{title:'Four orientation-specific elevations',source:3,note:'The eastern porch, concrete western service cores and glazed ends follow the project drawings. East module widths follow the design matrix. Final module revisions, end mullion spacing and clerestory dimensions remain unresolved.'},{title:'Shading by orientation',source:1,note:'Program changes tune how much of each east bay exposes glass. West service spaces create deep concrete recesses; the glazed south elevation carries horizontal shading.'},{title:'Two adjoining unitized bays',source:1,note:'The five-foot modules sit side by side. Three nominal 60-inch ceramic lengths make one storey. The end fin rotates in stages while its edge meets the next module.'},{title:'Hollow ceramic and insulated glass',source:2,note:'P2 is traced from the manufacturer’s dimensioned profile, including the hollow webs. The cut separates it from the insulating glazing behind. The glass manufacturer identifies Solarban 90 Starphire.'},{title:'Porch edge and custom facade system',source:2,note:'The clay attaches to the unitized curtain wall at the concrete porch. The custom cleat geometry and slab-anchor schedule have not been published. These interfaces are left open; the mullion shows its envelope.'}],
build(g,v){if(v===0)primary(g);else if(v<3)envelope(g,v===2);else cut(g,v);}
};

export const p2=[[[76,207.0],[78,198.0],[80,190.0],[82,181.0],[84,172.0],[86,164.0],[88,156.0],[90,148.0],[92,140.0],[94,132.0],[96,124.0],[98,116.0],[100,108.0],[102,102.0],[104,98.0],[106,95.0],[108,93.0],[110,92.0],[112,90.0],[114,89.0],[116,86.0],[118,86.0],[120,86.0],[122,86.0],[124,86.0],[126,86.0],[128,86.0],[130,86.0],[132,87.0],[134,87.0],[136,88.0],[138,89.0],[140,90.0],[142,91.0],[144,93.0],[146,95.0],[148,97.0],[150,101.0],[152,109.0],[154,118.0],[156,126.0],[158,133.0],[160,140.0],[162,147.0],[164,153.0],[166,159.0],[168,164.0],[170,168.0],[172,171.0],[174,174.0],[176,177.0],[178,180.0],[180,182.0],[182,184.0],[184,186.0],[186,188.0],[188,190.0],[190,192.0],[192,193.0],[194,195.0],[196,196.0],[198,197.0],[200,199.0],[202,200.0],[204,201.0],[206,202.0],[208,203.0],[210,204.0],[212,204.0],[214,205.0],[216,206.0],[218,206.0],[220,207.0],[222,207.0],[224,208.0],[226,208.0],[228,208.0],[230,209.0],[232,209.0],[234,209.0],[236,209.0],[238,209.0],[240,209.0],[242,209.0],[244,209.0],[246,209.0],[248,209.0],[250,208.0],[252,208.0],[254,208.0],[256,207.0],[258,207.0],[260,206.0],[262,206.0],[264,205.0],[266,204.0],[268,204.0],[270,203.0],[272,202.0],[274,201.0],[276,200.0],[278,199.0],[280,198.0],[282,196.0],[284,195.0],[286,193.0],[288,192.0],[290,190.0],[292,188.0],[294,187.0],[296,185.0],[298,182.0],[300,180.0],[302,177.0],[304,174.0],[306,172.0],[308,170.0],[310,168.0],[312,167.0],[314,166.0],[316,166.0],[318,165.0],[320,165.0],[322,165.0],[324,165.0],[326,165.0],[328,166.0],[330,167.0],[332,168.0],[334,170.0],[336,172.0],[338,175.0],[340,177.0],[342,180.0],[344,182.0],[346,184.0],[348,186.0],[350,188.0],[352,190.0],[354,192.0],[356,193.0],[358,195.0],[360,196.0],[362,197.0],[364,199.0],[366,200.0],[368,201.0],[370,202.0],[372,203.0],[374,204.0],[376,204.0],[378,205.0],[380,206.0],[382,206.0],[384,207.0],[386,207.0],[388,208.0],[390,208.0],[392,208.0],[394,209.0],[396,209.0],[398,209.0],[400,209.0],[402,209.0],[404,209.0],[406,209.0],[408,209.0],[410,209.0],[412,209.0],[414,209.0],[416,209.0],[418,209.0],[420,209.0],[422,209.0],[424,209.0],[426,209.0],[428,209.0],[430,209.0],[432,209.0],[434,209.0],[436,209.0],[438,209.0],[440,209.0],[442,209.0],[444,209.0],[446,209.0],[448,209.0],[450,209.0],[452,209.0],[454,209.0],[456,209.0],[458,209.0],[460,209.0],[462,209.0],[464,209.0],[466,209.0],[468,209.0],[470,209.0],[472,209.0],[474,209.0],[476,209.0],[478,209.0],[480,209.0],[482,209.0],[484,210.0],[486,212],[486,227],[483,230],[434,230],[432,233],[432,242],[434,245],[448,245],[450,247],[450,262],[448,265],[79,265],[76,262]],[[94,209.0],[96,201.0],[98,195.6],[100,184.0],[102,176.0],[104,168.0],[106,160.0],[108,152.0],[110,144.0],[112,136.0],[114,127.0],[116,118.0],[118,110.0],[120,108.0],[122,106.0],[124,105.0],[126,105.0],[128,105.0],[130,106.0],[132,107.0],[134,110.0],[136,117.0],[138,125.0],[140,134.0],[142,142.0],[144,149.0],[146,155.0],[148,162.0],[150,166.0],[152,171.0],[154,175.0],[156,179.0],[158,182.0],[160,186.0],[162,188.0],[164,191.0],[166,193.0],[168,195.0],[170,198.0],[172,199.0],[174,201.0],[176,203.0],[178,205.0],[180,207.0],[182,208.0],[184,209.0],[184,214],[94,214]],[[294,209.0],[296,208.0],[298,207.0],[300,205.0],[302,203.0],[304,201.0],[306,200.0],[308,197.0],[310,195.0],[312,193.0],[314,191.0],[316,188.0],[318,185.0],[320,183.0],[322,183.0],[324,185.0],[326,188.0],[328,190.0],[330,193.0],[332,195.0],[334,197.0],[336,199.0],[338,201.0],[340,203.0],[342,205.0],[344,206.0],[346,208.0],[348,209.0],[348,214],[294,214]],[[95,230],[133,230],[135,232],[135,245],[133,247],[95,247],[93,245],[93,232]],[[151,230],[189,230],[191,232],[191,245],[189,247],[151,247],[149,245],[149,232]],[[207,230],[245,230],[247,232],[247,245],[245,247],[207,247],[205,245],[205,232]],[[263,230],[301,230],[303,232],[303,245],[301,247],[263,247],[261,245],[261,232]],[[319,230],[356,230],[358,232],[358,245],[356,247],[319,247],[317,245],[317,232]],[[374,230],[412,230],[414,232],[414,245],[412,247],[374,247],[372,245],[372,232]]];
export const codes=[["23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","23","12","21"],["32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","12"],["23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23"],["32","21","32","21","32","21","32","21","32","21","32","21","32","21","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32","23","32"],["21","10","21","10","21","10","21","10","21","10","21","12","21","12","21","32","21","32","21","32","21","32","21","32","21","32","21","32","21","32","21","32","21","32","21","32","21","32","23","32","23","32","23","32","21"],["12","01","12","01","12","01","12","01","12","01","10","21","10","21","10","21","10","21","10","21","10","21","10","21","10","21","10","21","10","21","10","21","10","21","12","21","12","21","32","21","32","21","32","21","12"],["21","10","21","10","21","10","21","10","21","10","01","10","01","10","01","12","01","12","01","12","01","12","01","12","01","12","01","12","01","12","01","12","01","12","21","10","21","10","21","10","21","10","21","10","21"],["10","01","10","01","10","01","10","01","10","01","10","01","10","01","10","21","10","21","10","21","10","21","10","21","10","21","10","21","10","21","10","21","10","21","10","01","10","01","12","01","12","01","12","01","10"]];
