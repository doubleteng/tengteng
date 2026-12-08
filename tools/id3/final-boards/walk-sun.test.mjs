import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Scene, HemisphereLight, DirectionalLight, PerspectiveCamera, Color} from '../../../teaching/id3/lib/three.module.min.js';
import {enterStreetAtmosphere} from '../../../teaching/id3/street-atmosphere.js';
import {SoftwareRenderer} from '../../../teaching/id3/software-view.js';
import {renderWithDaylight} from '../../../teaching/id3/interior-daylight.js';

function makeViewer(webgl,chosen){
 const scene=new Scene(),sun=new DirectionalLight(0xffffff,3),sky=new HemisphereLight(0xffffff,0xdddddd,1);
 scene.add(sun,sky);scene.background=new Color(0xfefefe);
 const style={getPropertyValue:()=>'',getPropertyPriority:()=>'',setProperty(){},removeProperty(){}};
 return {scene,sun,sky,solar:[82,51],sunControls:{chosen},renderer:{domElement:{style},isWebGLRenderer:webgl},
  setSun(az,alt){this.solar=[az,alt];}};
}

for(const webgl of [false,true])test('GTA sky follows the light and restores the previous scene with '+(webgl?'WebGL':'software rendering'),()=>{
 const v=makeViewer(webgl,false),old=v.scene.background;
 const sky=enterStreetAtmosphere(v);
 assert.deepEqual(v.solar,[258,13]);
 v.scene.background=sky.background;
 const pixels=()=>webgl?sky.background.image.data:v.renderer.streetSky.pixels;
 const first=pixels();
 sky.update(258,13);assert.equal(pixels(),first);
 sky.update(90,50);const changed=pixels();
 assert.notEqual(changed,first);
 const sample=(az,alt)=>{
  const x=Math.floor(((az+90)%360)/360*512),y=Math.floor((alt+90)/180*256);
  return changed[(y*512+x)*4];
 };
 assert(sample(90,50)>sample(270,50)+70);
 assert(sample(90,50)>sample(90,25)+40);
 sky.dispose();assert.equal(v.scene.background,old);
 assert.deepEqual(v.solar,[82,51]);assert.equal(v.sun.intensity,3);
 v.sunControls.chosen=true;
 const manual=enterStreetAtmosphere(v);
 assert.deepEqual(v.solar,[82,51]);manual.dispose();
});

test('Queued software frames keep the indoor light after the draw callback returns',()=>{
 const {scene,sky,sun}=makeViewer(false,false),cam=new PerspectiveCamera();
 const renderer=Object.create(SoftwareRenderer.prototype);
 const sent=[];
 Object.assign(renderer,{pending:true,width:10,height:10,known:new Set(),shadowMap:{},worker:{postMessage:m=>sent.push(m)}});
 renderWithDaylight(()=>true,cam,sun,sky,()=>renderer.render(scene,cam));
 assert.equal(sun.intensity,3);assert.equal(sky.intensity,1);
 renderer.pending=false;renderer.renderFrame(...renderer.queued);
 assert.equal(sent[0].sunPower,4.5);assert.equal(sent[0].skyPower,1.5);
 renderer.pending=false;renderer.render(scene,cam);
 assert.equal(sent[1].sunPower,3);assert.equal(sent[1].skyPower,1);
});
