import {loadProject, projectKey, showFilms} from './cloud-film.js?v=1';
const projectReady = loadProject();
projectReady.then(project => {
  byId('project-author').textContent = ' · ' + project.author;
  document.title = 'Film · ' + project.author + ' · Integrated Design III';
  byId('project-back').href = '../#model-' + encodeURIComponent(project.key);
  byId('project-back').textContent = '← ' + project.author + '’s project';
  showFilms(project);
}).catch(error => { byId('gate-message').textContent = error.message; });
document.getElementById('featured').hidden = projectKey !== 'ava-barbat';
if (projectKey === 'ava-barbat') {
  const film = document.querySelector('#featured iframe');
  film.src = film.dataset.preview;
}
const members = [
  'Ava Barbat', 'Evan Bergsma', 'Caleigh Bovensiep', 'Hannah Brown',
  'Bryce Butler', 'Amelia Day', 'Aaron Freeman', 'Ayden Key', 'Eva Kola',
  'Anna Matushevskiy', 'Madison Pounall', 'James Skinner', 'Madilyn Vue',
  'Donovan Yousif', 'Teng Teng'
];
function normalize(name) {
  const parts = name.trim().split(',');
  const ordered = parts.length === 2 ? parts.reverse().join(' ') : name;
  return ordered.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
}
const names = new Map(members.map(name => [normalize(name), name]));
names.set('madi vue', 'Madilyn Vue');
const byId = id => document.getElementById(id);
const sequences = new Map([
  ['ava-barbat', {key: 'common-center', file: './ava-common-center.json?v=1', title: 'The Concordia', author: 'Ava Barbat'}],
  ['ayden-key', {key: 'kerrytown-open-exchange', file: './ayden-kerrytown-open-exchange.json?v=9d27cf5adf', title: 'Kerrytown Open Exchange', author: 'Ayden Key'}],
  ['amelia-day', {key: 'curbside-commons', file: './amelia-curbside-commons.json?v=a9b120663d', title: 'Curbside Commons', author: 'Amelia Day'}]
]);
const sequence = sequences.get(projectKey);
const editingReview = sequence && new URLSearchParams(location.search).get('edit') === sequence.key;
if (sequence) {
  const overview = '?project=' + encodeURIComponent(projectKey);
  const edit = overview + '&edit=' + sequence.key + '#signin';
  byId('review-title').textContent = sequence.title;
  byId('review-author').textContent = sequence.author;
  byId('review-edit').href = byId('return-edit').href = edit;
  byId('return-overview').href = overview;
}
let reviewPath;
function setupPrivateReview() {
  const fileID = new URLSearchParams(location.hash.slice(1)).get('review');
  if (!fileID || !/^[A-Za-z0-9_-]{24,80}$/.test(fileID)) return;
  const base = 'https://drive.google.com/file/d/' + encodeURIComponent(fileID);
  const section = byId('private-review');
  section.hidden = false;
  byId('private-drive').href = base + '/view';
  section.ontoggle = () => {
    const container = byId('private-player');
    if (!section.open) { container.replaceChildren(); return; }
    const frame = document.createElement('iframe');
    frame.src = base + '/preview'; frame.title = sequence.author + ' film preview';
    frame.allow = 'fullscreen; autoplay'; frame.allowFullscreen = true;
    frame.referrerPolicy = 'no-referrer'; frame.style.cssText = 'display:block;width:min(100%,960px);aspect-ratio:16/9;border:0;margin:12px 0;background:#172726';
    container.replaceChildren(frame);
  };
  byId('return-overview').hash = 'review=' + fileID;
  if (projectKey === 'amelia-day' || projectKey === 'ayden-key') section.open = true;
}
if (sequence && !editingReview) setupPrivateReview();
async function getReview() {
  if (!reviewPath) {
    const response = await fetch(sequence.file);
    if (!response.ok) throw Error('The camera sequence could not load.');
    reviewPath = await response.json();
  }
  return reviewPath;
}
async function showReview() {
  byId('sequence-review').hidden = false;
  try {
    const path = await getReview();
    const clock = s => Math.floor(s/60) + ':' + String(s%60).padStart(2,'0');
    let time = 0;
    path.shots.forEach((shot,index) => {
      const li = document.createElement('li'), button = document.createElement('button');
      const stamp = document.createElement('time'), title = document.createElement('span');
      stamp.textContent = clock(time); title.textContent = shot.name;
      button.type = 'button'; button.append(stamp,title);
      button.onclick = () => explore(index);
      li.append(button); byId('review-shots').append(li);
      time += shot.seconds;
    });
    byId('review-length').textContent = '· ' + path.shots.length + ' shots · ' + clock(time);
    byId('review-explore').onclick = () => explore(0);
  } catch (error) {
    byId('review-status').hidden = false; byId('review-status').textContent = error.message;
    byId('review-explore').disabled = true;
  }
}
async function explore(selected) {
  byId('private-review').open = false;
  byId('sequence-review').hidden = byId('admission').hidden = true;
  byId('review-return').hidden = byId('studio').hidden = false;
  byId('studio').classList.add('review-only');
  try {
    const {openEditor} = await import('./editor.js?v=c58d625d89-drive1');
    await openEditor('',await projectReady,{path:await getReview(),key:sequence.key,readOnly:true,selected});
    byId('stage').scrollIntoView({block:'nearest'});
  } catch {
    byId('status').textContent = 'The model could not load. Return to the shot overview to try again.';
  }
}
if (sequence && !editingReview) showReview();
if (editingReview) {
  byId('signin').querySelector('button').textContent = 'Edit ' + sequence.title;
  byId('director').focus();
}
byId('leave').onclick = () => location.reload();
byId('signin').onsubmit = async event => {
  event.preventDefault();
  const director = names.get(normalize(byId('director').value));
  if (!director) {
    byId('gate-message').textContent = 'Enter the full name listed on the studio roster.';
    byId('director').focus();
    return;
  }
  byId('private-review').open = false;
  byId('admission').hidden = byId('sequence-review').hidden = true;
  byId('director-name').textContent = director;
  byId('session').hidden = false;
  byId('studio').hidden = false;
  try {
    const {openEditor} = await import('./editor.js?v=c58d625d89-drive1');
    await openEditor(director, await projectReady, editingReview ? {path:await getReview(),key:sequence.key,readOnly:false} : null);
  } catch (error) {
    byId('status').textContent = 'The model could not load. Close the editor and try again.';
    console.error(error);
  }
};
