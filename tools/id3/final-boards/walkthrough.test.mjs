import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PerspectiveCamera, OrthographicCamera, Vector3 } from '../../../teaching/id3/lib/three.module.min.js';
import { walkthroughBuildings, walkthroughShots } from '../../../teaching/id3/walkthrough-shots.js';
import { hasWalkthrough, playWalkthrough } from '../../../teaching/id3/model-walkthrough.js';

const catalog = JSON.parse(readFileSync(new URL('../../../teaching/id3/models/catalog.json', import.meta.url)));
test('each exhibited student model has six individually authored camera and sunlight takes', () => {
  assert.deepEqual(Object.keys(walkthroughShots).sort(), catalog.projects.map(p => p.key).sort());
  assert.deepEqual(Object.keys(walkthroughBuildings).sort(), Object.keys(walkthroughShots).sort());
  const poses = new Set();
  for (const [key, shots] of Object.entries(walkthroughShots)) {
    assert.ok(hasWalkthrough(key));
    assert.equal(shots.length, 6);
    assert.ok(shots[0].door);
    for (const { name, from, to, sun } of shots) {
      assert.ok(name);
      assert.ok(sun[0] >= 0 && sun[0] < 360 && sun[1] > 0 && sun[1] < 90);
      assert.ok(from.fov > 35 && from.fov < 90 && to.fov > 35 && to.fov < 90);
      for (const pose of [from, to]) {
        assert.ok([...pose.eye, ...pose.look].every(Number.isFinite));
        assert.notDeepEqual(pose.eye, pose.look);
      }
      assert.notDeepEqual(from, to);
      const track = JSON.stringify([from, to]);
      assert.ok(!poses.has(track), key + ' repeats a camera path');
      poses.add(track);
    }
  }
});

function mockViewer() {
  const perspectiveCamera = new PerspectiveCamera(), camera = new OrthographicCamera();
  perspectiveCamera.position.set(-12, 10, -3);
  const door = { group: walkthroughShots['james-skinner'][0].door, open: false, value: 0, pose(value) { this.poseValue = value; } };
  const canvas = new EventTarget();
  return {
    camera, perspectiveCamera, renderer: { domElement: canvas, shadowMap: {} },
    host: { parentElement: new EventTarget() }, project: {}, walkDoors: { entries: [door] },
    walkRequest: 0, walkMode: { active: true, exit() { this.active = false; } },
    controls: { object: camera, enabled: true, target: new Vector3(4, 5, 6), update() {} },
    contextView: { id: 'plan' }, hidden: new Set(['walls']), paths: new Map([['walls', true]]),
    sun: { intensity: 0 }, sky: { intensity: 1.25 },
    solar: [121, 42], shadowChoice: false, receiveFaces: false, receiveGround: false,
    mode: 'clay', cityVisible: false, sectionSettings: { axis: 'x', side: 1, position: 12 },
    setShadowTones() { this.sun.intensity = 4; this.sky.intensity = 1; },
    setSun(azimuth, height) { this.solar = [azimuth, height]; },
    setSection(axis, position, side) { this.sectionSettings = axis === 'off' ? null : { axis, position, side }; },
    setShadowReceivers(faces, ground) { this.receiveFaces = faces; this.receiveGround = ground; },
    refreshShadow() {}, applyModes() {}, draw() {}, resize() {}, updateEntryLabel() {}
  };
}

