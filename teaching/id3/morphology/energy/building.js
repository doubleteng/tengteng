import {fabric} from './fabric.js';
import {installed} from './installed.js';
import {walls} from './walls.js';
import {roofs} from './roofs.js';
import {solar} from './solar.js';

export async function construct(project){
 const id=project.modelId,f=fabric();
 if(id===11||id===14)await installed(f,id);
 else if(id<8)walls(f,id);
 else if(id<22)roofs(f,id);
 else solar(f,id);
 f.bake();
 const center=f.bounds.getCenter(f.units[0].origin.clone());
 const score=u=>Math.abs(u.origin.x-center.x)+Math.abs(u.origin.z-center.z)*1.4+Math.abs(u.origin.y-center.y)*.24+(id===14&&u.normal.x>0?15:0);
 f.defaultUnit=f.units.reduce((a,b)=>score(a)<score(b)?a:b);
 return f;
}
