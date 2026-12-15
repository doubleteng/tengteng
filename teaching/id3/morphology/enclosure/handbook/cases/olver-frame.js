import {assembly} from '../assembly.js';
import {inch,ft,l2,l3,low,high,west,basement,top,roof,floor,topping,acoustic,timber,bw,bd,cd,
  X,endX,z0,bay,rows,col,inner,outer,end,k1,k2,k3,se,sw,nose,north,studio,south,east,gallery,garden,
  southLine,fourth,shafts,holes,lights,clt,cement,steel,iron,wood,mix,rectangle as R,rake,ridge} from './olver-form.js';

// Deck footprints are the inside line of the enclosure. Retain the
// sloping south bar and its skew end. The atrium is a real floor opening.
const plinth=[[4.14,0],end,[53.8,18.9],[endX,18.9],[endX,inner(endX)],[15.25,inner(15.25)],[15.25,31.45],[4.14,31.45]];
const toe=[[6.75,inner(6.75)],[56.49,inner(56.49)],[57.41,outer(57.41)-.50],[13.4,outer(13.4)-.50]];
const tray=[[4.14,0],[30,0],[30,17.22],[4.14,17.22]];
const pit=R(4.14,55.5,0,17.22), pad=basement-.36;


function base({P,Q,H,U,F}){
  P('Basement floor',pit,basement,.36,cement);
  F(pit,(a,b)=>Q(a,b,basement,west-.30,cement,.30,'Concrete basement wall',0));
  P('Low entrance floor',tray,west,.30,cement);
  P('Café slab',R(4.14,15.25,17.22,31.45),west,.30,cement);
  P('Commons floor',[[15.25,17.22],[33.5,17.22],[33.5,inner(33.5)],[15.25,inner(15.25)]],west,.30,cement);
  P('First floor',[[30,0],end,[53.8,18.9],[33.5,18.9],[33.5,17.22],[30,17.22]],0,.32,cement);
  P('First floor',[[33.5,18.9],[53.8,18.9],[56.49,inner(56.49)],[33.5,inner(33.5)]],0,.32,cement);
  P('Workshop slab',toe,0,.32,cement);
  for(const [a,b] of [[[30,0],[30,17.22]],[[30,17.22],[33.5,17.22]],[[33.5,17.22],[33.5,inner(33.5)]],[[15.25,inner(15.25)],[33.5,inner(33.5)]]])
   Q(a,b,west,0,cement,.20,'Concrete retaining upstand');
  // Broad tiered seating at the change of grade, with intermediate treads.
  for(let i=0;i<8;i++){
    const x=28.62+.61*i;
    P('Commons seating step',R(x,x+.61,20.65,inner(x+.61)-.66),west+(i+1)*(-west)/8,(i+1)*(-west)/8,cement);
    P('Commons stair tread',R(x,x+.61,19.39,20.65),west+(i+1)*(-west)/8,(i+1)*(-west)/8,clt);
  }
  for(const x of [4.14,12.08,X,X+2*bay,X+4*bay,X+6*bay,48.15,55.32])
    for(const z of rows.slice(0,3)){
      const y=x>=30?-.32:west-.30;
      U([x,z],basement,y,cement,.46,.6,'Basement column');
    }
  for(let j=0;j<3;j++)for(const [l,r,y] of [[4.14,30,west],[30,55.5,0]])
    H('Basement girder',[l,rows[j]],[r,rows[j]],y-(y===west?.30:.32)-.26,cement,.42,.52);
  // Where there is no basement the podium sits on shallow footings.
  for(const [a,b,y] of [[[4.14,17.22],[4.14,31.45],west],[ [4.14,31.45],[15.25,31.45],west],
    [[15.25,31.45],[15.25,inner(15.25)],west],[[15.25,inner(15.25)],[33.5,inner(33.5)],west],
    [[55.5,0],end,0],[end,[53.8,18.9],0],[[53.8,18.9],[56.49,inner(56.49)],0],
    ...toe.map((a,i)=>[a,toe[(i+1)%4],0])]){
    Q(a,b,y-1.31,y-.30,cement,.28,'Concrete stem wall');
    Q(a,b,y-1.64,y-1.31,cement,.78,'Strip footing');
  }
}
function towers({P,Q,B:brace,U}){
 for(const [i,[l,r,n,s,label,door,full]] of shafts.entries()){
   const stair=i<2, lift=i===2;
   const y0=i===0||i===2||i===3?west:0;
   const cap=full?top(r)-roof:low-roof;
   const at=[y0,l2,l3,...(full?[low]:[]),cap];
   const t=roof,inner=R(l+t*.5,r-t*.5,n+t*.5,s-t*.5);
   if(n<17.22){
     for(const [j,a] of inner.entries())Q(a,inner[(j+1)%4],basement,y0-.30,cement,.27,'Concrete shaft base');
   }
   for(const [j,a] of inner.entries()){
     const b=inner[(j+1)%4],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
     const gap=stair?1.1:lift?1.55:.63,edge=(1-gap/len)/2;
     if(i===3&&j===2)continue;
     for(let k=0;k<at.length-1;k++){
       const y=at[k],Y=at[k+1];
       const solid=(a,b,bot,up)=>{if(up>bot+.005)Q(a,b,bot,up,clt,t,'CLT shear wall · '+label)};
       if('NESW'[j]!==door){solid(a,b,y,Y);continue;}
       const A=mix(a,b,edge),B=mix(a,b,1-edge);
       solid(a,A,y,Y);solid(B,b,y,Y);solid(A,B,y+(stair||lift?2.23:1.82),Y);
     }
   }
   if(full){

     const end=top(l)-roof;
     if(end>cap)Q([l+t*.5,n],[l+t*.5,s],cap,end,clt,t,'Sloping head of CLT shaft');
   }
   if(!stair)continue;
   for(let k=0;k<at.length-2;k++){
     const y=at[k],Y=at[k+1],mid=(Y+y)/2;
     const left=l+t*.5,right=r-t*.5,h=(left+right)/2;
     const land=(a,b,e,f,y)=>P('Stair landing',R(a,b,e,f),y,.13,cement);
     land(left,right,n+t*.5,n+.96,mid);land(left,right,s-.96,s-.5*t,Y);
     for(let j=0;j<2;j++){
       const B=j?mid:y,T=j?Y:mid,a=j?h:left,b=j?right:h,len=Math.ceil((T-B)/.18);
       const v=f=>j?n+.96+f*(s-n-1.92):s-.96-f*(s-n-1.92);
       for(const x of [a+.05,b-.05])
         brace('Stair stringer',[x,v(0)],[x,v(1)],B-.20,T-.20,steel,.09,.21);
       for(let m=0;m<len;m++){
         const a0=v(m/len),a1=v((m+1)/len);
         P('Steel stair with concrete tread',R(a,b,Math.min(a0,a1),Math.max(a0,a1)),B+(m+1)*(T-B)/len,(T-B)/len+.035,'#939da0');
       }
     }
   }
 }
}
function floors({P,g,F,H}){
 function lay(r,level,title='Studio',cut=holes){
   P(title+' · concrete topping',r,level,topping,cement,cut);
   P(title+' · acoustic layer',r,level-topping,acoustic,'#d4be82',cut);
   P(title+' · five-ply CLT',r,level-topping-acoustic,timber,clt,cut);
 }
 for(const y of [l2,l3]){
   for(const r of [north,studio,east,south,gallery])lay(r,y);
   lay(R(X,endX,17.22,y===l2?17.98:z0),y,'Atrium gallery');
 }
 lay(fourth,low);lay(studio,low);
 lay(garden,l3,'Garden deck',lights);
 for(const r of [south,east,gallery,R(X,endX,17.22,z0)])P('Flat CLT roof deck',r,low,roof,clt,holes);
 for(const r of [north,studio])for(const left of [true,false]){
   const c=rake(r,ridge,left);
   if(c.length>=3)g.plate('Studio CLT roof deck',c.map(([x,z])=>[x,top(x),z]),[0,-roof,0],clt);
 }
 // The straps develop composite action through the resilient acoustic layer.
 for(const y of [l2,l3,low])for(const z of rows){
   for(const x of [5.05,6.98,9.2,11.02]){
     const v=y-topping-acoustic*.5;
     g.box('Embedded steel shear connector',[x,v,z],[.004,.145,.82],steel);
   }
 }
 for(const r of lights)F(r,(a,b)=>H('Skylight trimmer',a,b,l3-floor-.157,wood,.19,.314));
}


