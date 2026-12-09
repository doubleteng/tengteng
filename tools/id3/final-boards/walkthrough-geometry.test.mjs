// Sweep each continuous take through the same authored meshes as the gallery.
// A hard cut between rooms does not need a traversable connecting segment.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshStandardMaterial, Raycaster, Vector3 } from '../../../teaching/id3/lib/three.module.min.js';
import { GLTFLoader } from '../../../teaching/id3/lib/loaders/GLTFLoader.js';
import { withDoorDetails } from '../../../teaching/id3/door-details.js';
import { WalkDoors } from '../../../teaching/id3/walk-doors.js';
import { createFloorFinishes } from '../../../teaching/id3/floor-finishes.js';
import { walkthroughShots } from '../../../teaching/id3/walkthrough-shots.js';

globalThis.self = globalThis;
globalThis.createImageBitmap ??= async () => ({ width: 1, height: 1, close() {} });
const base = new URL('../../../teaching/id3/', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('models/catalog.json', base)));
function uncompressed(url) {
  const bytes = gunzipSync(readFileSync(url));
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

for (const project of catalog.projects) {
  test(project.author + ' has traversable camera paths and an operable entrance', async () => {
    let bytes = uncompressed(new URL(project.url, base));
    if (project.doorDetails) {
      bytes = withDoorDetails(bytes, uncompressed(new URL('models/' + project.doorDetails.file, base)));
    }
    const root = (await new GLTFLoader().parseAsync(bytes, '')).scene;
    const floor = JSON.parse(gunzipSync(readFileSync(new URL('models/floors/' + project.key + '.json.gz', base))));
    root.add(createFloorFinishes(floor, new MeshStandardMaterial()));
    const doors = new WalkDoors(root);
    for (const shot of walkthroughShots[project.key]) {
      const door = shot.door && doors.entries.find(candidate => candidate.group === shot.door);
      if (shot.door) {
        assert.ok(door, 'Entrance door group ' + shot.door + ' is missing');
        door.pose(1);
      }
      root.updateMatrixWorld(true);
      const from = new Vector3().fromArray(shot.from.eye);
      const direction = new Vector3().fromArray(shot.to.eye).sub(from);
      const ray = new Raycaster(from, direction.clone().normalize(), .015, direction.length() - .015);
      const obstacle = ray.intersectObject(root).find(hit => {
        if (!hit.object.isMesh) return false;
        for (let node = hit.object; node; node = node.parent) {
          if (!node.visible || node.userData.initialHidden) return false;
        }
        return true;
      });
      assert.ok(!obstacle, shot.name + ' crosses ' + obstacle?.object.name);
      if (door) door.pose(door.initial);
    }
    root.traverse(object => object.geometry?.dispose());
  });
}
