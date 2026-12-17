/** Campus startup UI. Download completion, first frame, and texture-ready are separate. */
import { createLoader } from './campus-loader-core.mjs';
import { createImageLoader } from './campus-image-loader.mjs';

export async function start() {
  if (window.campusLoader) return;
  const panel = document.getElementById('load');
  const status = document.getElementById('load-status');
  const detail = document.getElementById('load-detail');
  const progress = document.getElementById('load-progress');
  const retry = document.getElementById('retry-load');
  retry.textContent = 'Retry failed resources';
  const restart = document.getElementById('restart-campus');
  const list = document.getElementById('load-parts');
  const cacheNote = document.getElementById('load-cache-note');
  const spinner = panel.querySelector('i');
  const baseURL = new URL('./', import.meta.url);
  const startedAt = performance.now();
  const rows = new Map();
  let program, assets, programState, imageState, manifest, stage = 'manifest';
  let busy = false, executed = false, firstFrame = false, readyScheduled = false;
  let resourceResult, blobURL, manifestController, ownStatus = '';
  let firstFrameAt, scriptAppendedAt, resourcesAt, imageGeneration = 0;
  const metrics = window.campusLoadMetrics = { startedAt, firstFrameMs: null, readyMs: null, stages: {}, longTasks: [] };
  const mark = name => { try { performance.mark(`campus:${name}`); } catch {} };
  mark('loader-start');
  let longTaskObserver;
  try {
    longTaskObserver = new PerformanceObserver(entries => {
      for (const entry of entries.getEntries()) metrics.longTasks.push({ start: entry.startTime, duration: entry.duration });
    });
    longTaskObserver.observe({ type: 'longtask', buffered: true });
  } catch { /* The Long Tasks API is optional. */ }
  const mb = value => `${(value / 1_000_000).toFixed(2)} MB`;
  const show = text => { ownStatus = text; status.textContent = text; };
  const programParts = () => (programState?.parts || []).map(part => ({ ...part, key: `program:${part.index}`, label: `Program ${part.index + 1}`, kind: 'program' }));
  const imageParts = () => (imageState?.parts || []).filter(part => part.requested !== false).map((part, index) => ({ ...part, key: `image:${part.id}`, label: part.role === 'overview' ? 'Campus map' : `Texture ${index + 1}`, kind: 'image' }));
  const failed = part => part.status === 'failed' || part.status === 'error';
  const unexpectedFailure = (settlements, kinds) => settlements.find((item, index) =>
    item.status === 'rejected' && !(kinds[index] === 'program' ? programParts() : imageParts()).some(failed));

  function current() {
    const parts = [...programParts(), ...imageParts()];
    const failures = parts.filter(failed);
    return {
      phase: stage === 'ready' ? 'ready' : stage === 'start-failed' ? 'start-failed' : failures.length ? 'failed' :
        stage === 'starting' ? (firstFrame ? 'textures' : 'starting') : 'loading',
      totalBytes: (programState?.totalBytes || 0) + (imageState?.totalBytes || 0),
      receivedBytes: (programState?.receivedBytes || 0) + (imageState?.receivedBytes || 0),
      verifiedBytes: (programState?.verifiedBytes || 0) + (imageState?.verifiedBytes || 0),
      networkBytes: (programState?.networkBytes || 0) + (imageState?.networkBytes || 0),
      cachedBytes: (programState?.cachedBytes || 0) + (imageState?.cachedBytes || 0),
      parts, failures, program: programState, textures: imageState,
    };
  }

  function render() {
    const state = current();
    window.campusLoaderState = state;
    metrics.resources = { totalBytes: state.totalBytes, networkBodyBytes: state.networkBytes, cachedBytes: state.cachedBytes };
    metrics.program = programState;
    metrics.textures = imageState;
    if (stage === 'ready' || stage === 'start-failed') return;
    const total = state.totalBytes;
    const received = Math.min(total, state.receivedBytes);
    progress.max = Math.max(total, 1);
    progress.value = received;
    progress.setAttribute('aria-valuetext', `${mb(received)} of ${mb(total)} received`);
    const readyCount = state.parts.filter(part => part.status === 'ready').length;
    detail.textContent = total ? `${mb(received)} / ${mb(total)} received · ${readyCount} / ${state.parts.length} resources ready` : 'Checking the campus resource list…';
    if (state.cachedBytes) detail.textContent += ` · ${mb(state.cachedBytes)} from saved files`;
    if (state.failures.length) {
      show(`${state.failures.length} resource${state.failures.length === 1 ? '' : 's'} could not load. Completed resources are kept.`);
    } else if (stage === 'manifest') {
      show('Preparing the Southfield campus…');
    } else if (stage === 'resources') {
      show('Loading the campus program and map…');
    } else if (firstFrame) {
      show('Loading campus textures…');
    } else {
      show('Building the campus…');
    }
    // A full byte bar only describes received data. Scene work has no invented percentage.
    if (received === total && stage === 'starting' && !state.failures.length) {
      progress.removeAttribute('value');
      progress.setAttribute('aria-valuetext', 'Resources received. Preparing the 3D campus.');
    }
    retry.hidden = !state.failures.length;
    retry.disabled = busy;
    spinner.hidden = Boolean(state.failures.length);
    const warnings = [...(programState?.warnings || []), ...(imageState?.warnings || [])];
    cacheNote.hidden = !warnings.length;
    cacheNote.textContent = warnings.length ? 'Some saved files are unavailable. Loading can continue using the network.' : '';
    for (const part of state.parts) {
      let row = rows.get(part.key);
      if (!row) {
        const li = document.createElement('li');
        const text = document.createElement('span');
        const button = document.createElement('button');
        button.type = 'button'; button.textContent = 'Retry';
        button.setAttribute('aria-label', `Retry ${part.label.toLowerCase()}`);
        button.addEventListener('click', () => retryResources(part));
        li.append(text, button); list.append(li);
        row = { li, text, button }; rows.set(part.key, row);
      }
      const statusText = part.status === 'ready' ? (part.source === 'cache' ? 'Ready from saved files' : 'Ready') :
        failed(part) ? 'Could not load' : part.status === 'retrying' ? 'Retrying' :
        part.status === 'queued' ? 'Waiting' : `${mb(part.loaded || 0)} / ${mb(part.bytes)}`;
      row.text.textContent = `${part.label} · ${statusText}`;
      row.li.dataset.status = part.status;
      row.button.hidden = !failed(part);
      row.button.disabled = busy;
      row.li.title = failed(part) ? part.error || 'Retry this resource.' : '';
    }
    checkReady();
  }

  function checkReady() {
    if (stage !== 'starting' || !firstFrame || !imageState || readyScheduled) return;
    if (imageState.readyCount !== imageState.requestedCount || current().failures.length) return;
    readyScheduled = true;
    const generation = imageGeneration;
    // Texture onload callbacks update Three.js materials; let the renderer apply them.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      readyScheduled = false;
      if (stage !== 'starting') return;
      if (generation !== imageGeneration || current().failures.length || imageState.readyCount !== imageState.requestedCount) {
        checkReady(); return;
      }
      stage = 'ready';
      metrics.readyMs = performance.now();
      metrics.elapsedMs = metrics.readyMs - startedAt;
      metrics.stages.firstFrameToTexturesMs = metrics.readyMs - firstFrameAt;
      metrics.stages.totalMs = metrics.elapsedMs;
      metrics.longTaskCount = metrics.longTasks.length;
      metrics.longestTaskMs = Math.max(0, ...metrics.longTasks.map(task => task.duration));
      mark('ready');
      panel.hidden = true;
      render();
      longTaskObserver?.disconnect();
      window.dispatchEvent(new CustomEvent('campus-ready', { detail: metrics }));
    }));
  }

  const observer = new MutationObserver(() => {
    if (panel.hidden && stage === 'starting') {
      if (!firstFrame) {
        firstFrame = true; firstFrameAt = performance.now();
        metrics.firstFrameMs = firstFrameAt;
        metrics.stages.programToFirstFrameMs = firstFrameAt - scriptAppendedAt;
        mark('first-frame');
      }
      // The unmodified renderer's first frame may precede the image downloads.
      panel.hidden = false;
      render();
    } else if (stage === 'starting' && status.textContent && status.textContent !== ownStatus) {
      // The original asynchronous startup catch writes its error into #load p.
      startupFailed(status.textContent);
    }
  });
  observer.observe(panel, { attributes: true, attributeFilter: ['hidden'], subtree: true, childList: true, characterData: true });

  function revokeProgramURL() { if (blobURL) { URL.revokeObjectURL(blobURL); blobURL = null; } }
  function startupFailed(message) {
    if (stage === 'ready' || stage === 'start-failed') return;
    stage = 'start-failed';
    metrics.startupError = String(message);
    panel.hidden = false; spinner.hidden = true; retry.hidden = true; restart.hidden = false;
    progress.removeAttribute('value');
    show('The 3D campus could not start. Downloaded resources are saved when storage is available.');
    detail.textContent = String(message);
    revokeProgramURL(); render();
  }
  window.addEventListener('error', event => { if (stage === 'starting' && event.message) startupFailed(event.message); });
  window.addEventListener('unhandledrejection', event => { if (stage === 'starting') startupFailed(event.reason?.message || String(event.reason)); });
  restart.addEventListener('click', () => location.reload());

  function executeOnce() {
    if (executed || !resourceResult || !assets.overviewURL) return;
    executed = true;
    stage = 'starting';
    resourcesAt = performance.now();
    metrics.stages.resourcesMs = resourcesAt - startedAt;
    mark('resources-ready'); render();
    const script = document.createElement('script');
    blobURL = URL.createObjectURL(resourceResult.blob);
    script.src = blobURL;
    script.onload = () => {
      metrics.scriptLoadedMs = performance.now();
      metrics.stages.scriptMs = metrics.scriptLoadedMs - scriptAppendedAt;
      mark('script-loaded'); revokeProgramURL();
    };
    script.onerror = () => startupFailed('The verified campus program could not be executed.');
    // Let the loading message paint before parsing and constructing the scene.
    requestAnimationFrame(() => {
      scriptAppendedAt = performance.now(); metrics.scriptAppendedMs = scriptAppendedAt;
      document.body.append(script);
    });
  }

  async function retryResources(selected) {
    if (busy || stage === 'start-failed' || stage === 'ready') return;
    busy = true; render();
    try {
      const work = [];
      const kinds = [];
      if (!selected || selected.kind === 'program') {
        work.push(program.retryFailed(selected ? [selected.index] : undefined).then(value => { resourceResult = value; }));
        kinds.push('program');
      }
      if (!selected || selected.kind === 'image') {
        work.push(assets.retryFailed(selected ? [selected.id] : undefined));
        kinds.push('image');
      }
      const settlements = await Promise.allSettled(work);
      const unexpected = unexpectedFailure(settlements, kinds);
      if (unexpected) {
        startupFailed(unexpected.reason?.message || 'The campus resource manifest could not be verified.');
        return;
      }
      if (!executed && resourceResult && assets.overviewURL && !current().failures.length) executeOnce();
    } finally { busy = false; render(); }
  }
  retry.onclick = () => stage === 'manifest' ? begin() : retryResources();

  async function begin() {
    if (busy) return;
    busy = true; retry.hidden = true; spinner.hidden = false; render();
    try {
      manifestController = new AbortController();
      const timer = setTimeout(() => manifestController.abort(), 15000);
      try {
        const response = await fetch(new URL('campus-manifest.json', baseURL), { cache: 'no-cache', signal: manifestController.signal });
        if (!response.ok) throw new Error(`Resource list returned HTTP ${response.status}.`);
        manifest = await response.json();
      } finally { clearTimeout(timer); }
      metrics.version = manifest.version;
      metrics.originalSource = manifest.source;
      metrics.stages.manifestMs = performance.now() - startedAt;
      program = createLoader(manifest, { baseURL, onProgress: state => { programState = state; render(); } });
      assets = createImageLoader(manifest.images, { baseURL, onProgress: state => { imageState = state; imageGeneration++; render(); } });
      window.campusLoader = program;
      window.campusAssets = assets;
      programState = program.snapshot(); imageState = assets.snapshot();
      stage = 'resources';
      const settlements = await Promise.allSettled([
        program.load().then(value => { resourceResult = value; }),
        assets.prepareOverview(),
      ]);
      const unexpected = unexpectedFailure(settlements, ['program', 'image']);
      if (unexpected) {
        startupFailed(unexpected.reason?.message || 'The campus resource manifest could not be verified.');
        return;
      }
      if (resourceResult && assets.overviewURL && !current().failures.length) executeOnce();
    } catch (error) {
      show('The campus resource list could not load. Retry to continue.');
      detail.textContent = error.message;
      spinner.hidden = true; retry.hidden = false;
      window.campusLoaderState = { phase: 'manifest-failed', error: error.message };
    } finally {
      busy = false;
      retry.disabled = false;
      if (stage !== 'manifest') render();
    }
  }
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    manifestController?.abort(); program?.cancel(); assets?.cancel(); assets?.dispose();
    revokeProgramURL(); observer.disconnect(); longTaskObserver?.disconnect();
  });
  await begin();
}
