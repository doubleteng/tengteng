import {GeometryBuilder} from '../geometry.js';
import {assembly} from '../assembly.js';
import {inch,l2,l3,low,high,west,top,floor,steel,iron,cement,clt,X,endX,z0,inner,outer,end,k1,k2,k3,se,sw,nose,north,studio,south,east,gallery,garden,lights,rake,ridge,rectangle as R} from './olver-form.js';

const finish=['#b07759','#a9694d','#b98060','#ab7256','#b57b5e'],gray='#53636a',wool='#d4b976',batts='#e3c995';
const face='Folded studio rainscreen cassette',light='Recessed studio window';
const board=.015875,stud=board+.1524,gypsum=stud+board,air=gypsum+.0006,blanket=air+4*inch,rail=blanket+.0254,front=rail+1.25*inch,t=.080*inch,gap=.5*inch;
const seq=(a,b,pitch)=>{const n=Math.max(1,Math.ceil((b-a)/pitch));return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)};
const mid=(a,b)=>.5*(a+b);
const study='https://www.umass.edu/bct/wp-content/uploads/2018/01/UMass-Amherst-Olver-Design-Building-WoodWorks-Case-Study-2017.pdf#page=10';
const product='https://designandbuildwithmetal.com/featured-projects/alphabetical/umass-amherst-design-building';
const joint='https://dri-design.com/hubfs/DD_ARCHITECTURAL%20DETAILS_05-14-24.pdf#page=3';
const datum=(size,source=study,basis='estimated')=>({size,source,basis});
class Wall extends GeometryBuilder {
 constructor(target,key,a,b,side=1,westWall=false){
  super();this.target=target;this.key=key;this.isWest=westWall;
  this.len=Math.hypot(b[0]-a[0],b[1]-a[1]);this.u=[(b[0]-a[0])/this.len,(b[1]-a[1])/this.len];
  this.n=[side*this.u[1],-side*this.u[0]];this.start=a;this.normal=this.n.map(n=>n.toFixed(7)).join('/');
 }
 pt([x,y,d]){return [this.start[0]+this.u[0]*x+this.n[0]*d,y,this.start[1]+this.u[1]*x+this.n[1]*d];}
 group(id,label,inside=false){this.id=id;this.label=label;this.inside=inside;return this;}
 kind(layer,basis=datum('Profile dimensions are schematic')){this.layer=layer;this.basis=basis;return this;}
 // Short concealed bolts use six flats. The through holes are cut
 // with the very same profile, including in the thin air-control layer.
 tube(name,a,b,r,c){
   const ring=Array.from({length:6},(_,i)=>[a[0]+r*Math.cos(i*Math.PI/3),a[1]+r*Math.sin(i*Math.PI/3),a[2]]);
   this.plate(name,ring,[0,0,b[2]-a[2]],c);
 }
 mesh(name,v,f,c){
   if(this.isWest){this.target.part(this.layer,this.id,this.label,this.basis,g=>g.mesh(name,v,f,c));return;}
   const unit=this.inside?(this.id.startsWith('wall-')?this.id:null):'od/'+this.normal+'/'+this.key+'-'+this.id;
   this.target.mesh(name,v.map(p=>this.pt(p)),f,c,{layer:this.layer,unit,assembly:this.label});
 }
 slab(name,a,b,l,h,d,D,c){if(b-a<1e-5||h-l<1e-5||D-d<1e-6)return;this.box(name,[mid(a,b),mid(l,h),mid(d,D)],[b-a,h-l,D-d],c);}
 band(name,a,b,l,h,H,d,D,c){this.strip(name,a,b,l,l,h,H,d,D,c);}
 strip(name,a,b,l,L,h,H,d,D,c){
   if(b-a<1e-5||Math.min(h-l,H-L)<=1e-5)return;
   this.plate(name,[[a,l,d],[b,L,d],[b,H,d],[a,h,d]],[0,0,D-d],c);
 }
}
// The undivided face, returns and lips use one blank ID. A clear
// drainage gap separates the lower hook from the receiving upstand.
function cassette(w,id,a,b,y,A,B,number){
 const c=finish[number%finish.length],left=a+.008,right=b-.008,lo=y+gap/2;
 const line=x=>A+(B-A)*(x-a)/(b-a)-gap/2;
 w.group('sheet-'+id,face).kind('panel',datum('0.080 in aluminium. Width and height scaled from photographs.',product,'product'));
 w.band('Formed aluminium face',left,right,lo,line(left),line(right),front-t,front,c);
 w.kind('joint',datum('1¼ in cassette depth and ½ in horizontal reveal. Individual bend lengths estimated.',joint,'product'));
 for(const x of [left,right-t])
  w.band('Side return of the same sheet',x,x+t,lo,line(x),line(x+t),rail+.007,front-t,c);
 const l=left+t,r=right-t;
 w.strip('Cassette head return',l,r,line(l)-t,line(r)-t,line(l),line(r),rail,front-t,c);
 w.strip('Concealed fixing upstand',l,r,line(l),line(r),line(l)+.034,line(r)+.034,rail,rail+t,c);
 w.slab('Lower inward turn',l,r,lo,lo+t,rail+.013,front-t,c);
 w.slab('Folded hook',l,r,lo-.006,lo,rail+.013,rail+.013+t,c);
 w.slab('Hooked tip',l,r,lo-.006-t,lo-.006,rail+.013,rail+.022,c);
 w.kind('fixing',datum('Schematic fastener length, spacing and diameter.',joint));
 const n=Math.ceil((right-left)/.38);
 for(let j=0;j<n;j++){
   const x=l+(r-l)*(j+.5)/n,v=line(x)+.016;
   w.tube('Cassette head screw',[x,v,rail-.016],[x,v,rail+t],.00265,iron);
   w.tube('Screw head',[x,v,rail+t],[x,v,rail+t+.003],.005,iron);
 }
}
function backing(w,id,a,b,y,A,B,level,base,edge,pitch){
 if(b-a<.08)return;
 const crown=x=>A+(B-A)*(x-a)/(b-a);
 const bottom=base?level+.009:y;
 const outer=()=>w.group('wall-'+id,'Wall behind the metal sheets',true);
 outer().kind('backing');
 w.band('Interior gypsum lining',a,b,bottom,A,B,0,board,'#e0ddd4');
 w.band('Batt insulation between studs',a,b,bottom,A,B,board,stud,batts);
 w.band('Glass-mat gypsum sheathing',a,b,y,A,B,stud,gypsum,'#b9ada0');
 w.band('Air and water barrier',a,b,y,A,B,gypsum,air,'#45676a');
 w.kind('backing',datum('4 in exterior mineral wool',study,'drawing'));
 w.band('Mineral wool',a,b,y,A,B,air,blanket,wool);
 const start=.028;
 const stop=.028;
 const posts=seq(a+start,b-stop,.6096);
 w.kind('support');
 if(base){
   w.slab('Steel track seat',a,b,level-.005,bottom,-.06,stud,steel);
   w.slab('Track angle against deck',a,b,level-.18,level-.005,0,.009,steel);
 }else{
   // The head bears on the full-height jamb studs. Extend the channel
   // between their webs, clear of both folded flanges. The opening below
   // can be unglazed without depriving the wall above it of support.
   const edge=.028,half=.019,gauge=.0015;
   w.slab('Window header',a-edge-half+gauge,b+edge-half,y,y+.009,board+gauge,stud-gauge,steel);
 }
 w.strip(edge?'Window sill channel':'Top track',a,b,A-.01,B-.01,A,B,board,stud,steel);
 for(const x of posts){
   const l=x-.019,r=x+.019,d=board,D=stud,s=.0015;
   w.kind('support');
   w.plate('Cold-formed steel C-stud',[[l,d],[r,d],[r,d+s],[l+s,d+s],[l+s,D-s],[r,D-s],[r,D],[l,D]].map(([u,v])=>[u,bottom+(base?0:.009),v]),[0,crown(x)-.01-bottom-(base?0:.009),0],steel);
   if(base){
     w.kind('fixing');w.tube('Track anchor into concrete',[x,level-.06,-.083],[x,level-.06,.013],.006,iron);
   }
 }
 const inset=edge?.049:0;
 const band=base&&!edge&&Math.min(A,B)-y>1.8;
 const highBay=band&&Math.min(A,B)-y>5.32;
 const first=band?level+.411:y;
 const middle=highBay?first+2.38:first;
 const m=Math.ceil((Math.max(A,B)-middle)/1.40);
 const rails=band?[()=>first]:[];
 if(highBay)rails.push(()=>middle);
 for(let j=1;j<=m;j++)rails.push(x=>middle+(crown(x)-inset-middle)*j/m);
 for(const at of rails){
   const height=x=>at(x)+.016-gap/2;
   // Head fixings of the sill panel sit behind the sill flashing.
   const L=height(a),H=height(b);
   w.kind('support');
   w.strip('Furring face for panel screws',a,b,L-.029,H-.029,L+.029,H+.029,rail-.0016,rail,steel);
   w.strip('Furring return',a,b,L-.029,H-.029,L-.0274,H-.0274,blanket+.005,rail-.0016,steel);
   for(const x of posts){
     const u=height(x)-.049;
     w.slab('Clip inside leg',x-.02,x+.02,u-.032,u+.029,air,air+.004,gray);
     w.slab('Clip web through insulation',x-.02,x-.016,u-.032,u+.068,air+.004,blanket+.001,gray);
     w.slab('Clip outer leg',x-.02,x+.02,u+.008,u+.068,blanket+.001,blanket+.005,gray);
     w.kind('fixing');
     w.tube('Clip-to-stud screw',[x,u,stud-.021],[x,u,air+.01],.003,iron);
     w.tube('Furring-to-clip screw',[x,u+.041,blanket-.011],[x,u+.041,rail],.0026,iron);
     w.kind('support');
   }
 }
 const splits=seq(a,b,pitch);
 for(let i=1;i<splits.length;i++){
   const s=splits[i-1],e=splits[i];
   if(band)cassette(w,id+'-belt-'+i,s,e,y,first,first,1);
   if(highBay)cassette(w,id+'-mid-'+i,s,e,first,middle,middle,Math.floor(s*7+2*y));
   cassette(w,id+'-'+i,s,e,middle+(base?0:.007),crown(s)-inset,crown(e)-inset,Math.floor(s*7+2*y));
 }
}
function field(w,id,a,b,level,h0,h1,opens,step=.68){
 const crown=x=>h0+(h1-h0)*(x-a)/(b-a)-.25, y=level-.25;
 let end=a,i=0;
 function solid(l,r){backing(w,id+'-bay'+i,l,r,y,crown(l),crown(r),level,true,false,step);}
 for(const [x,width] of opens){
   const l=x-width/2,r=x+width/2,sill=level+.46,head=Math.min(crown(l),crown(r))-.33;
   if(l<end+.13||r>b-.13||head<sill+.4)continue;
   solid(end,l);end=r;i++;
   backing(w,id+'-sill'+i,l,r,y,sill,sill,level,true,true,step);
   backing(w,id+'-head'+i,l,r,head,crown(l),crown(r),level,false,false,step);
   w.group('window-'+id+'-'+i,light).kind('panel');
   for(const u of [l,r-.061])w.slab('Window jamb',u,u+.061,sill,head,.039,.204,gray);
   for(const v of [sill,head-.061])w.slab('Window '+(v===sill?'sill':'head'),l+.061,r-.061,v,v+.061,.039,.204,gray);
   w.slab('Recessed glazing',l+.061,r-.061,sill+.061,head-.061,.115,.143,'#7294a0');
   w.kind('joint');
   for(const u of [l,r-.003])w.slab('Window jamb reveal',u,u+.003,sill,head,.204,front,iron);
   w.slab('Window sill flashing',l+.003,r-.003,sill,sill+.003,.204,front+.012,iron);
   w.slab('Window sill drip',l+.003,r-.003,sill-.05,sill,front+.009,front+.012,iron);
   w.slab('Window head flashing',l+.003,r-.003,head-.003,head,.204,front,iron);
 }
 solid(end,b);
}
// Window stations measured separately on levels 2 and 3. The row under
// the rake follows the west and north photographs, not a stretched grid.
const westLights=[
 [[1.56,.87],[4.2,1.1],[7.64,1.0],[11.14,1.28],[14.11,1.03],[16.43,1.26],[20.45,.93],[24.65,1.03],[28.55,1.0]],
 [[1.31,.9],[3.64,.96],[6.56,1.07],[9.85,1.13],[12.60,1.30],[15.66,.97],[18.98,1.1],[21.34,1.27],[24,1.01],[28.27,1.35]],
 [[1.76,.87],[4.92,.99],[7.73,1.06],[10.35,1.23],[13.57,1.13],[17.69,1.12],[20.28,1.23],[23.4,1.1],[26.92,1.1],[29.82,.86]]];
