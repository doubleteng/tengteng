import { walkthroughBuildings, walkthroughShots } from './walkthrough-shots.js?v=d524dbc196';

const shotDuration = 10_000;
const orbitDuration = 20_000;
const aerial = { name: 'Bird’s-eye orbit', sun: [215, 36] };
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

function orbitBuilding(camera, target, building, bearing, progress) {
  target.fromArray(building.center);
  camera.fov = 46;
  // Fit a sphere around the building in the narrower viewport dimension.
  const halfAngle = Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.min(1, camera.aspect));
  const distance = (building.radius + 2) / Math.sin(halfAngle);
  const orbitElevation = (building.orbitElevation ?? 43) * Math.PI / 180;
  const radius = distance * Math.cos(orbitElevation);
  const angle = bearing + 2 * Math.PI * progress;
  camera.position.set(target.x + radius * Math.sin(angle),
    target.y + distance * Math.sin(orbitElevation), target.z + radius * Math.cos(angle));
}

// Each pair of poses is a separate take. Cutting between takes keeps the
// camera out of the walls separating different rooms and building levels.
export function playWalkthrough(viewer, key, { onEnd, onShot, capture = false, recording = null, revision } = {}) {
  const shots = hasWalkthrough(key) && walkthroughShots[key];
  const building = walkthroughBuildings[key];
  if (!shots || !building || !viewer.project) return null;
  active.get(viewer)?.cancel();
  viewer.walkRequest++;
  viewer.walkMode?.exit();
  const project = viewer.project;
  const camera = viewer.perspectiveCamera;
  const controls = viewer.controls;
  const groundDuration = shots.length * shotDuration;
  const cycleDuration = groundDuration + orbitDuration;
  const direction = viewer.projectDirection ?? [1, 0, 1];
  const bearing = Math.atan2(direction[0], direction[2]);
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
  let stream, resize, waiting;
  let door, startPose, startOpen;
  const controller = { cancel: finish };
  if (capture) {
    controller.duration = cycleDuration;
    controller.sample = ms => {
      if (ended || viewer.project !== project || ms<0 || ms>=cycleDuration) throw Error('Invalid tour frame');
      tick(start + ms);
    };
  }
  active.set(viewer, controller);
  viewer.tourActive = true;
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
    stopStream();
    guard.abort();
    active.delete(viewer);
    viewer.tourActive = false;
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
  function stopStream() {
    clearTimeout(waiting);
    resize?.disconnect();
    stream?.abort();
    stream=null;
  }
  function resume(ms=0) {
    stopStream();
    if(ended)return;
    previous=-1;
    start=performance.now()-ms;
    tick(start+ms);
  }
  async function tryStream() {
    const controller=new AbortController();
    stream=controller;
    const {signal}=controller;
    let ms=0;
    const fallback=()=>{
      if(signal.aborted)return;
      try{resume(ms);}catch{finish();}
    };
    waiting=setTimeout(fallback,4000);
    try{
      const {eligible,playFrames}=await import('./tour-frames.js');
      if(signal.aborted)return;
      const root=new URL('./tours/'+key+'/',import.meta.url);
      const response=await fetch(new URL('manifest.json',root),{signal});
      if(!response.ok)return fallback();
      const data=await response.json();
      if(signal.aborted)return;
      const fits=()=>eligible(data,key,Math.round(viewer.host.clientWidth*viewer.fullPixelRatio),
          Math.round(viewer.host.clientHeight*viewer.fullPixelRatio),cycleDuration);
      if(!fits()||data.revision!==revision||data.version!==recording)return fallback();
      resize=new ResizeObserver(()=>{if(!fits())fallback();});
      resize.observe(viewer.host);
      await playFrames(viewer.host,root,data,signal,(i)=>{
        clearTimeout(waiting);
        ms=i*1000/data.fps;
        const n=Math.min(shots.length,Math.floor(ms/shotDuration));
        if(n!==previous){previous=n;onShot?.(n,(shots[n]??aerial).name);}
      },()=>{previous=-1;fallback();});
    }catch{fallback();}
  }
  function tick(now) {
    if (ended) return;
    if (viewer.project !== project) { finish(); return; }
    const elapsed = Math.max(0, now - start);
    const time = elapsed % cycleDuration;
    const index = Math.min(shots.length, Math.floor(time / shotDuration));
    const take = Math.floor(elapsed / cycleDuration) * (shots.length + 1) + index;
    const shot = shots[index] ?? aerial;
    const progress = shot === aerial ? (time - groundDuration) / orbitDuration : (time % shotDuration) / shotDuration;
    if (previous !== take) {
      restoreDoor();
      if (shot.door) {
        door = viewer.walkDoors?.entries.find(entry => entry.group === shot.door);
        if (door) { startPose = door.value; startOpen = door.open; }
      }
      viewer.setSun(...shot.sun, false);
      previous = take;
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
    if (shot === aerial) {
      orbitBuilding(camera, controls.target, building, bearing, progress);
    } else {
      const easing = progress * progress * (3 - 2 * progress);
      blend(camera.position, shot.from.eye, shot.to.eye, easing);
      blend(controls.target, shot.from.look, shot.to.look, easing);
      camera.fov = shot.from.fov + (shot.to.fov - shot.from.fov) * easing;
      // Keep both sides of a doorway in view when the inspector narrows the canvas.
      if (shot.minHorizontalFov && camera.aspect > 0) {
        const halfWidth = Math.tan(shot.minHorizontalFov * Math.PI / 360);
        const requiredFov = 360 / Math.PI * Math.atan(halfWidth / camera.aspect);
        camera.fov = Math.max(camera.fov, requiredFov);
      }
    }
    camera.updateProjectionMatrix();
    camera.lookAt(controls.target);
    camera.updateMatrixWorld();
    viewer.movingFrame = !capture;
    // Render the current pose in this animation callback, not the previous pose.
    // drawNow consumes pending sun/door/resize invalidations as well.
    if (viewer.drawNow) {
      if(viewer.drawNow(now)===false && capture) throw Error('Frame was not rendered');
    }
    else viewer.draw();
    if (capture) return;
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
    if(!capture){
      if(viewer.pacer && recording && revision && viewer.activityChoice!==false)tryStream();
      else tick(start);
    }
  } catch (error) {
    finish();
    throw error;
  }
  return controller;
}
