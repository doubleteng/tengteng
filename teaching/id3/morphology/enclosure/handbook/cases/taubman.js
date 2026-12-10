import {piercedSlab} from './facade-solid-helpers.js';
const ft=.3048, bay=27*ft, length=10*bay, width=70*ft, roof=44*ft;
const steel='#536b70', girt='#82989b', glass='#91b7c1', foil='#dbded3', face='#b7b4a4';
function frame(g){
  const levels=[14*ft,28.5*ft,roof];
  for(let i=0;i<=10;i++){
    const x=i*bay;
    for(const z of [0,width*.52,width]){
      if(i<10)for(const h of levels)g.beam('Longitudinal steel edge or spine girder',[x,h,z],[x+bay,h,z],.23,.46,steel);
      g.beam('Steel column · course axon grid',[x,i>0&&i<4&&z===width?roof*.5:0,z],[x,roof,z],.28,.28,steel);
    }
    for(const h of levels)g.beam('Transverse primary steel frame',[x,h,0],[x,h,width],.34,.5,steel);
  }
  for(let k=0;k<30;k++)for(const h of levels){
    const x=(k+.5)*9*ft;
    g.beam('Secondary beam · 9 ft planning increment',[x,h-.18,0],[x,h-.18,width],.15,.32,girt);
  }
  for(const h of levels.slice(0,2))g.box('Lab floor · transverse section',[length*.50,h,width*.30],[length,.18,width*.59],'#adb4af');
}
function orb(g){
  // West elevation gives the lateral silhouettes; the orb section gives the inner/outer depth.
  const isos=[[0,480,510,675,732],[.14,472,518,654,747],[.35,464,525,635,760],[.51,462,525,630,766],[.70,470,521,644,762],[.88,482,513,660,745],[.97,488,506,675,731],[1,493,501,688,715]];
  const vs=[],fs=[];
  for(let i=0;i<isos.length;i++){
    const [h,l,r,back,front]=isos[i],cx=((l+r)/2-202)*length/803,rx=(r-l)*length/1606;
    const zz=(width+(((back+front)/2)-766)*roof/278),rz=(front-back)*roof/556;
    for(let j=0;j<36;j++){const angle=j*2*Math.PI/36;vs.push([cx+Math.cos(angle)*rx,h*(roof+.45),zz+Math.sin(angle)*rz]);}
    if(i)for(let j=0;j<36;j++){const a=(i-1)*36+j,b=(i-1)*36+(j+1)%36;fs.push([a,b,b+36],[a,b+36,a+36]);}
  }
  g.mesh('Carbon-fibre circulation orb · section and west elevation',vs,fs,'#404f54');
}
function whole(g,zones){
  const white=zones?'#acc5c2':foil, metal=zones?'#cd9973':face;
  const y0=22.6*ft;
  g.box('Roof above lab and flex space',[length/2,roof-.08,width/2],[length,.16,width],'#afb1a7');
  // Elevations face opposite directions. Here X increases from the glazed link toward the far end.
  for(let i=0;i<60;i++){
    const x=(i+.5)*4.5*ft, p=x/length;
    g.box('East ETFE scrim · outboard of clerestory',[x,(roof+y0)/2,-.457],[4.5*ft-.025,roof-y0,.020],white);
    if(i%2===0)g.box('East outer frame',[x-2.25*ft,(roof+y0)/2,-.457],[.042,roof-y0,.065],girt);
    if(p<.337||p>.457)g.box('West upper field · articulated at facade bays',[x,(roof+y0)/2,width],[4.5*ft-.025,roof-y0,.035],white);
    if(p>.377&&p<.457){
      g.box('West glazing beside orb',[x,(roof+y0)/2,width-.22],[4.5*ft-.035,roof-y0,.028],glass);
      g.beam('Raking mullion beside circulation orb',[x,y0,width-.19],[x-1.65,roof,width-.19],.038,.062,girt);
    }
  }
  g.box('East clerestory behind the scrim',[length/2,roof*.86,.02],[length,roof*.10,.035],glass);
  for(let i=0;i<30;i++)for(let row=0;row<4;row++){
    const x=(i+.5)*9*ft,y=y0-(row+.5)*3*ft;
    if(x>length*.306&&x<length*.961)g.box('East insulated metal panel · nine by three feet',[x,y,.19],[9*ft-.018,3*ft-.012,.075],metal);
    if(x>length*.512&&x<length*.976)g.box('West insulated metal panel · nine by three feet',[x,y,width-.23],[9*ft-.018,3*ft-.012,.075],metal);
  }
  g.box('East recessed base',[(.306+.897)*length/2,4.85*ft,1.04],[(.897-.306)*length,9.7*ft,.12],zones?'#556e73':'#78817c');
  g.box('West recessed ground-level wall',[(.405+.896)*length/2,4.85*ft,width-1.04],[(.896-.405)*length,9.7*ft,.12],zones?'#556e73':'#78817c');
  for(const x of [0,length])g.box('Short return at upper enclosure',[x,(roof+y0)/2,width/2],[.10,roof-y0,width],metal);
  for(let k=0;k<10;k++)g.box('Glazed campus link · west frontage',[(-10+k+.5)*5*ft,roof*.479,width-.7],[5*ft-.06,roof*.948,.04],glass);
  orb(g);
}
function profile(g,name,xy,start,len,color){
  const points=xy.map(([y,z])=>[start,y,z]);g.plate(name,points,[len,0,0],color);
}
function panel(g,x,y,z,part,spread=0){
  const w=9*ft-.008,h=3*ft-.007,d=.077;
  if(part!=='outer'&&part!=='inner')profile(g,'Factory-bonded insulating core',[[y+.01,z+.009],[y+h-.018,z+.009],[y+h-.018,z+.031],[y+h,z+.038],[y+h-.018,z+.049],[y+h-.018,z+d-.007],[y+.01,z+d-.007],[y+.01,z+.047],[y+.032,z+.038],[y+.01,z+.030]],x,w,'#c9a76a');
  if(part!=='core'){
    if(part!=='inner'){
      g.box('Exterior finished metal face',[x+w/2,y+h/2,z+d+spread],[w,h,.002],face);
      for(const yy of [y,y+h])g.box('Folded facing return',[x+w/2,yy,z+d-.01+spread],[w,.002,.024],face);
    }
    if(part!=='outer')g.box('Interior metal liner',[x+w/2,y+h/2,z-spread],[w,h,.002],'#cad5d1');
  }
}
function detail(g,v){
  if(v===3){
    for(let col=0;col<2;col++)for(let row=0;row<2;row++)panel(g,col*9*ft,row*3*ft,(row+col===2)?.19:0,'all');
  }else if(v===4){panel(g,0,0,0,'all',.44);}
  else{
    g.box('Perimeter primary steel column',[-.16,1,-.47],[.27,2.50,.28],steel);
    g.box('Edge girder delivering wall reactions to columns',[1.45,.20,-.47],[3.46,.30,.22],steel);
    for(const x of [0,4.5*ft,9*ft]){
      g.box('Vertical tertiary girt · 4 ft 6 in centres',[x,1.04,-.15],[.08,2.27,.20],girt);
      g.box('Concealed panel clip · reference profile',[x,.926,-.006],[.095,.095,.024],'#996f52');
      g.box('Clip return behind panel joint',[x,.965,.016],[.095,.014,.065],'#996f52');
    }
    panel(g,0,0,0,'all');panel(g,0,3*ft,.16,'all');
  }
}
export default {title:'A. Alfred Taubman Complex',architect:'Morphosis and Albert Kahn Associates',system:'Steel frame, insulated metal panels and offset ETFE screen',
sources:[{label:'ID3 course drawings · frame, 27 ft bay, 9 ft panels, girt overlay',url:'https://drive.google.com/drive/folders/1aXZOSDyJiaHzyprbi7x9OG6BLw9zH9ij'},{label:'Morphosis · exploded building, east elevation and transverse section',url:'https://www.archdaily.com/798177/taubman-complex-at-lawrence-tech-morphosis-architects'},{label:'FlexFacades · ETFE screen and outer frame',url:'https://www.flexfacades.com/projects/taubman-complex-lawrence-technological-university'},{label:'Metl-Span CF · representative horizontal joint / concealed clip',url:'https://metlspan.com/wp-content/uploads/2022/11/MetlSpan-CF-Horizontal-ApplicationTechBull_v2.pdf'},{label:'Morphosis · dimensioned west elevation',url:'https://drive.google.com/file/d/1-peNNUWjm1BNXXNB7SUuV6H0TThbD4uD/view'},{label:'Morphosis · dimensioned east elevation',url:'https://drive.google.com/file/d/1AZj8CnJqPN5lDo79N9TUJ3necyPNANUa/view'},{label:'Morphosis · section through the orb',url:'https://drive.google.com/file/d/117HxofTxuw1rh9HThuxVXnluQ8bo_mTM/view'}],
views:[{title:'Long-span laboratory bar',source:0,note:'The 50 ft elevation scale registers a bar approximately 270 ft long and 44 ft high. The transverse cut establishes two elevated lab floor levels; the course axon gives the 27 ft bay. Member sections, bracing beyond the pictured cuts and foundations lack an issued steel schedule.'},{title:'Laboratory bar and stair orb',source:1,note:'The upper scrim and clerestory pass over the recessed lower frontage. The stair orb cuts the west elevation. The east scrim passes continuously across the clerestory. Both long elevations and the orb section are registered; the short-return panel schedules are unresolved.'},{title:'Scrim, insulated belt and recessed base',source:2,note:'The upper ETFE foil stands roughly 18 inches outside the weather enclosure. The opaque middle belt has a different joint module and support line.'},{title:'Horizontal panel and adjacent units',source:0,note:'Four adjoining 9 × 3 ft units expose the horizontal interlock and vertical butt joint. One unit is pulled out. The folded joint shape follows a representative product detail.'},{title:'Bonded insulated metal panel',source:3,note:'Outer sheet, continuous insulation and inner liner arrive as one panel. Their separation is enlarged. Core composition, sheet gauge and project-specific joint tooling are unconfirmed.'},{title:'Concealed clip, tertiary girt and primary steel',source:0,note:'One 9 ft unit crosses three girt lines at 4 ft 6 in centres. The adjacent unit is separated at the seam to expose the clip. Clip profile follows the linked product detail; project fastener locations remain unresolved.'}],
build(g,v){if(v===0)frame(g);else if(v<3)whole(g,v===2);else detail(g,v);}
};
