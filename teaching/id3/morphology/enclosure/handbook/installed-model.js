import {profileIndices,profilePoints} from './profile-lines.js';
import {local,worldBox} from './integrated-model.js';
import {limits} from './solid-section.js';

// Every scale reads the same installed triangles. The zone is a set of ids,
// never a second wall, and the load-bearing set includes its structural parts.
export class InstalledModel{
  constructor(project,zone,[shapes,records,step=1e-8]){
    this.project=project;this.zone=zone;this.parts=[];this.units=new Map();this.frame=[];this.zoneParts=[];
    const pos=new Float64Array(records.reduce((n,q)=>n+3*shapes[q[7]][1].length,0));
    this.geometry={batches:new Map([[0,{pos}]]),parts:this.parts};
    const folds=[];
    let end=0;
    for(const [cat,uid,name,layer,color,unit,assembly,shape,ref,next,near] of records){
      const [coords,indices]=shapes[shape],vertices=[],start=end;
      for(let j=0;j<coords.length;j+=3)vertices.push([(ref[0]+coords[j])*step,(ref[1]+coords[j+1])*step,(ref[2]+coords[j+2])*step]);
      for(const i of indices){const v=vertices[i];pos[end++]=v[0];pos[end++]=v[1];pos[end++]=v[2];}
      const verts=vertices.map(v=>local(zone,v)),scope=cat===0?'structure':cat===1?'enclosure':'zone';
      const p={scope,uid,name,layer,color,unit,assembly,next,near,key:0,id:this.parts.length,
        start,end,bb:limits(vertices),localBounds:limits(verts),frame:cat===0||cat===3,studyWall:cat>=2};
      folds[shape]??=profileIndices(vertices,indices);
      p.lines=profilePoints(vertices,folds[shape]);
      this.parts.push(p);
      if(p.frame)this.frame.push(p);
      if(cat<2)continue;
      const faces=[];
      for(let i=0;i<indices.length;i+=3)faces.push(indices.slice(i,i+3));
      p.localSolid={verts,faces};
      this.zoneParts.push(p);
      if(!this.units.has(unit))this.units.set(unit,[]);
      this.units.get(unit).push(p);
    }
    this.bounds=limits(this.parts.flatMap(p=>[p.bb.lo,p.bb.hi]));
    this.zoneBox=limits(this.zoneParts.flatMap(p=>[p.localBounds.lo,p.localBounds.hi]));
    this.worldZone=worldBox(zone,this.zoneBox);
  }
}
