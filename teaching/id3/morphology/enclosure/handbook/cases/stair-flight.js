// A single cast flight between landings. The treads and the inclined waist share one section.
// The first walking surface is one riser above the departure landing.
export function concreteFlight(g,name,left,right,start,end,lower,upper,risers,waist,color){
  const run=(end-start)/risers,rise=(upper-lower)/risers;
  const section=[[lower-waist,start]];
  for(let i=0;i<risers;i++)section.push([lower+(i+1)*rise,start+i*run],[lower+(i+1)*rise,start+(i+1)*run]);
  section.push([upper-waist,end]);
  g.plate(name,section.map(([y,z])=>[left,y,z]),[right-left,0,0],color);
}
