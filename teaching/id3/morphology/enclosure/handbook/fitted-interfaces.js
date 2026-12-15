// The issue-specific interface meshes are prepared by solid intersection/difference
// in double precision. Coordinates are relative to the uncut member. A guard on
// its original installed bounds prevents a stale cut if a drawing location changes.
export async function readFittings(packed){
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(packed):decodeBytes(packed);
  function decodeBytes(s){
    const str=atob(s),dest=new Uint8Array(str.length);
    for(let i=0;i<dest.length;i++)dest[i]=str.charCodeAt(i);
    return dest;
  }
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(stream).text());
}
export function fittedPart(fittings,uid,bounds){
  if(!fittings)return null;
  const [members,shapes]=fittings,record=members[uid];if(!record)return null;
  const [index,original]=record;
  if([...bounds.lo,...bounds.hi].some((n,i)=>Math.abs(n-original[i])>.000001))return null;
  const [points,faces]=shapes[index];
  return {vertices:points.map(p=>p.map((n,i)=>bounds.lo[i]+n*1e-7)),faces};
}
