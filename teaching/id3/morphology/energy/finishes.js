import * as T from '../../lib/three.module.min.js';
import {wood,brick,stone,alu,steel,grey} from './fabric.js?v=build6';
// Reference colours are in sRGB. Keep glass and the laminated cells on their own passes.
const palette={
 0:[0xb7824e,0x96573e,0xcac4b6],1:[0xb49571,0xb2a190,0xc8c8bc],2:[0xcd9569,0x985b40,0xb2b0a7],
 4:[0xd4ad78,0xc28262,0xece9df],5:[0xb37742,0x9f6641,0xc7bdae],6:[0xb48c66,0xa27967,0xbdbdb7],
 7:[0xb9814b,0xa45f44,0xc5b9a8],8:[0xaf7645,0xa2664c,0xd6cbbb],9:[0x9b653b,0xa46244,0xd3d1c6],
 10:[0xd8b389,0xa06e52,0xe6e1d6],12:[0xd2ae77,0xa97857,0xd6d0c7],13:[0xa5683c,0x926148,0xc9b895],
 14:[0xad7547,0xa55637,0xe0d3bd],15:[0xc28b58,0xae7256,0xc9af84],16:[0xd6b382,0xae7145,0xdddcd5],
 17:[0xd9c9b7,0x986651,0xc5c2bb],18:[0x966344,0x955233,0xccc4b2],19:[0xb1946c,0x704732,0xc2bfb6],
 20:[0x986141,0xa06752,0xbcb8ac],21:[0xb5c3aa,0x966344,0xc5c4c2],24:[0x996442,0x955433,0xbbbdb3],
 28:[0xc4885c,0xb68061,0xc1bdb2],29:[0xb77a4b,0xc29d74,0xc7bdae],30:[0xdbba8b,0x9e6843,0xd4d1c6],
 32:[0xb79362,0xba7956,0xc6c5bd],33:[0xae763c,0xa6764d,0xe6e2d6],34:[0xb38b64,0xa75d40,0xc3beb1],
 36:[0xc98955,0xb86b42,0xd9bb8a],37:[0xaf8158,0x9e563b,0xbebcb4],38:[0xcc8558,0xa35837,0xd1c1a9]
};
export function finishes(f,id){
 const table=palette[id]||[wood,brick,stone];
 for(const p of f.parts){
  const index=[wood,brick,stone].indexOf(p.c);
  if(index>=0)p.c=table[index];
  else if(p.c===grey&&id===6)p.c=0xb7b7b3;
 }
 f.bake();
 const empty=new T.Data3DTexture(new Uint8Array(4),1,1,1);
 empty.needsUpdate=true;
 f.flux={tex:{value:empty},centre:{value:new T.Vector3()},active:{value:new T.Vector3()}};
 for(const obj of f.batches){
  if(!obj.isMesh||obj.material.transparent)continue;
  const rgb=c=>new T.Color(c).toArray().map(x=>x.toFixed(6)).join(',');
  obj.material.customProgramCacheKey=()=>String(id);
  obj.material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 metre;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmetre=position;');
   Object.assign(s.uniforms,{bounceCache:f.flux.tex,receiverOrigin:f.flux.centre,receiverScale:f.flux.active});
   s.fragmentShader='uniform highp sampler3D bounceCache; uniform vec3 receiverOrigin; uniform vec3 receiverScale; varying vec3 metre;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 tone=diffuseColor.rgb;
    vec2 wall=vec2(metre.x+metre.z,metre.y);
    float detail=1.-smoothstep(.022,.11,length(fwidth(wall)));
    float grain=fract(sin(dot(floor(metre*40.),vec3(25.4,17.23,31.1)))*2785.);
    ${id===6?`
    // The concrete is the interior finish as well as the exterior skin.
    // Derive the board coordinates in world space, including the splayed ends.
    vec3 front=normalize(cross(dFdx(metre),dFdy(metre)));
    if(distance(tone,vec3(${rgb(0xb7b7b3)}))<.002&&abs(front.y)<.7){
     vec2 axis=normalize(vec2(-front.z,front.x));
     vec2 face=vec2(dot(axis,metre.xz),metre.y-9.9);
     vec2 grid=face/vec2(.9,1.8);
     vec2 dd=max(fwidth(grid),vec2(.0001));
     vec2 line=smoothstep(vec2(0.),dd+.003,min(fract(grid),1.-fract(grid)));
     float panel=fract(37.31*sin(dot(floor(grid),vec2(15.17,41.8))));
     float tie=length((fract(grid*vec2(2.,3.))-.5)*vec2(.45,.6));
     float hole=1.-smoothstep(.009,.017+length(dd)*.4,tie);
     diffuseColor.rgb*=.86+.11*panel+detail*(.07*(grain-.5)-.36*(1.-min(line.x,line.y))-.58*hole);
    }else`:''}
    if(distance(tone,vec3(${rgb(table[1])}))<.002){
     vec2 bond=wall/vec2(.226,.076);
     bond.x+=mod(floor(bond.y),2.)*.5;
     vec2 joint=smoothstep(vec2(0.),vec2(.044,.12),fract(bond));
     diffuseColor.rgb=mix(tone, mix(vec3(.49,.42,.36),tone*(.93+.12*grain),joint.x*joint.y),detail*.78);
    }else if(distance(tone,vec3(${rgb(table[0])}))<.002){
     float fibre=sin(187.*(metre.y+.22*metre.z)+1.8*sin(4.*metre.x)+grain);
     diffuseColor.rgb*=1.+detail*.09*fibre;
    }else if(distance(tone,vec3(${rgb(table[2])}))<.002){
     diffuseColor.rgb*=1.+detail*.09*(grain-.5);
    }`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
     if(distance(tone,vec3(${rgb(alu)}))<.002||distance(tone,vec3(${rgb(steel)}))<.002)metalnessFactor=.23;`).replace('#include <opaque_fragment>',`
    if(receiverScale.x>0.0){
     vec3 p=(metre-receiverOrigin)*receiverScale+.5;
     if(all(greaterThan(p,vec3(.002)))&&all(lessThan(p,vec3(.998)))){
      vec3 n=inverseTransformDirection(normal,viewMatrix);
      vec3 an=abs(n);
      float axis=an.x>an.y&&an.x>an.z?0.:an.y>an.z?1.:2.;
      float facing=axis==0.?n.x:axis==1.?n.y:n.z;
      vec3 fetchPoint=vec3((p.x+axis)/3.,(p.y+float(facing<0.))/2.,p.z);
      vec3 energy=texture(bounceCache,fetchPoint).rgb;
      outgoingLight+=energy*diffuseColor.rgb*1.85;
     }
    }
    #include <opaque_fragment>`);
  };
 }
}
