import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Vector3, MeshStandardMaterial} from '../../../teaching/id3/lib/three.module.min.js';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';
import {Walker} from '../../../teaching/id3/walk-mode.js';
import {createFloorFinishes} from '../../../teaching/id3/floor-finishes.js';

globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({width: 1, height: 1, close() {}});
const base = new URL('../../../teaching/id3/models/', import.meta.url);
const unpack = name => gunzipSync(readFileSync(new URL(name, base)));
const bytes = unpack('eva-kola.glb.gz');
const {scene} = await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), ''
);
scene.traverse(object => { if (object.userData.initialHidden) object.visible = false; });
scene.add(createFloorFinishes(JSON.parse(unpack('floors/eva-kola.json.gz')), new MeshStandardMaterial()));
const surfaces = new WalkSurfaces([scene], {doors: new WalkDoors(scene)});

function traverse(name, lower, upper, route) {
  const [x, z] = route[0];
  const start = surfaces.floorAt(x, z, lower - .05, lower + .05, true);
  assert.notEqual(start, null, name + ' start landing');
  const walker = new Walker(surfaces, new Vector3(x, start, z), new Vector3(1, 0, 0));
  assert(surfaces.canStand(walker.feet), name + ' landing clearance');
  for (const [tx, tz] of route.slice(1)) {
    const dx = tx - walker.feet.x;
    const dz = tz - walker.feet.z;
    const steps = Math.ceil(Math.hypot(dx, dz) / .03);
    for (let i = 0; i < steps; i++) {
      assert(walker.stepAcross(dx / steps, dz / steps) && walker.grounded, name + ' blocked');
    }
  }
  assert(Math.abs(walker.feet.y - upper) < .05, name + ' destination elevation');
}

function bothDirections(name, from, to, route) {
  traverse(name, from, to, route);
  traverse(name + ' descent', to, from, [...route].reverse());
}

// World coordinates follow the stair landings in the revised Rhino site.
const northCore = [[-45.8357, 24.8497], [-44.1435, 22.4327], [-43.2134, 23.0838], [-44.9056, 25.5008]];
const southLower = [[-28.5686, 25.1324], [-26.7226, 22.4957], [-25.8674, 23.0944], [-27.7134, 25.7311]];
const southUpper = [[-29.94, 24.1723], [-28.094, 21.5356], [-27.2151, 22.1509], [-29.0611, 24.7876]];
const splitLevel = [[-29.8899, 18.749], [-32.11, 21.9201]];

const basement = -.29406, ground = 2.75539, hall = 5.80187, teaching = 7.32587, studio = 10.37387;
bothDirections('North core, basement to lobby', basement, ground, northCore);
bothDirections('North core, lobby to classrooms', ground, teaching, [...northCore, ...northCore]);
bothDirections('North core, classrooms to studio', teaching, studio, northCore);
bothDirections('South core, lobby to classrooms', ground, teaching, [...southLower, ...southLower]);
bothDirections('South core, classrooms to studio', teaching, studio, southUpper);
bothDirections('Original split-level stair', hall, teaching, splitLevel);