export function buildWest(target){
 const w=new Wall(target,'W',[0,0],[0,31.45],-1,true);
 for(const [i,[a,b]] of [[l2,l3],[l3,low],[low,high]].entries())
   field(w,'W'+i,0,w.len,a,b,b,westLights[i],.68);
}
const northLights=[
 [[1.77,1.28],[4.01,1.12],[7.17,1.62],[9.39,1.1],[12.68,2.55],[17.34,1.49],[19.09,1.09],[21.78,1.01],[26.39,1.56],[29.33,1.03],[31.49,1.02],[34.91,1.55],[37.76,1.13],[40.42,1.68],[43.38,1.05],[45.3,1.25],[48.67,1.52],[51.49,2.24],[56.56,3.98]],
 [[1.22,1.11],[3.31,1.06],[6.54,1.36],[8.56,1.11],[11.85,2.68],[16.74,1.33],[19.03,1.12],[22.12,1.35],[25.43,1.21],[29.56,1.1],[31.79,.99],[34.68,1.54],[37.94,1.22],[40.06,1.41],[42.26,1.41],[45.61,1.19],[48.31,1.25],[51.65,1.81],[55.89,3.73]],
 [[1.37,1.15],[4.73,1.02],[6.67,1.1],[9.72,1.12],[12.69,1.38],[16.37,1.7],[19.19,1.07],[22.35,1.26],[25.63,1.22],[27.81,1.3],[31.01,1.23],[34.21,1.31]]];
