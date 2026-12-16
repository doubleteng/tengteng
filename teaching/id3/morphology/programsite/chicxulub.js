// Registered to the MMX ground plan. All dimensions are sheet units.
// CL02 fixes the slopes, CT01 the paired posts. Sections are illustrative.
const steel=0xe1ded4,plaster=0xe8b892,concrete=0xb8ab99,metal=0xa8aaa4,skin=0xe7e6dd;
const pitch=14.58;
export function chicxulub(k){
 const {block,face,rod,set}=k;
 // Closed plates with plumb end cuts.
 function solid(l,c,t,...p){
  const q=p.map(([x,z,h])=>[x,z,h+t]);
  face(l,c,...p);face(l,c,...q.slice().reverse());
  p.forEach((a,i)=>{const j=(i+1)%p.length;face(l,c,a,p[j],q[j],q[i]);});
 }
 const rows=[[272,243.5,3],[330.3,228.92,3],[388.6,214.34,3],[446.9,83.12,11]];
 rows.forEach(([x,start,n],i)=>{
  set(i);
  const end=start+n*pitch,a=start-pitch/2,b=end+pitch/2,mid=(a+b)/2;
  const top=u=>14.6+Math.abs(u)*.713;
  const pt=(u,z,h=0)=>[x+u,z,top(u)+h];
  function slope(l,c,u,v,z,w,h,t){
   solid(l,c,t,pt(u,z-w/2,h),pt(v,z-w/2,h),pt(v,z+w/2,h),pt(u,z+w/2,h));
  }
  block(0,x,mid,-.57,30,1.14,end-start+1.2,concrete);
  for(const s of [-1,1]){
   block(0,x+s*14,mid,-1.56,2.55,.84,end-start+1.2,concrete);
   block(1,x+s*14,mid,13.65,1.2,1.9,end-start+1,steel);
   slope(2,steel,s*13.58,s*14.5,mid,b-a,-.76,.76);
   block(2,x+s*27.85,mid,top(27.85)+.44,.5,.88,b-a,steel);
   // Framing at the dividing walls, plus the two projecting verge frames.
   for(let j=-1;j<=n+1;j++){
    const z=j<0?a+.29:j>n?b-.29:start+j*pitch;
    slope(2,steel,s*1.1,s*27.6,z,.58,0,.83);
    if(j<0||j>n)continue;
    const passage=i===3&&(j===6||j===7);
    const fin=i===3&&(j===1||j===2||j===4||passage);
    const u=fin?10.6:0,v=14.5;
    if(passage&&s===1){
     block(1,x,z,13.65,21.2,1.9,1,steel);
     for(const side of [-1,1])rod(2,[x+10.6*side,z,14.6],[x+6.7*side,z,top(6.7)],.52,steel);
    }
    // Front lintel is continuous. Stop upper fins at the longitudinal seat.
    block(1,x+s*(u+v)/2,z,6.35,v-u,12.7,1,plaster);
    const lo=Math.max(1.1,u),hi=13.58;
    for(const dz of [-.5,.5]){
     const Z=z+dz;
     face(1,plaster,[x+s*lo,Z,14.6],[x+s*hi,Z,14.6],pt(s*hi,Z),pt(s*lo,Z));
    }
    // Bearing tongue below the continuous seat.
    slope(1,plaster,s*hi,s*14.5,z,1,-1.51,.75);
    block(1,x+s*14.04,z,(top(hi)-1.51+14.6)/2,.92,top(hi)-1.51-14.6,1,plaster);
    face(1,plaster,pt(s*lo,z-.5),pt(s*lo,z+.5),pt(s*hi,z+.5),pt(s*hi,z-.5));
    for(const r of [lo,hi])face(1,plaster,[x+s*r,z-.5,14.6],[x+s*r,z+.5,14.6],pt(s*r,z+.5),pt(s*r,z-.5));
    block(1,x+s*(u+13.4)/2,z,13.65,13.4-u,1.9,1,plaster);
    if(j===n)continue;
    const Z=z+pitch/2;
    if(i===3&&j>=5&&j<8)continue;
    if(i===3&&j<3){
     if(j!==1)block(1,x+s*14,Z,6.35,1,12.7,pitch-1,plaster);
     block(1,x+s*5,Z,6,1,12,pitch-1,plaster);
     for(const off of [-2,2])block(1,x+s*9.25,Z+off,4,8.5,8,.32,plaster);
    }else{
     block(1,x+s*14,Z,2.13,.86,4.26,pitch-1,plaster);
     block(1,x+s*14,Z,4.4,1.58,.28,pitch-1,concrete);
     const drop=(i+j+(s>0?1:0))%3===0?8.16:1.7;
     block(1,x+s*14,Z,12.7-drop/2,.24,drop,pitch-1,steel);
     for(let r=.35;r<drop;r+=.43)block(1,x+s*14.14,Z,12.7-r,.04,.045,pitch-1,metal);
    }
   }
   // Furring between rafters and round lining, parallel to the valley.
   for(let j=0;j<=n+1;j++)slope(3,steel,s*1.1,s*27.6,a+(j===0?.25:j===n+1?n+.75:j)*pitch,.32,.36,.47);
   for(let r=0;r<75;r++){
    const u=s*(1.1+(r+.5)*26.5/75);
    if(r%15===7){
     slope(3,steel,u-.14,u+.14,mid,b-a,.83,.45);
     continue;
    }
    rod(3,pt(u,a,.83+.221),pt(u,b,.83+.221),.36,[0xb48053,0xc99157,0xdba86e,0xbe8953][r%4],.36,true);
   }
   slope(4,skin,s*1.1,s*28.1,mid,b-a,1.28,.19);
   for(let r=0;r<=n*6+6;r++)slope(4,steel,s*1.1,s*28.1,a+.06+r*(b-a-.12)/(6*n+6),.12,1.47,.09);
  }
  // Valley girder, upstands and recessed drainage channel.
  block(2,x,mid,15.01,2.2,.82,b-a,steel);
  block(4,x,mid,15.5,2.2,.16,b-a,metal);
  for(const s of [-1,1])block(4,x+s*1.03,mid,16.21,.14,1.26,b-a,metal);
  for(let j=0;j<n;j++){
   if(i===3&&j>=5&&j<8)continue;
   const from=i===3&&[1,2,4].includes(j)?0:.5;
   const to=i===3&&[0,1,3].includes(j)?0:.5;
   block(1,x,start+(j+.5)*pitch+(from-to)/2,7.3,.9,14.6,pitch-from-to,plaster);
  }
  if(i<3){
   const Z=rows[i+1][1]+rows[i+1][2]*pitch+pitch/2;
   for(const z of [a+.29,start,start+pitch,start+2*pitch,Z-.29]){
    block(2,x+29.15,z,top(27.85)+.5,2.1,.64,.52,steel);
    block(4,x+29.15,z,top(27.85)+1.139,2.1,.638,.34,metal);
   }
   block(4,x+29.15,(a+Z)/2,top(28.1)+1.36,2.1,.16,Z-a,0xb6d9df);
  }
 });
 court(k,solid);
 set(-1);
 for(const [x,z] of [[90,228],[149,213],[191,228],[118,242],[318,163],[318,120],[352,140],[308,140],[65,92],[210,191],[122,191]]){
  for(const s of [-1,1])block(6,x+(z===140?0:s*7.3),z+(z===140?s*7.3:0),1.08,z===140?2.3:12.7,2.16,z===140?12.7:2.3,0x99978e);
 }
}

