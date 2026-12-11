import { AtlasViewer } from '../viewer.js?v=f87bc6e43a-drive1';
import { SiteAnnotations } from '../annotations.js?v=3ded1c6517';
import { pedestrianRoutes } from '../street-activity-routes.js';

const byId = id => document.getElementById(id);
if (window.frameElement) {
  document.documentElement.classList.add('embedded');
  new ResizeObserver(() => {
    window.frameElement.style.height = Math.ceil(document.querySelector('main').getBoundingClientRect().height + 4) + 'px';
  }).observe(document.querySelector('main'));
}

function layerRow(name, checked, color, toggle) {
  const label = document.createElement('label');
  label.className = 'row';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => toggle(input.checked));
  const key = document.createElement('span');
  key.className = 'dot';
  key.style.setProperty('--key-color', color);
  label.append(input, key, document.createTextNode(name));
  return label;
}

const walks = pedestrianRoutes.map(route => ({
  id: 'walk-' + route.name, kind: 'walk', name: route.name,
  point: route.points[Math.floor(route.points.length / 2)],
  paths: [route.closed ? [...route.points, route.points[0]] : route.points],
  detail: route.closed ? 'Pedestrian loop around the block' : 'Pedestrian path along the market sidewalks'
}));

async function start() {
  const viewer = new AtlasViewer(byId('canvas-box'));
  viewer.activityChoice = false;
  const layers = new SiteAnnotations(viewer, layerRow, walks);
  viewer.annotations = layers;
  const result = await viewer.show({key: 'site', overview: true}, './models/ann-arbor.glb');
  if (result.cityError) throw Error('District geometry unavailable');
  viewer.view('axon');
  byId('overview').onclick = () => viewer.view('axon');
  byId('district').onclick = () => viewer.view('district');
  const pedestrian = byId('annotation-controls').querySelector('input');
  if (!pedestrian.checked) pedestrian.click();
  byId('model-state').hidden = true;
}

start().catch(() => {
  const message = byId('model-state');
  message.replaceChildren('The district model could not load. ');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'Retry';
  retry.onclick = () => window.location.reload();
  message.append(retry);
});
