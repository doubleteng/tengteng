import {vaults} from './vaults.js?v=site5';
import {academy} from './groningen.js?v=site5';
import {finishes} from './finishes.js?v=site5';
import {bregenz} from './bregenz.js?v=site5';
import {fabric} from './fabric.js?v=site5';
import {installed} from './installed.js?v=site5';
import {walls} from './walls.js?v=site5';
import {roofs} from './roofs.js?v=site5';
import {solarWest} from './solarWest.js?v=site5';
import {solar} from './solar.js?v=site5';

export async function construct(project){
 const id=project.modelId,f=fabric();
 if(id===11||id===14)await installed(f,id);
 else if(id===2)bregenz(f);
 else if(id<8)walls(f,id);
 else if(id<15)vaults(f,id);
 else if(id<22)roofs(f,id);
 else if(id===24)academy(f);
 else if(id<=30)solarWest(f,id);
 else solar(f,id);
 finishes(f,id);
 const center=f.bounds.getCenter(f.units[0].origin.clone());
 const score=u=>id===16?Math.hypot(u.origin.x,u.origin.z):(id===24&&u.L<1.09?50:0)+Math.abs(u.origin.x-center.x)+Math.abs(u.origin.z-center.z)*1.4+Math.abs(u.origin.y-center.y)*.24+(id===14&&u.normal.x>0?15:0);
 f.defaultUnit=f.units.reduce((a,b)=>score(a)<score(b)?a:b);
 return f;
}