test('six ten-second shots and a twenty-second orbit loop until cancellation restores the viewer', () => {
  let next, now = 0;
  const originalPerformance = globalThis.performance;
  const originalFrame = globalThis.requestAnimationFrame, originalCancel = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = callback => { next = callback; return 1; };
  globalThis.cancelAnimationFrame = () => { next = null; };
  Object.defineProperty(globalThis, 'performance', { configurable: true, value: { now: () => now } });
  try {
    for (const cancelEarly of [false, true]) {
      now = 0;
      const viewer = mockViewer(), canvas = viewer.renderer.domElement, door = viewer.walkDoors.entries[0];
      const original = viewer.camera, shots = [];
      let ended = 0;
      const playback = playWalkthrough(viewer, 'james-skinner', {
        onEnd() { ended++; }, onShot(index) { shots.push(index); }
      });
      assert.equal(viewer.walkMode.active, false);
      assert.equal(viewer.controls.enabled, false);
      assert.equal(canvas.dispatchEvent(new Event('wheel', { cancelable: true })), false);
      now = 2500; next(now);
      assert.equal(door.poseValue, 1);
      if (cancelEarly) playback.cancel();
      else {
        for (now = 10_000; now < 60_000; now += 10_000) next(now);
        assert.deepEqual(shots, [0, 1, 2, 3, 4, 5]);
        next(60_000);
        assert.deepEqual(shots, [0, 1, 2, 3, 4, 5, 6]);
        const center = new Vector3().fromArray(walkthroughBuildings['james-skinner'].center);
        const offset = viewer.camera.position.clone().sub(center);
        for (let quarter = 1; quarter <= 3; quarter++) {
          next(60_000 + quarter * 5000);
          assert.deepEqual(viewer.controls.target.toArray(), center.toArray());
          const expected = offset.clone().applyAxisAngle(new Vector3(0, 1, 0), quarter * Math.PI / 2);
          assert.ok(viewer.camera.position.distanceTo(expected.add(center)) < 1e-8);
          assert.ok(viewer.camera.position.y > center.y);
        }
        next(80_000);
        assert.deepEqual(shots, [0, 1, 2, 3, 4, 5, 6, 0]);
        assert.equal(door.value, 0);
        next(82_500);
        assert.equal(door.value, 1);
        next(160_000);
        assert.deepEqual(shots, [0, 1, 2, 3, 4, 5, 6, 0, 0]);
        assert.equal(door.value, 0);
        assert.equal(ended, 0);
        assert.equal(viewer.controls.enabled, false);
        assert.equal(canvas.dispatchEvent(new Event('wheel', { cancelable: true })), false);
      }
      playback.cancel();
      assert.equal(ended, 1);
      assert.equal(door.poseValue, 0);
      assert.equal(viewer.controls.enabled, true);
      assert.equal(viewer.camera, original);
      assert.deepEqual(viewer.perspectiveCamera.position.toArray(), [-12, 10, -3]);
      assert.deepEqual(viewer.controls.target.toArray(), [4, 5, 6]);
      assert.deepEqual(viewer.solar, [121, 42]);
      assert.deepEqual(viewer.sectionSettings, { axis: 'x', side: 1, position: 12 });
      assert.equal(viewer.sun.intensity, 0); assert.equal(viewer.sky.intensity, 1.25);
      assert.equal(viewer.mode, 'clay'); assert.equal(viewer.cityVisible, false);
      assert.equal(viewer.receiveFaces, false); assert.equal(viewer.shadowChoice, false);
      assert.equal(canvas.dispatchEvent(new Event('wheel', { cancelable: true })), true);
    }
  } finally {
    globalThis.requestAnimationFrame = originalFrame;
    globalThis.cancelAnimationFrame = originalCancel;
    Object.defineProperty(globalThis, 'performance', { configurable: true, value: originalPerformance });
  }
});

test('Madi’s market doorway keeps the lobby and outdoor stalls visible in a narrow viewer', () => {
  let next;
  const raf = globalThis.requestAnimationFrame, cancel = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = callback => { next = callback; return 1; };
  globalThis.cancelAnimationFrame = () => {};
  try {
    for (const aspect of [.75, 1.3, 16 / 9, 2.2]) {
      const viewer = mockViewer();
      viewer.perspectiveCamera.aspect = aspect;
      const started = performance.now();
      const tour = playWalkthrough(viewer, 'madi-vue');
      next(started + 25_000);
      const vertical = viewer.perspectiveCamera.fov;
      const horizontal = 360 / Math.PI * Math.atan(Math.tan(vertical * Math.PI / 360) * aspect);
      assert(horizontal >= 105 - 1e-7);
      if (aspect >= 16 / 9) assert.equal(vertical, 74);
      next(started + 34_000);
      assert(viewer.perspectiveCamera.fov < 74);
      tour.cancel();
    }
  } finally {
    globalThis.requestAnimationFrame = raf;
    globalThis.cancelAnimationFrame = cancel;
  }
});
