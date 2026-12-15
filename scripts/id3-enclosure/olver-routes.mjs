// Every formed sheet must have a route through its mechanical supports.
// The daylight opening must still work if the glass and frame are removed.
import assert from 'node:assert/strict';
import data from '../../teaching/id3/morphology/enclosure/handbook/installed/olver.js';
import {readFittings} from '../../teaching/id3/morphology/enclosure/handbook/fitted-interfaces.js';

const [shapes,records,scale]=await readFittings(data);
const sheets=new Set();
let overWindow=0;
for(const [id,r] of records.entries()){
  const [cat,uid,name,,,unit,,shape]=r;
  if(name!=='Formed aluminium face')continue;
  assert(!sheets.has(unit),uid+' split face');
  sheets.add(unit);
  const [nx,nz]=cat===2?[-1,0]:unit.split('/').slice(1,3).map(Number);
  const depth=[],xyz=shapes[shape][0];
  for(let j=0;j<xyz.length;j+=3)depth.push((nx*xyz[j]+nz*xyz[j+2])*scale);
  assert(Math.abs(Math.max(...depth)-Math.min(...depth)-.002032)<.000001,uid+' incorrect skin thickness');
  const path=[];
  for(let j=id;j>=0;j=records[j][9]){
    assert(path.length<64,uid+' attachment cycle');
    const part=records[j];
    path.push(part[2]);
    if(part[0]===0)break;
  }
  if(path.includes('Window header'))overWindow++;
  assert(!path.some(x=>/Window jamb|Recessed glazing/.test(x)),uid+' through glazing');
  let at=0;
  for(const target of ['Cassette head screw','Furring face for panel screws','Furring-to-clip screw','Clip outer leg',
    'Clip web through insulation','Clip inside leg','Clip-to-stud screw','Cold-formed steel C-stud',
    'Steel track seat','Track angle against deck','Track anchor into concrete']){
    at=path.indexOf(target,at);
    assert(at>=0,uid+' missing '+target+' in '+path.join(' / '));
    at++;
  }
  assert(['Studio · concrete topping','First floor','Workshop slab'].includes(path.at(-1)),uid);
}
assert(sheets.size>0&&overWindow>0);
console.log(sheets.size,'paths to concrete,',overWindow,'over windows');
