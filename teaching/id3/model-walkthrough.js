import { walkthroughShots } from './walkthrough-shots.js?v=338f4580cb';

const shotDuration = 10_000;
const active = new WeakMap();

export function hasWalkthrough(key) {
  return Object.hasOwn(walkthroughShots, key);
}

function blend(vector, a, b, amount) {
  vector.set(
    a[0] + (b[0] - a[0]) * amount,
    a[1] + (b[1] - a[1]) * amount,
    a[2] + (b[2] - a[2]) * amount
  );
}

// Each pair of poses is a separate take. Cutting between takes keeps the
// camera out of the walls separating different rooms and building levels.
export function playWalkthrough(viewer, key, { onEnd, onShot } = {}) {
  const shots = hasWalkthrough(key) && walkthroughShots[key];
  if (!shots || !viewer.project) return null;
  active.get(viewer)?.cancel();
  viewer.walkRequest++;
  viewer.walkMode?.exit();
  const project = viewer.project;
  const camera = viewer.perspectiveCamera;
  const controls = viewer.controls;
  const saved = {
    camera: viewer.camera, perspective: camera.clone(), target: controls.target.clone(),
    context: viewer.contextView, navigated: viewer.userNavigated, enabled: controls.enabled,
    solar: [...viewer.solar], sunPower: viewer.sun.intensity, skyPower: viewer.sky.intensity,
    shadowChoice: viewer.shadowChoice, receiveFaces: viewer.receiveFaces,
    receiveGround: viewer.receiveGround, section: viewer.sectionSettings,
    hidden: viewer.hidden, mode: viewer.mode, city: viewer.cityVisible
  };
  const canvas = viewer.renderer.domElement;
  const guard = new AbortController();
  const stopInput = event => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'dblclick', 'click', 'wheel', 'touchstart', 'touchmove']) {
    canvas.addEventListener(type, stopInput, { capture: true, passive: false, signal: guard.signal });
  }
  for (const type of ['keydown', 'keyup']) {
    viewer.host.parentElement.addEventListener(type, event => {
      if (event.key !== 'Tab') stopInput(event);
    }, { capture: true, signal: guard.signal });
  }

  let start, frame = 0, ended = false, previous = -1;
  let door, startPose, startOpen;
  const controller = { cancel: finish };
  active.set(viewer, controller);
  function restoreDoor() {
    if (!door) return;
    door.pose(startPose);
    door.value = startPose;
    door.open = startOpen;
    door = null;
    viewer.refreshShadow();
  }
  function finish() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(frame);
    guard.abort();
    active.delete(viewer);
    try {
      controls.enabled = saved.enabled;
      if (viewer.project !== project) return;
      restoreDoor();
      viewer.hidden = saved.hidden;
      viewer.cityVisible = saved.city;
      viewer.mode = saved.mode;
      viewer.applyModes();
      viewer.setShadowReceivers(saved.receiveFaces, saved.receiveGround);
      viewer.sun.intensity = saved.sunPower;
      viewer.sky.intensity = saved.skyPower;
      viewer.shadowChoice = saved.shadowChoice;
      viewer.setSun(...saved.solar, false);
      camera.copy(saved.perspective, false);
      viewer.camera = saved.camera;
      viewer.contextView = saved.context;
      viewer.userNavigated = saved.navigated;
      controls.object = viewer.camera;
      controls.target.copy(saved.target);
      viewer.settingView = true;
      try {
        controls.update();
        viewer.resize();
      } finally {
        viewer.settingView = false;
      }
      viewer.clearance?.reset(viewer.camera.position, controls.target);
      if (saved.section) viewer.setSection(saved.section.axis, saved.section.position, saved.section.side);
      viewer.updateEntryLabel();
      viewer.refreshShadow();
    } finally {
      onEnd?.();
    }
  }
  function tick(now) {
    if (ended) return;
    if (viewer.project !== project) { finish(); return; }
    const elapsed = Math.max(0, now - start);
    const index = Math.floor(elapsed / shotDuration);
    if (index >= shots.length) { finish(); return; }
    const shot = shots[index];
    const progress = (elapsed % shotDuration) / shotDuration;
    const easing = progress * progress * (3 - 2 * progress);
    if (previous !== index) {
      restoreDoor();
      if (shot.door) {
        door = viewer.walkDoors?.entries.find(entry => entry.group === shot.door);
        if (door) { startPose = door.value; startOpen = door.open; }
      }
      viewer.setSun(...shot.sun, false);
      previous = index;
      onShot?.(index, shot.name);
    }
    if (door) {
      // Open before the camera reaches the sill, including short recessed entries.
      const open = Math.min(1, progress / .16);
      const value = startPose + (1 - startPose) * open;
      if (door.value !== value) {
        door.pose(value);
        door.value = value;
        viewer.renderer.shadowMap.needsUpdate = true;
      }
    }
    blend(camera.position, shot.from.eye, shot.to.eye, easing);
    blend(controls.target, shot.from.look, shot.to.look, easing);
    camera.fov = shot.from.fov + (shot.to.fov - shot.from.fov) * easing;
    camera.updateProjectionMatrix();
    camera.lookAt(controls.target);
    camera.updateMatrixWorld();
    viewer.movingFrame = true;
    viewer.draw();
    frame = requestAnimationFrame(time => {
      try {
        tick(time);
      } catch (error) {
        finish();
        throw error;
      }
    });
  }
  try {
    viewer.contextView = null;
    viewer.userNavigated = true;
    viewer.camera = camera;
    controls.object = camera;
    controls.enabled = false;
    camera.clearViewOffset();
    camera.zoom = 1;
    viewer.setSection('off');
    viewer.hidden = new Set([...viewer.paths].filter(([, visible]) => !visible).map(([path]) => path));
    viewer.cityVisible = true;
    viewer.mode = 'material';
    viewer.applyModes();
    viewer.shadowChoice = true;
    viewer.setShadowReceivers(true, true);
    viewer.setShadowTones(80, 35);
    start = performance.now();
    tick(start);
  } catch (error) {
    finish();
    throw error;
  }
  return controller;
}