function court({set,block,rod},solid){
 set(4);
 const X=54.2,w=43.4,A=99,B=184,H=37.2,R=43.6;
 const cable=(a,b)=>rod(2,a,b,.14,0x707471,.14,true);
 for(let i=0;i<=4;i++){
  const x=X+i*w;
  for(const [z,s] of [[A,-1],[B,1]]){
   const out=z+s*7,mid=z+s*3.5;
   block(0,x,mid,-6.4,11,2,16,concrete);
   block(0,x,mid,-2.7,6,5.4,9.8,concrete);
   for(const u of [z,out]){
    block(0,x,u,.15,1.85,.3,1.85,metal);
    block(1,x,u,(R+.3)/2,.96,R-.3,.96,steel);
   }
   const levels=[12.4,24.8,H,R];
   levels.forEach((h,j)=>{
    block(1,x,mid,h-.4,.76,.8,6.04,steel);
    if(!j)return;
    const a=levels[j-1],b=h-.8;
    for(const d of [-1,1])rod(1,[x+d*.16,mid+s*d*3.02,a],[x+d*.16,mid-s*d*3.02,b],.3,steel);
   });
   if(i===4)continue;
   block(2,x+w/2,out,R-.4,w-.96,.8,.78,steel);
   block(2,x+w/2,mid,R-.4,.64,.8,7,steel);
   cable([x,z,.3],[x+w,z,H-.5]);cable([x+w,z,.3],[x,z,H-.5]);
  }
  block(2,x,(A+B)/2,H-.53,1,1.06,B-A-.96,steel);
  if(i===4)continue;
  const ridge=x+w/2;
  // End gables have a bottom tie and centre post. Interior rafters
  // repeat between the longitudinal valley beams, clear of the floor.
  for(let j=0;j<=8;j++){
   const z=A+j*(B-A)/8;
   if(!j||j===8){
    block(2,ridge,z,H-.46,w-.96,.92,.84,steel);
    block(2,ridge,z,(H+R-.84)/2,.72,R-H-.84,.72,steel);
   }
   for(const s of [-1,1]){
    const p=(r,Z,t=0)=>[ridge+s*r*w/2,Z,R-r*(R-H)+t];
    const l=j===0||j===8?2:3;
    const cut=1-.5/(w/2);
    solid(l,steel,-.84,p(0,z-.36),p(cut,z-.36),p(cut,z+.36),p(0,z+.36));
    if(l===3)block(2,ridge+s*(w/2-.86),z,H-.79,.72,.17,1.04,steel);
    if(j)continue;
    for(const r of [.018,.25,.5,.75,.966]){
     block(3,ridge+s*r*w/2,(A+B)/2,R-r*(R-H)+.275,.36,.55,B-A+.72,metal);
    }
    solid(4,skin,.15,p(0,A-.36,.55),p(.974,A-.36,.55),p(.974,B+.36,.55),p(0,B+.36,.55));
    for(let m=0;m<91;m++){
     const Z=A+m*(B-A)/90;
     solid(4,steel,.1,p(0,Z-.07,.7),p(.974,Z-.07,.7),p(.974,Z+.07,.7),p(0,Z+.07,.7));
    }
   }
  }
  block(4,ridge,(A+B)/2,R+.78,1,.16,B-A+.72,steel);
  for(const z of [A,(A+B)/2]){
   cable([x,z,H+1.1],[ridge,z+(B-A)/2,R+1.2]);
   cable([ridge,z,R+1.2],[x,z+(B-A)/2,H+1.1]);
   cable([ridge,z,R+1.2],[x+w,z+(B-A)/2,H+1.1]);
   cable([x+w,z,H+1.1],[ridge,z+(B-A)/2,R+1.2]);
  }
 }
 for(let i=0;i<=4;i++){
  const x=X+i*w;
  block(4,x,(A+B)/2,H+.14,1.12,.22,B-A+.72,metal);
  for(const s of [-1,1])block(4,x+s*.5,(A+B)/2,H+.56,.1,.62,B-A+.72,metal);
  for(const z of [A,(A+B)/2,B])block(2,x,z,H+.57,.4,1.14,.4,steel);
  if(i<4)for(const z of [A,(A+B)/2,B])block(3,x+w/2,z,R+.6,.28,1.2,.28,steel);
 }
}