function clerestory(w,id,start,stop,level,fn,op){
 const topA=fn(start),topB=fn(stop);
 field(w,id,start,stop,level,topA,topB,op,.72);
}
function glassLine(w,id,a,b,levels,bays,electro=false){
 // The mullion plane clears the widest column, transfer chord and
 // perimeter beam. Only the bearing leg extends back to the structure.
 const offset=({base:.245,wing:.018,court:.275,'west-shop':.45,entrance:.28,terrace:.095}[w.key]??(w.key.startsWith('court')?.395:0));
 const cap=offset+.19;
 const gardenBay=/^court[1-4]$/.test(w.key);
 
 if(gardenBay){
   a+=.596;b-=w.key==='court4'?.786:.596;
   levels=[l3+.486,low];
   w.group(id+'-curb','Garden curb',true).kind('support');
   w.slab('Raised curtain wall curb',a,b,l3,l3+.486,offset+.009,cap,iron);
   w.slab('Waterproof curb flashing',a,b,l3+.486,l3+.493,offset,cap+.053,steel);
 }
 if(w.key==='west-shop')a+=.75;
 if(w.key==='entrance'){a+=.19;b-=.49;}
 if(w.key==='upper-court')a+=.16;
 if(w.key==='court')b-=.02;
 const count=Math.max(1,Math.round(bays)),pitch=(b-a)/count;
 for(let k=0;k<count;k++){
   const l=a+k*pitch,r=l+pitch;
   for(let j=1;j<levels.length;j++){
     const y=levels[j-1],top=levels[j],up=top-(j===levels.length-1?.071:.73);
     const cell=id+'-'+j+'-'+k;
     w.group(cell,electro?'Electrochromic curtain wall':'Glazed curtain wall').kind('support');
     for(const [x,X] of [[l,l+.033],[r-.033,r]])w.slab('Curtain wall mullion',x,X,y,top,offset+.013,cap,gray);
     for(const v of [y,up])w.slab('Curtain wall transom',l+.033,r-.033,v,v+.071,offset+.013,cap,gray);
     w.kind('panel');
     w.slab(electro?'Electrochromic window · glass':'Lobby window · glass',l+.033,r-.033,y+.071,up,offset+.136,offset+.166,electro?'#6c929e':'#95afb6');
     if(top-up>.18){
       w.kind('finish');w.slab('Opaque spandrel glass',l+.033,r-.033,up+.071,top,offset+.153,offset+.166,'#465b67');
       w.kind('backing');w.slab('Spandrel insulation',l+.033,r-.033,up+.071,top,offset+.049,offset+.153,wool);
       w.slab('Spandrel back pan',l+.033,r-.033,up+.071,top,offset+.047,offset+.049,gray);
     }
     w.kind('support');
     w.slab('Mullion bearing bracket',l+.081,l+.171,y-.045,y+.037,gardenBay?offset-.06:-.085,offset+.013,iron);
     if(gardenBay)w.slab('Garden wall base plate',l+.059,l+.206,l3,l3+.055,-.085,offset+.009,iron);
   }
 }
}
function roofBuild(g){
 const {P,F,H}=assembly(g,1);
 for(const r of [north,studio])for(const side of [true,false]){
   const q=rake(r,ridge,side);if(q.length<3)continue;
   for(const [d,D,c,n] of [[0,.186,'#d4c6a2','Rigid roof insulation'],[.186,.192,'#acaeaa','Roof membrane']])
     g.plate(n,q.map(([x,z])=>[x,top(x)+d,z]),[0,D-d,0],c);
 }
 for(const r of [south,east,gallery,R(X,endX,17.22,z0)]){
   P('Rigid roof insulation',r,low+.186,.186,'#d4c6a2');
   P('Roof membrane',r,low+.192,.006,'#a8abaa');
 }
 for(const [start,finish,c,n] of [[0,.009,'#4d585a','Garden waterproofing'],[.009,.149,'#d2bf8b','Garden roof insulation'],[.149,.182,'#86948a','Filter and drainage mat'],[.182,.454,'#809475','Planting bed']])
   P(n,garden,l3+finish,finish-start,c,lights);
 for(const r of lights){
   F(r,(a,b)=>{H('Skylight curb',a,b,l3+.36,iron,.096,.72);});
   P('Roof light',r,l3+.747,.027,'#88a8b3');
 }
}
export function buildSkin(g){
 const wallAt=(name,a,b,side=1)=>new Wall(g,name,a,b,side);
 // North wall above the recessed first storey. A fourth level ends
 // against the rake. Farther east the third floor runs to the roof.
 const N=wallAt('N',[0,0],end);
 field(N,'N0',30,N.len,0,l2,l2,[[32.6,1.5],[34.92,.91],[38.5,1.2],[41.07,1.12],[44.31,1.49],[47.4,1.29],[51.67,1.37],[54.94,1.22],[57.22,1.16]]);
 field(N,'N1',0,N.len,l2,l3,l3,northLights[0],.73);
 field(N,'N2',0,22.65,l3,low,low,northLights[1],.73);
 clerestory(N,'N3',0,22.65,low,top,northLights[2]);
 clerestory(N,'N2E',22.65,ridge,l3,top,northLights[1]);
 field(N,'N2F',ridge,N.len,l3,low,low,northLights[1]);
 const eastWalls=[[end,k1],[k1,k2],[k2,k3],[k3,se]];
 const locations=[[1.35,.85],[3.92,1.24],[7.15,1.03],[13.9,.87],[16.6,1.04],[19.1,1.0],[22.35,1.11],[25.46,.94],[28.4,1.3],[31.5,1.28],[35.13,1.25],[38.4,1.3]];
 let from=0;
 for(const [k,[a,b]] of eastWalls.entries()){
   const w=wallAt('E'+k,a,b);
   for(const [i,y] of [l2,l3].entries()){
     const lights=locations.map(([x,width],j)=>[x-from+(i?(j%2?.54:-.39):0),width]);
     field(w,'E'+k+i,k===1?.115:0,w.len-(k===0?.115:0),y,i?low:l3,i?low:l3,lights,.74);
   }
   from+=w.len;
 }
 const S=wallAt('S',sw,se,-1);
 const southLights=[[3.75,1.04],[10.29,1.04],[16.03,1.16],[20.01,1.09],[25.56,1.1],[29.06,1.29],[32.16,1.1],[34.65,1.32],[37.23,1.1],[39.62,1.28],[41.84,1.09],[43.58,1.02],[45.6,.99],[47.13,.9]];
 for(const [i,y] of [l2,l3].entries()){
   field(S,'S'+i,0,S.len,y,i?low:l3,i?low:l3,southLights.map(([x,width],j)=>[x+(i?j<4?1.6:.71:0),width]),.76);
 }
 // Recessed plinth and two separate west-facing ends.
 const W=wallAt('base',[4.14,0],[4.14,31.45],-1);
 glassLine(W,'west-lobby',0,W.len,[west,l2-floor-.58],19);
 glassLine(N,'north-lobby',4.14,30,[west,l2-.25],15);
 const returnWall=wallAt('return',[0,31.45],[15.25,31.45],-1);
 glassLine(returnWall,'west-base',4.14,15.25,[west,l2],7);
 // Full-height end glazing and spandrels are separate from the
 // staggered punched windows. Carry the upper edge under the rake.
 for(let i=0;i<9;i++){
   const a=i*returnWall.len/9,b=(i+1)*returnWall.len/9;
   glassLine(returnWall,'west-end-'+i,a,b,[l2,l3,low,top(b)],1,true);
   returnWall.group('rake-'+i,'Raking head',true).kind('support');
   returnWall.plate('Raking head flashing',[[a,top(b)-.025,.01],[b,top(b)-.025,.01],[b,top(b),.01],[a,top(a),.01]],[0,0,.19],iron);
 }
 const SW=wallAt('wing',sw,nose);
 glassLine(SW,'office',0,SW.len,[0,l2,l3,low],12,true);
 // Projecting metal surround and concrete plinth to the office end.
 SW.group('picture','Office end surround',true).kind('support');
 for(const [a,b] of [[0,.38],[SW.len-.38,SW.len]])SW.slab('Office end jamb',a,b,0,low+.2,.208,.88,finish[1]);
 SW.slab('Office end sill',.38,SW.len-.38,-.14,.24,.208,.88,finish[2]);
 SW.slab('Office end head',.38,SW.len-.38,low-.27,low+.2,.208,.88,finish[2]);
 SW.slab('Concrete entry base',0,SW.len,west,0,-.08,.208,cement);
 SW.slab('Office head return',0,SW.len,low,low+.2,.19,.208,iron);
 const entry=wallAt('entrance',[15.25,31.45],[15.25,inner(15.25)],-1);
 glassLine(entry,'commons',0,entry.len,[west,l2,l3,low],4);
 const back=wallAt('court',nose,[15.25,inner(15.25)]);
 glassLine(back,'link',0,back.len,[0,l2,l3,low],6,true);
 const courtyard=[
   [[15.25,17.22],[15.25,31.45],1],
   [[X,z0],[endX,z0],-1],
   [[endX,z0],[endX,inner(endX)],-1],
   [[X,inner(X)],[endX,inner(endX)],1],
   [[X,z0],[X,inner(X)],1]
 ];
 // The garden has its own inner curtain wall, set above the planted deck.
 for(const [i,[a,b,s]] of courtyard.entries()){
   if(!i){
     const w=wallAt('upper-court',a,b,s);
     glassLine(w,'high-studio',0,w.len,[low,top(15.25)],9);
     continue;
   }
   const w=wallAt('court'+i,a,b,s);
   glassLine(w,'garden',0,w.len,[l3,low],w.len/1.65);
 }
 const entryEast=wallAt('terrace',end,[53.8,18.9]);
 glassLine(entryEast,'east-entry',0,entryEast.len,[0,l2-floor-.447],10);
 const workshop=wallAt('workshop',[53.8,18.9],[56.49,inner(56.49)]);
 field(workshop,'shopE',0,workshop.len,0,l2-.64,l2-.64,[[1.13,.89],[4.45,2.2]]);
 const shopReturn=wallAt('shop-return',[56.49,inner(56.49)],[57.41,outer(57.41)-.50]);
 field(shopReturn,'shopR',0,shopReturn.len,0,l2-.64,l2-.64,[[3.26,1.32],[6.1,.99],[8.3,1.29]]);
 const shop=wallAt('shop',[13.4,outer(13.4)-.50],[57.41,outer(57.41)-.50],-1);
 field(shop,'shopS',0,shop.len,0,l2-.64,l2-.64,[[3.1,1.24],[8.95,.94],[16.6,1.24],[29.52,2.66],[34.2,2.12]]);
 // Complete the face of the cantilever with exposed timber beneath it.
 const {P,Q}=assembly(g,1);
 P('Wood soffit',R(0,4.14,0,31.45),l2-floor-.58,.027,clt);
 Q(end,[53.8,18.9],l2-floor-.4,l2-floor,gray,.035,'Recessed entry fascia',.245);
 Q([0,0],[0,31.45],l2-floor-.607,l2-.25,finish[1],.021,'Perimeter fascia',-front);
 Q([0,0],[4.14,0],l2-floor-.607,l2-.25,finish[1],.021,'Perimeter fascia',front-.021);
 Q([0,31.45],[4.14,31.45],l2-floor-.607,l2,iron,.021,'Perimeter fascia',-.19);
 P('Insulated soffit return',R(-front,0,0,31.45),l2-floor-.58,.027,clt);
 P('Insulated soffit return',R(-front,4.14,-front,0),l2-floor-.58,.027,clt);
 P('Insulated soffit return',R(-front,4.14,31.45,31.64),l2-floor-.58,.027,clt);
 const clear=l2-.89;
 for(const [a,b] of [[[53.8,18.9],[56.49,inner(56.49)]],[[56.49,inner(56.49)],[57.41,outer(57.41)-.50]],[[57.41,outer(57.41)-.50],[13.4,outer(13.4)-.50]]]){
   Q(a,b,clear,l2-floor,iron,.048,'Workshop head closure',0);
 }
 // The short wall behind the workshop meets the glazed office end.
 const returnShop=wallAt('west-shop',[13.4,outer(13.4)-.50],[6.75,inner(6.75)]);
 glassLine(returnShop,'shop-west',0,returnShop.len,[0,clear],10);
 Q([13.4,outer(13.4)-.50],[6.75,inner(6.75)],clear,l2-floor,iron,.048,'Workshop head closure',0);
 Q([4.14,31.45],[15.25,31.45],west-.20,west,cement,.23,'Plinth');

 Q([15.25,inner(15.25)],nose,west,0,cement,.465,'Plinth',-.465);
 // The lobby glazing continues past columns. Horizontal sill and head
 // closures return to the top and underside of the slab.
 for(const [w,d,a,b,y,Y] of [[W,.435,0,W.len,west,l2-floor-.58],[entry,.47,0,entry.len-.49,west,low],[back,.465,0,back.len,0,low],[returnShop,.64,.75,returnShop.len,0,clear],[entryEast,.285,0,entryEast.len,0,l2-floor-.447]]){
   w.group('closure','Glazing termination',true).kind('support');
   w.slab('Curtain wall sill return',a,b,y-.075,y,-.01,d,iron);
   w.slab('Curtain wall head return',a,b,Y,Y+.047,-.01,d,iron);
 }
 // Cap the deep corner between the two glass runs at the entrance.
 entry.group('offset','Entrance return',true).kind('support');
 entry.slab('Entrance corner return',entry.len-.49,entry.len-.465,west,low,0,.47,gray);
 function cap(a,b,side,lo,hi,depth=front,underside=.25){
   const w=wallAt('cap',a,b,side);
   w.group('edge','Roof edge',true).kind('backing');
   w.strip('Insulated upstand',0,w.len,lo-underside,hi-underside,lo+.21,hi+.21,0,depth-.006,wool);
   w.kind('support');
   w.strip('Parapet flashing',0,w.len,lo-underside,hi-underside,lo+.21,hi+.21,depth-.006,depth,finish[2]);
   w.strip('Roof coping',0,w.len,lo+.21,hi+.21,lo+.219,hi+.219,-.065,depth+.021,steel);
 }
 cap([0,0],[0,31.45],-1,high,high);
 cap([0,0],[ridge,0],1,high,low);cap([ridge,0],end,1,low,low);
 cap(sw,se,-1,low,low);
 for(const [a,b] of eastWalls)cap(a,b,1,low,low);
 // At the inward turn stop both formed sheets short of the miter.
 {
   const A=wallAt('miterA',end,k1),B=wallAt('miterB',k1,k2);
   const edge=(w,x,d)=>w.pt([x,0,d]).filter((v,j)=>j!==1);
   const l=A.len-.115,r=.115,h=front-t;
   const p=edge(A,l,h),q=edge(B,r,h),[u,v]=[A.n,B.n];
   const mid=k1.map((x,i)=>x+h*(u[i]+v[i])/(1+u[0]*v[0]+u[1]*v[1]));
   P('Insulated corner post',[edge(A,l,0),k1,edge(B,r,0),q,mid,p],low-.25,low-l2,wool);
   for(const [a,b] of [[p,mid],[mid,q]])
     Q(a,b,l2-.25,low-.25,finish[1],t,'Corner cover',0);
 }
 cap(sw,nose,1,low,low,.19,0);cap(nose,[15.25,inner(15.25)],1,low,low,.465,0);
 cap([0,31.45],[15.25,31.45],-1,high,top(15.25),.19,0);
 cap([15.25,17.22],[15.25,31.45],1,top(15.25),top(15.25),.19,0);
 cap([15.25,31.45],[15.25,inner(15.25)],-1,low,low,.47,0);
 for(const [a,b,d] of courtyard.slice(1))cap(a,b,d,low,low,.585,0);
 // Close corner mullions on the inside of the trapezoidal garden.
 for(const [a,b,d] of courtyard.slice(1)){
   const w=wallAt('corners',a,b,d);
   w.group('corner','Courtyard corners',true).kind('support');
   for(const [l,r] of [[0,.596],[w.len-(a[0]===X&&b[0]===X?.786:.596),w.len]]){
     w.slab('Garden corner closure',l,r,l3,low,.406,.585,gray);
   }
 }
 const cler=wallAt('studio-return',[15.25,17.22],[ridge,17.22],-1);
 cler.group('curb','Roof upstand',true).kind('support');
 cler.slab('Clerestory curb',0,cler.len,low,low+.192,0,.154,gray);
 for(let i=0;i<20;i++){
   const a=cler.len*i/20,b=cler.len*(i+1)/20,y=top(15.25+a),Y=top(15.25+b);
   cler.group('high-'+i,'High studio window').kind('support');
   cler.band('Clerestory jamb',a,a+.063,low,y,y-.008,.002,.154,gray);
   cler.strip('Clerestory head',a+.063,b,y-.075,Y-.075,y,Y,.002,.154,iron);
   if(Y>low+.33){
     cler.slab('Clerestory sill',a+.063,b,low+.192,low+.254,.002,.154,gray);
     cler.kind('panel');cler.band('Studio window · glass',a+.063,b,low+.254,y-.075,Y-.075,.103,.132,'#85a2a9');
   }else{
     // At the point of the rake the head meets the curb.
     if(i<19)cler.plate('Tapered end flashing',[[a+.063,low+.192,.154],[b,low+.192,.154],[a+.063,y-.075,.154]],[0,0,.005],gray);
   }
 }
 cap([15.25,17.22],[ridge,17.22],-1,top(15.25),low,.155,0);
 // Corners close against a common miter. Both returns stop on a single
 // closure, rather than two sheets lying on the same plane.
 function corner(a,p,b,y,Y,d=front,e=d){
   const n=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);return [z/l,-x/l]};
   const u=n(a,p),v=n(p,b),dot=u[0]*v[0]+u[1]*v[1];
   if(u[0]*v[1]-u[1]*v[0]<.001)return;
   const pt=(m,h)=>m.map((x,i)=>p[i]+x*h);
   const q=pt(u,d),r=pt(v,e),j=q.map((x,i)=>x+(e-d*dot)*(v[i]-dot*u[i])/(1-dot*dot));
   P('Corner insulation',[p,q,j,r],Y,Y-y,wool);
   for(const [l,h] of [[q,j],[j,r]])Q(l,h,y,Y,finish[3],t,'Folded corner closure',0);
 }
 corner([0,31.45],[0,0],end,l2-.25,high+.21);
 corner([0,0],end,k1,l2-.25,low+.21);
 corner(k3,se,sw,l2-.25,low+.21);
 corner(se,sw,nose,l2-.25,low+.21,front,.19);
 corner([15.25,31.45],[0,31.45],[0,0],l2-.25,high+.21,.19,front);
 corner([15.25,17.22],[15.25,31.45],[0,31.45],low,top(15.25)+.21,.19);
 corner([4.14,31.45],[4.14,0],[30,0],west,l2-floor-.58,.435,.19);
 corner([15.25,31.45],[4.14,31.45],[4.14,0],west,l2-floor-.58,.19,.435);
 roofBuild(g);
}
