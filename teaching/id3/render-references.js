const caleighModelViews = [
  'Exterior approach', 'Timber frame and glazed entrance', 'Long elevation',
  'Metal-clad elevation', 'Courtyard and upper hall', 'Terrace screen',
  'Covered market', 'Glazing and roof details', 'Interior and stair details',
  'Timber roof connection', 'Facade screen and canopy'
];

const projects = {
  'caleigh-bovensiep': {
    title: 'Kerrytown Timberline',
    author: 'Caleigh Bovensiep',
    directory: 'caleigh-references',
    views: [
      {
        file: 'tv-render', label: 'Architectural render', caption: 'Exterior render',
        alt: 'Exterior render of Kerrytown Timberline showing timber framing, the market canopy and glazed frontage.'
      },
      ...caleighModelViews.map((name, index) => ({
        file: 'model-' + String(index + 1).padStart(2, '0'),
        label: 'Model photo ' + (index + 1) + ' · ' + name,
        caption: 'Physical model · ' + name,
        alt: 'Physical model of Kerrytown Timberline. ' + name
      }))
    ]
  },
  'aaron-freeman': {
    title: 'SOLFOLD',
    author: 'Aaron Freeman',
    directory: 'aaron-references',
    views: [
      {
        file: 'aerial', label: 'Bird’s-eye view',
        alt: 'Folded market canopies spread out below the sawtooth roof of the civic building.'
      },
      {
        file: 'street', label: 'Street approach',
        alt: 'From the street, a timber-clad gable frames the entrance to the covered market aisle.'
      },
      {
        file: 'canopy', label: 'Covered market',
        alt: 'Produce stalls line the market aisle on the left, opposite the glazed civic frontage.'
      },
      {
        file: 'lobby', label: 'Lobby',
        alt: 'Glazed doors reveal the market beyond the lobby. Diagonal timber braces cast shadows across the dark wood floor.'
      },
      {
        file: 'large-event', label: 'Large event hall',
        alt: 'Long-span timber trusses rise above the tall hall, with an upper gallery on the left and glazing on the right.'
      },
      {
        file: 'small-event', label: 'Small event space',
        alt: 'Diagonal timber braces cross the glazing beside the small event space’s white walls and dark wood floor.'
      }
    ]
  }
};

export function hasRenderReferences(projectKey) {
  return Object.hasOwn(projects, projectKey);
}

export function showRenderReferences(projectKey, dialog, content) {
  if (!hasRenderReferences(projectKey)) return;
  const project = projects[projectKey];
  const heading = document.createElement('h2');
  heading.textContent = project.title;
  const nav = document.createElement('div');
  nav.className = 'reference-controls';
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Choose a reference view');
  for (const view of project.views) select.add(new Option(view.label, view.file));
  const figure = document.createElement('figure');
  figure.className = 'project-reference';
  const image = new Image();
  image.decoding = 'async';
  const caption = document.createElement('figcaption');
  caption.setAttribute('aria-live', 'polite');
  const previous = document.createElement('button');
  const next = document.createElement('button');
  previous.type = next.type = 'button';
  previous.textContent = 'Previous';
  next.textContent = 'Next';

  function show(index) {
    const view = project.views[index];
    select.selectedIndex = index;
    image.alt = view.alt;
    image.src = './models/' + project.directory + '/' + view.file + '.webp';
    caption.textContent = (view.caption || view.label) + ' · ' + project.author;
    previous.disabled = index === 0;
    next.disabled = index === project.views.length - 1;
  }

  select.onchange = () => show(select.selectedIndex);
  previous.onclick = () => show(select.selectedIndex - 1);
  next.onclick = () => show(select.selectedIndex + 1);
  nav.append(previous, select, next);
  figure.append(image, caption);
  content.replaceChildren(heading, figure, nav);
  show(0);
  dialog.showModal();
}

// Earlier versions of the gallery import this entry point directly.
export function showCaleighReferences(dialog, content) {
  showRenderReferences('caleigh-bovensiep', dialog, content);
}