// Use storey-length columns. The steel shoe crosses the floor package
// on the column axis, and the beams seat in the sides of the column.
function frame({P,Q,U,B,H,J,g,F}){
 const used=new Set();
 function stack(a,base,levels,cap,first='Glulam column',foundation=true){
   const code=a.map(v=>v.toFixed(4)).join(',');
   if(used.has(code))return;
   used.add(code);
   const [x,z]=a;
   if(foundation&&z>17.22){
     const bottom=base-1.72;
     P('Footing',R(x-.74,x+.74,z-.74,z+.74),bottom+.38,.38,cement);
     U(a,bottom+.38,base-.30,cement,.54,.68,'Foundation pedestal');
   }
   let y=base;
   for(const t of levels){
     const shoe=first==='Garden south column'&&t===l3?18*inch:0;
     U(a,y,t-floor-shoe,wood,bw,cd,y===base?first:'Glulam column');
     U(a,t-floor,t,iron,bw-.024,cd-.035,'Column bearing shoe');
     y=t;
   }
   if(y<cap)U(a,y,cap,wood,bw,cd,'Glulam column');
 }
 function brace(a,b,y,t,shape=1){
   const m=mix(a,b,.5),bottom=y+.06,up=t-floor-bd+.025;
   for(const q of [a,b]){
     B('Glulam chevron',q,m,shape>0?bottom:up,shape>0?up:bottom,wood,.31,.33);
     B('Steel gusset at brace',q,mix(q,m,.13),shape>0?bottom:up,
       shape>0?bottom+.13*(up-bottom):up-.13*(up-bottom),iron,.326,.16);
   }
 }
 for(const [i,z] of rows.entries()){
   const westWing=i>2;
   const lines=westWing?[.56,4.14,12.08,14.58]:[.56,...col];
   for(const x of lines){
     if(shafts.some(([l,r,n,s])=>x>=l-.15&&x<=r+.15&&z>n-.24&&z<s+.24))continue;
     if(z>7&&x>55.5)continue;
     const at=x===.56?l2:x<30?west:0;
     stack([x,z],at,[l2,l3,low].filter(y=>y>at&&(y!==low||x<22.65)),top(x)-roof,'Glulam column',x!==.56);
   }
   for(const y of [l2,l3,low]){
     const stop=westWing?15.25:y===low?22.65:z===rows[0]?59.18:z===rows[1]?56.91:57.57;
     const steelEnd=y===l2&&(westWing||z<17);
     if(steelEnd){
       J('Cantilever steel girder',[0,z],[12.08,z],y-floor-.29,.25,.58);
       for(const sign of [-1,1])H('Glulam seat on steel girder',[0,z+sign*.192],[12.08,z+sign*.192],y-floor-.23,wood,.134,.46);
     }
     // A steel girder clears the lecture room between the CLT stair
     // and the east support. No orthogonal grid in the open studio.
     const carry=y===l2&&i===1;
     const zbeam=y-floor-bd/2;
     if(carry)J('Lecture hall transfer girder',[14.58,z],[X+4*bay,z],y-floor-.31,.28,.62);
     const seg=carry?[[12.08,14.58],[X+4*bay,stop]]:[[steelEnd?12.08:0,stop]];
     for(const [a,b] of seg)H('Glulam floor beam',[a,z],[b,z],zbeam,wood,bw,bd);
   }
   const limit=westWing?15.25:z===rows[0]?59.18:z===rows[1]?56.91:57.57;
   for(const [a,b] of [[0,Math.min(limit,ridge)],[ridge,limit]])if(b>a)
     B('Glulam rafter',[a,z],[b,z],top(a)-roof-.216,top(b)-roof-.216,wood,bw,.432);
 }
 for(const [a,b] of [[[4.14,30.08],[12.08,30.08]],[[26.165,.68],[33.48,.68]]]){
   const start=a[0]<30?west:0;
   const levels=start===west?[west,l2,l3,low,top(b[0])]:[start,l2,l3];
   for(let k=1;k<levels.length;k++)brace(a,b,levels[k-1],levels[k]);
 }
 // Steel collector carries the first floor over the setback.
 for(const y of [l2,l3,low]){
   H('Studio perimeter girder',[.56,0],[.56,31.45],y-floor-bd/2,wood,bw,bd);
   H('Gallery beam',[14.58,17.22],[14.58,31.45],y-floor-bd/2,wood,bw,bd);
   H('Entrance link beam',[15.64,30.08],[15.64,inner(15.64)],y-(y===low?roof:floor)-bd/2,wood,bw,bd);
   H('Entrance link header',[14.58,30.08],[X,30.08],y-(y===low?roof:floor)-bd/2,wood,bw,bd);
   H('Atrium gallery trimmer',[X,17.22],[endX,17.22],y-(y===low?roof:floor)-bd/2,wood,bw,bd);
   if(y===l2)H('Walkway rim',[X,17.98],[endX,17.98],y-floor-.155,wood,.21,.31);
   for(let j=0;j<5;j++){
     const x=X+2*j*bay;
     H('Gallery outrigger',[x,15.38],[x,19.25],y-(y===low?roof:floor)-.19,wood,.27,.38);
   }
   const seat=y-(y===low?roof:floor);
   for(let j=0;j<8;j++){
     const a=southLine(j,0),b=southLine(j,1);
     if(j===0&&y===l2)J('South steel transfer beam',a,b,seat-.27,.254,.54);
     else H('South glulam beam',a,b,seat-.5*bd,wood,bw,bd);
     if(y===l2)for(const f of [.045,.48,.948]){
       const c=mix(a,b,f);
       if(f<.1&&c[0]>X-.5&&c[0]<endX+.5)continue;
       if(shafts.some(([l,r,n,s])=>c[0]>=l-.15&&c[0]<=r+.15&&c[1]>n-.24&&c[1]<s+.24))continue;
       const first=(f>.9&&c[0]>55||f<.1&&j===0||j===7)?l2:0;
       stack(c,first,first?[l3]:[l2,l3],low-roof,'Workshop column',!first);
     }
   }
   for(const t of [.48,.948])H('South longitudinal girder',southLine(0,t),southLine(7,t),seat-.21,wood,bw,.42);
   H('Courtyard perimeter beam',nose,k3,seat-.23,wood,bw,.46);
   for(const [a,b] of [[[endX,15.38],[endX,inner(endX)]],[[56.36,15.38],[57.83,inner(57.83)]]])
     H('East wing beam',a,b,seat-.20,wood,bw,.40);
   H('East lobby girder',[endX,21.45],[58.02,21.45],seat-.20,wood,bw,.40);
 }
 for(const a of [[endX,21.45],[53.08,21.45],[53.08,15.38],[56.36,15.38]])stack(a,a[0]>55&&a[1]<17.22?l2:0,[l2,l3].filter(v=>v!==l2||a[0]<55),a[1]>17.22?low-roof:top(a[0])-roof);
 for(const y of [0,l2,l3])brace(southLine(0,.045),southLine(0,.948),y,y===0?l2:y===l2?l3:low,y===l2?-1:1);
 // Reactions at the south ends of the garden chords are carried by
 // columns along the oblique wall, independently of the north transfer.
 for(let i=0;i<=7;i++){
   const x=X+i*bay;
   stack([x,inner(x)],x<33.5?west:0,[l2,l3],low-roof,'Garden south column');
 }
 for(const x of [X,endX]){
   const a=[x,z0],base=x===X?west:0;
   P('Truss footing',R(x-.82,x+.82,z0-.82,z0+.82),base-1.08,.46,cement);
   U(a,base-1.08,base-.30,cement,.68,.73,'Concrete truss plinth');
   U(a,base,l3-floor-18*inch,wood,bw,25.5*inch,'Truss end column');
 }
}
function zipper({g,A,U,H,B,P}){
 const deck=l3-floor,axis=deck-9*inch,lo=axis,hi=low-roof-.15;
 const n=i=>[X+i*bay,z0],s=i=>[X+i*bay,inner(X+i*bay)];
 // Steel web members and chords share the same gusset nodes.
 for(const y of [lo,hi])H('Steel transfer chord',n(0),n(7),y,steel,.28,.30);
 for(let i=0;i<=7;i++){
   const p=n(i),q=s(i);
   H('Glulam zipper chord',p,q,axis,wood,.28,18*inch);
   U(p,lo,hi,steel,.155,.18,'Transfer vertical');
   for(const j of [p,q])g.box(j===p?'Steel heel shoe':'South steel end cap',A(j,axis),[.375,18*inch,j===p?.39:.61],iron);
   if(!i)continue;
   B('Transfer diagonal',n(i-1),p,hi,lo,steel,.105,.14);
   B('Transfer diagonal',n(i-1),p,lo,hi,steel,.105,.14);
   // Each bay has a different true length. Locate the pin axes in
   // the actual trapezoid, with no generic rectangular truss copies.
   const m=(i-.5)/7,x=X+(i-.5)*bay;
   const c=[x,deck-(9-2*m)*ft+.075,(z0+inner(x))/2];
   g.tube('Central steel bullet hub',[x,c[1]-.155,c[2]],[x,c[1]+.175,c[2]],.272,iron);
   for(const j of [i-1,i]){
     const dir=j===i?-1:1;
     for(const t of [.317,.683,0,1]){
       const strut=t>0&&t<1;
       const q=mix(n(j),s(j),t),d=A(q,strut?deck-.462:axis-.11);
       d[0]+=dir*(strut?.077:.105);
       if(!strut)d[2]+=t===0?.165:-.257;
       const node=[x-dir*(strut?.129:.082),c[1]+(strut?.119:-.105),c[2]+(t<.5?-1:1)*(strut?.152:.222)];
       const h=mix(node,d,.012);
       const leg=Math.hypot(...d.map((v,i)=>v-h[i]));
       const from=mix(h,d,.218/leg),to=mix(d,h,strut?.207/leg:.33/leg);
       if(strut){
         g.box('Chord connection plate',[q[0]+dir*.065,deck-.457,q[1]],[.147,.068,.285],steel);
         g.tube('Cast steel timber socket',node,from,.119,steel);
         g.tube('Glulam compression strut',from,to,4.5*inch,wood);
         g.tube('Cast steel timber socket',to,d,.119,steel);
       }else{
         g.tube('Tension rod clevis',node,from,.042,steel);
         g.tube('Steel tension rod',from,to,.75*inch,iron);
         g.tube('Tension rod clevis',to,d,.042,steel);
       }
     }
   }
 }
 // A folded CLT stair hangs on the commons side of the transfer truss.
 const x0=X+1.42,x1=endX-1.42,zz=18.58,b=1.20;
 for(let j=0;j<2;j++){
   const y=j?l2:west,Y=j?l3:l2;
   const l=j?x1:x0,r=j?x0:x1,num=Math.ceil((Y-y)/.18),run=.295*num;
   
   const edge=x1-((x1-x0)-.295*Math.ceil((l3-l2)/.18))/2;
   const a=j?edge:edge-run,e=j?edge-run:edge;
   for(const [L,R,h] of [[l,a,y],[e,r,Y]]){
     if(j===1||h===west)continue;
     P('CLT stair landing',Rct(L,R),h,.172,clt);
     function Rct(u,v){return [[Math.min(u,v),zz-b/2],[Math.max(u,v),zz-b/2],[Math.max(u,v),zz+b/2],[Math.min(u,v),zz+b/2]];}
   }
   B('Suspended CLT stair flight',[a,zz],[e,zz],y-.09,Y-.09,clt,b,.173);
   for(let i=0;i<num-(j===1?1:0);i++){
     const x=a+(e-a)*(i+.5)/num;
     g.box('Glulam stair tread',[x,y+(i+1)*(Y-y)/num-.065,zz],[.295,.13,b],wood);
   }
   for(const u of [a,e])for(const z of [zz-b*.42,zz+b*.42]){
     const low=u===a?y:Y;
     if(low===west||low>=l3-.5)continue;
     const v=[u,lo-.13,z];
     g.tube('Stair suspension rod',[u,low-.18,z],v,.014,iron);
     H('Hanger seat',[u,zz-b*.5],[u,z0],lo-.13,steel,.125,.14);
     H('Stair hanger plate',[u,zz-b*.5],[u,zz+b*.5],low-.18,steel,.09,.045);
   }
 }
}
export function buildFrame(g){
 const a=assembly(g,0);
 base(a);towers(a);floors(a);frame(a);zipper(a);
}
