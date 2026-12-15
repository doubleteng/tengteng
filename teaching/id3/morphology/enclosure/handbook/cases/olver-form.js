// Shared survey coordinates in metres. X east, Z south. Y = 0 at the
// Stockbridge entrance. Plan stations traced on Level 2 and registered
// to the seven 12 ft garden bays. Never offset a second study wall.
export const ft=.3048,inch=ft/12, bay=12*ft;
export const high=63*ft,low=43*ft,l3=29*ft,l2=15*ft,west=-5*ft,basement=-16*ft;
export const topping=4*inch, acoustic=inch, timber=6.875*inch, floor=timber+acoustic+topping;
export const roof=9.625*inch, bw=14.25*inch,bd=16.5*inch,cd=22.5*inch;
export const X=18.85, endX=X+7*bay, z0=19.25;
export const inner=x=>z0+54*ft-(x-X)*.25, outer=x=>inner(x)+14.72;
export const ridge=48.25, top=x=>low+(high-low)*Math.max(0,1-x/ridge);
export const rectangle=(l,r,n,s)=>[[l,n],[r,n],[r,s],[l,s]];
export const rows=[.68,8.03,15.38,22.73,30.08];
export const col=[4.14,12.08,14.58,X,X+2*bay,X+4*bay,X+6*bay,48.15,56.36];
export const end=[59.62,0], k1=[57.14,7.78],k2=[58,17.22],k3=[59,inner(59)],se=[59.65,outer(59.65)];
export const sw=[12.78,outer(12.78)],nose=[6,inner(6)];
export const north=[[0,0],end,k1,k2,[0,17.22]], studio=rectangle(0,15.25,17.22,31.45);
export const east=[[endX,17.22],k2,k3,[endX,inner(endX)]];
export const south=[nose,k3,se,sw];
export const gallery=[[15.25,17.22],[X,17.22],[X,inner(X)],[15.25,inner(15.25)]];
export const garden=[[X,z0],[endX,z0],[endX,inner(endX)],[X,inner(X)]];
export const southBay=[.60,6.95,13.82,21.12,28.09,35.52,42.03,48.1];
export const mix=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));
export const southLine=(i,t)=>mix([6+southBay[i],inner(6+southBay[i])],[12.78+southBay[i]*.944,outer(12.78+southBay[i]*.944)],t);
export const court1=[4.14,31.45],court2=[15.25,31.45],court3=[15.25,inner(15.25)];
export const fourth=rectangle(0,22.65,0,17.22);
// Stair and service shafts, located from both plans. Door sides are
// split at the landing, not omitted for the full height of a core.
export const shafts=[
  [12.05,14.66,9.76,15.27,'West stair','E',true],
  [53.08,56.03,26.54,30.98,'East stair','W',false],
  [X,22.48,12.11,15.33,'Lift','S',true],
  [12.05,14.66,7.81,9.76,'West riser','W',true],
  [44.69,46.91,2.31,9.37,'North riser','E',false],
  [53.08,56.03,31.78,34.12,'South riser','N',false],
  [37.06,38.44,12.22,15.19,'Studio riser','W',false],
];
export const holes=shafts.map(([l,r,n,s])=>rectangle(l+.125,r-.125,n+.125,s-.125));
export const lights=[1,3,5].map(i=>rectangle(X+i*bay+.58,X+(i+1)*bay-.58,z0+3.2,z0+6.15));
export const wood='#b77e47',clt='#d7ae7e',steel='#526573',cement='#b9b6ab',iron='#434f59';
export const rake=(r,x,left)=>{
 const pts=[];
 for(let i=0;i<r.length;i++){
   const b=r[i],a=r[(i+r.length-1)%r.length],A=left?a[0]<x:a[0]>x,B=left?b[0]<x:b[0]>x;
   if(A!==B)pts.push(mix(a,b,(x-a[0])/(b[0]-a[0])));
   if(B)pts.push(b);
 }
 return pts;
};
export const galleryRoof=[[15.25,17.22],[X,17.22],[X,inner(X)],[15.25,inner(15.25)]];
