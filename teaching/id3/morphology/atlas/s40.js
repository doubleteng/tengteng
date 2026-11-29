(function () {
  const pitch=28.8/17;
  const grid=(x,z)=>(x-(.39-.12*z)+14.4)/pitch;
  function frameIndexAtFirstFloor(p){
    // A beam prism keeps four vertices on each fabricated end.
    const a=[0,3,4,7].map(i=>p.pts[i]), b=[1,2,5,6].map(i=>p.pts[i]);
    const mean=(arr,k)=>arr.reduce((n,pt)=>n+pt[k],0)/4;
    const z0=mean(a,2),z1=mean(b,2);
    return grid(mean(a,0)+(mean(b,0)-mean(a,0))*(3.25-z0)/(z1-z0),3.25);
  }
  const isBoard=o=>/pine (lattice )?diagonal/.test(o.name);
  const inBay=(v,left,right)=>v>=left-.005 && v<=right+.005;
  const lattice=(o,left,right)=>{
    const [x,y,z]=o.center;
    if(isBoard(o))return o.lo[2]<.05 && o.hi[2]>9.70 && inBay(frameIndexAtFirstFloor(o),left,right);
    if(["Slab above basement","Lower basement slab","Basement retaining wall"].includes(o.name))return inBay(grid(x,0),left,right);
    if(o.name==="Inboard transverse raking strut")return inBay(grid(x,z),left,right);
    if(["Longitudinal façade beam","Outer longitudinal lattice beam"].includes(o.name)){
      const extra=z>9.3?1:0;
      return inBay(grid(x,z),left-extra,right+extra);
    }
    if(o.name==="Indicative through-bolt"||o.name.includes("sampled lattice crossing")){
      const level=Math.round(z/3.25),v=grid(x,level*3.25),offset=Math.abs(level-1)*.5;
      if(o.name.includes("sampled lattice crossing"))return left<7.5;
      for(let node=left+.5;node<right;node++)if(Math.min(Math.abs(v-node-offset),Math.abs(v-node+offset))<.01)return true;
      return false;
    }
    if(["Occupied floor or roof strip","Grating around transverse rakers","OSB roof decking","Cross-floor timber member"].includes(o.name)){
      const level=Math.round(z/3.25);
      return inBay(grid(x,level*3.25),left,right);
    }
    return false;
  };
  window.ATLAS[40].isBayBearing=o=>isBoard(o)&&o.lo[2]<.05&&o.hi[2]>9.7&&Math.abs(frameIndexAtFirstFloor(o)-8.5)<.01;
  window.ATLAS[40].sequence = {unit: "m", stages: [
    {body: "One floor-width strip includes both façades and their transverse joists. Long radiata pine boards continue past the intermediate floor rails. A bolted crossing and a board end occupy different positions.", select: o => lattice(o,8,9)},
    {body: "Several neighboring modules repeat along the office floor. The floor strips, bolted perimeter beams and more widely spaced transverse stabilizers occupy different intervals. Inspect the stair opening at building scale.", select: o => lattice(o,7,10)},
    {body: "The shop and upper offices fit between the two timber façades. A straight stair and an exterior access court connect the basement beside the shop. The stair opening connects the stacked plates. Retained houses elsewhere on site accommodate repair and support services.", select: o => ['Occupied floor or roof strip','OSB roof decking'].includes(o.name)},
    {body: "The complete timber lattices lean along the long elevation. Two cranes lifted the prefabricated façades, establishing the building edges before the floor and glazing assemblies completed the volume."}
  ]};
})();
