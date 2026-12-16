import {academy} from './groningen.js';
import {finishes} from './finishes.js';
import {bregenz} from './bregenz.js?v=light4';
import {fabric} from './fabric.js?v=light4';
import {installed} from './installed.js?v=light4';
import {walls} from './walls.js?v=light4';
import {roofs} from './roofs.js?v=light4';
import {solar} from './solar.js?v=light4';

export async function construct(project){
 const id=project.modelId,f=fabric();
 if(id===11||id===14)await installed(f,id);
 else if(id===2)bregenz(f);
 else if(id<8)walls(f,id);
 else if(id<22)roofs(f,id);
 else if(id===24)academy(f);
 else solar(f,id);
 finishes(f,id);
 const center=f.bounds.getCenter(f.units[0].origin.clone());
 const score=u=>(id===24&&u.L<1.09?50:0)+Math.abs(u.origin.x-center.x)+Math.abs(u.origin.z-center.z)*1.4+Math.abs(u.origin.y-center.y)*.24+(id===14&&u.normal.x>0?15:0);
 f.defaultUnit=f.units.reduce((a,b)=>score(a)<score(b)?a:b);
 return f;
}
