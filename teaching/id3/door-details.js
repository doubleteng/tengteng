// A registered GLB remains usable on its own. Door recognition can split glass
// and hardware out of large static draws without shipping the building twice.
export async function readGeometry(url) {
 const response=await fetch(url);
 if(!response.ok)throw Error('The project model could not be downloaded.');
 const bytes=await response.arrayBuffer();
 const magic=new Uint8Array(bytes,0,2);
 if(magic[0]!==31||magic[1]!==139)return bytes;
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

export function withDoorDetails(base,detail) {
 const source=new DataView(base), patch=new DataView(detail);
 const start=28+source.getUint32(12,true);
 const header=patch.getUint32(0,true), common=patch.getUint32(4,true);
 if(common!==base.byteLength-start||header+8>detail.byteLength||
    patch.getUint32(8,true)!==0x46546c67||patch.getUint32(20,true)+28!==header||
    patch.getUint32(16,true)!==common+detail.byteLength-8)throw Error('Door detail version mismatch');
 const result=new Uint8Array(common+detail.byteLength-8);
 result.set(new Uint8Array(detail,8,header));
 result.set(new Uint8Array(base,start),header);
 result.set(new Uint8Array(detail,8+header),header+common);
 return result.buffer;
}

export async function projectGeometry(url,detail) {
 if(!detail||url.searchParams.get('v')!==detail.version)return readGeometry(url);
 const [base,delta]=await Promise.all([readGeometry(url),readGeometry(new URL(detail.file,url)).catch(()=>null)]);
 if(!delta)return base;
 try{return withDoorDetails(base,delta);}catch{return base;}
}
