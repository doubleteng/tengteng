import {otherWindows} from './other-windows.js?v=trim8';
import {vaults} from './vaults.js?v=trim8';
import {academy} from './groningen.js?v=trim8';
import {finishes} from './finishes.js?v=trim8';
import {bregenz} from './bregenz.js?v=trim8';
import {fabric} from './fabric.js?v=trim8';
import {installed} from './installed.js?v=trim8';
import {walls} from './walls.js?v=trim8';
import {roofs} from './roofs.js?v=trim8';
import {solarWest as solarMid} from './solarMid.js?v=trim8';
import {solarWest} from './solarWest.js?v=trim8';
import {solar} from './solar.js?v=trim8';

export async function construct(project){
 const id=project.modelId,f=fabric();
 if(id===11||id===14)await installed(f,id);
 else if(id===2)bregenz(f);
 else if(id<8)walls(f,id);
 else if(id<15)vaults(f,id);
 else if(id<22)roofs(f,id);
 else if(id===24)academy(f);
 else if(id<=26)solarWest(f,id);
 else if(id<=30)solarMid(f,id);
 else solar(f,id);
 otherWindows(f,id);
 finishes(f,id);
 const center=f.bounds.getCenter(f.units[0].origin.clone());
 const score=u=>id===6&&u.title!=='Chapel clerestory'?1e4:id===16?Math.hypot(u.origin.x,u.origin.z):(id===24&&u.L<1.09?50:0)+Math.abs(u.origin.x-center.x)+Math.abs(u.origin.z-center.z)*1.4+Math.abs(u.origin.y-center.y)*.24+(id===14&&u.normal.x>0?15:0)+([0,2,3,5].includes(id)&&u.normal.x>-.5?30:0);
 f.defaultUnit=f.units.filter(u=>!u.secondary).reduce((a,b)=>score(a)<score(b)?a:b);
 return f;
}
