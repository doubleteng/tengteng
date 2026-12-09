import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Vector3, Raycaster, MeshStandardMaterial} from '../../../teaching/id3/lib/three.module.min.js';
import {GLTFLoader} from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import {WalkDoors} from '../../../teaching/id3/walk-doors.js';
import {WalkSurfaces} from '../../../teaching/id3/walk-surfaces.js';
import {Walker, WalkMode} from '../../../teaching/id3/walk-mode.js';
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
const doors = new WalkDoors(scene);
const surfaces = new WalkSurfaces([scene], {doors});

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

// A registerable leaf alone does not prove the surrounding wall opens.
// Approach the closed leaf from the floor, use the gallery's F-key target,
// and physically cross the doorway in both directions with the visitor capsule.
const rise = new Vector3(0, 1, 0);
const gallery = {doors, surfaces, ray: new Raycaster()};
function crossPortal(label, x, y, z, normalX, normalZ) {
  const door = doors.entries.find(entry => entry.label === label);
  assert(door, label);
  const center = new Vector3(x, y, z);
  const normal = new Vector3(normalX, 0, normalZ).normalize();
  const approach = center.clone().addScaledVector(normal, -.86);
  const inside = center.clone().addScaledVector(normal, .68);
  const eye = approach.clone().addScaledVector(normal, .12).addScaledVector(rise, 1.45);
  const aim = center.clone().addScaledVector(rise, 1.17).sub(eye).normalize();
  assert.equal(WalkMode.prototype.targetDoor.call(gallery, eye, aim)?.group, door.group, label + ' F prompt');
  const corridor = [[approach.x, approach.z], [inside.x, inside.z]];
  assert.throws(() => traverse(label, y, y, corridor), /blocked/, label + ' closed barrier');
  assert(doors.toggle(door));
  for (let i = 0; i < 10; i++) doors.update(.06);
  bothDirections(label, y, y, corridor);
  doors.reset();
}
crossPortal('North stair 0', -44.42829, -0.29406, 25.88333, -0.81920, -0.57351);
crossPortal('North stair 1', -44.42829, 2.75539, 25.88333, -0.81920, -0.57351);
crossPortal('Large hall to north stair', -46.01338, 2.75539, 25.53265, 0.57351, -0.81920);
crossPortal('North stair 3', -44.42829, 7.32587, 25.88333, -0.81920, -0.57351);
crossPortal('North stair 4', -44.42829, 10.37387, 25.88333, -0.81920, -0.57351);
crossPortal('South stair 1', -28.52578, 2.75539, 25.97349, 0.57351, -0.81920);
crossPortal('South stair 3', -29.49234, 7.32587, 25.30797, 0.57351, -0.81920);
crossPortal('South stair 4', -29.49234, 10.37387, 25.30797, 0.57351, -0.81920);
crossPortal('South stair transfer', -28.59889, 7.32587, 25.13723, -0.81920, -0.57351);
crossPortal('Small hall to south stair', -26.10867, 5.80187, 22.09577, 0.57351, -0.81920);
crossPortal('Men cubicle 1', -31.41441, 2.75539, 24.24254, -0.81920, -0.57351);
crossPortal('Men cubicle 2', -30.43061, 2.75539, 22.83731, -0.81920, -0.57351);
crossPortal('Men cubicle 3', -29.50914, 2.75539, 21.52109, -0.81920, -0.57351);
crossPortal('Women cubicle 1', -26.24873, 2.75539, 28.16222, -0.81920, -0.57351);
crossPortal('Women cubicle 2', -25.58545, 2.75539, 27.21479, -0.81920, -0.57351);
crossPortal('Women cubicle 3', -24.89100, 2.75539, 26.22286, -0.81920, -0.57351);
crossPortal('Women cubicle 4', -24.14759, 2.75539, 25.16099, -0.81920, -0.57351);

// The event-hall doorway meets the east intermediate landing at +10 feet.
const eventDoor = doors.entries.find(entry => entry.label === 'Small hall to south stair');
doors.toggle(eventDoor);
for (let i = 0; i < 10; i++) doors.update(.06);
const fromHall = [[-25.46538, 21.17691], [-26.49674, 22.65009]];
bothDirections('Small event hall through stair door to teaching floor', hall, teaching, [...fromHall, southLower[2], southLower[3]]);
bothDirections('Small event hall through stair door to ground floor', hall, ground, [...fromHall, southLower[1], southLower[0], ...[...southLower].reverse()]);
