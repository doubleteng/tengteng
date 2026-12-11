/* Selected course slides and short studio reading exercises. */
(function () {
  'use strict';

  const directory = 'atlas/lectures/';
  const topics = [
    {
      name: 'Bay patterns', lecture: 'Lecture 2', title: 'Structural bay patterns and taxonomies',
      pdf: '02-structural-bay-patterns.pdf', pdfLabel: 'Open full lecture (94 pages)',
      project: 1, projectPrompt: 'Find the two walls that receive one precast roof unit.',
      slides: [
        {page: 13, image: 'https://lh3.googleusercontent.com/d/15MnF7_iuiH8y25K-PyZstZ1etKUkxOAs=s0', title: 'One-way bay with three horizontal levels',
          read: 'Start at the top surface. At each bearing, turn and follow the member underneath to its own supports.',
          question: 'What makes the lowest horizontal girder primary in this bay?',
          options: ['It sits immediately below the loaded surface.', 'It delivers beam reactions to the columns.', 'It runs in the same direction as the top span.'],
          correct: 1, feedback: 'The top layer bears on the secondary members. Their ends bear on the primary girder, which spans between columns.'},
        {page: 14, image: 'https://lh3.googleusercontent.com/d/1GCwH1wlj0fHj3Gq-1n0ymrE5vWmaSVQW=s0', title: 'One-way bay with two horizontal levels',
          read: 'Compare this drawing with the three-level bay. Count the transfers between horizontal members before the load reaches a column.',
          question: 'What rank does the surface have when it spans directly to the primary girders?',
          options: ['Primary horizontal', 'Secondary horizontal', 'Tertiary horizontal'],
          correct: 1, feedback: 'The surface spans to the primary girders. This bay has two horizontal levels.'},
        {page: 16, image: 'https://lh3.googleusercontent.com/d/1hRylU_WNcmA5ex0ZdGSiD5F2pK9Q-pEs=s0', title: 'One-way panels bearing directly on walls',
          read: 'Locate the vertical supports at the ends of a panel. Follow the span arrow across the opening.',
          question: 'Which element carries the horizontal span between the bearing walls?',
          options: ['The roof panel itself', 'A secondary joist below the panel', 'An intermediate girder'],
          correct: 0, feedback: 'The panel ends bear directly on the walls. Each panel acts as a primary horizontal member.'},
        {page: 24, image: 'https://lh3.googleusercontent.com/d/1oUAWXY8kZ5ra7AnHu-NVtldqui4I7xWe=s0', title: 'Two-way bay on a grid of beams',
          read: 'Trace both arrows on the loaded surface. Find the supporting beams along the edges and identify where the beams meet columns.',
          question: 'How does the load reach the columns in this drawing?',
          options: ['Through a single row of joists', 'Directly from the surface at every corner', 'Through primary beams on both grid axes'],
          correct: 2, feedback: 'The surface delivers load in two directions. Beams on both axes collect those reactions and transfer them to columns.'},
        {page: 25, image: 'https://lh3.googleusercontent.com/d/1ow6GUUgflF5uLWwlVQj1E8wVf37TZ8LN=s0', title: 'Two-way slab bearing directly on columns',
          read: 'Follow the two span directions and locate the first vertical support. Compare the underside with the preceding drawing.',
          question: 'Which horizontal part carries load to the columns?',
          options: ['A two-way slab', 'Perimeter joists', 'Two stacked layers of beams'],
          correct: 0, feedback: 'The slab itself spans in both directions and transfers its reactions at the column supports.'}
      ]
    },
    {
      name: 'Load paths', lecture: 'Lecture 4', title: 'Load types, areas and paths',
      pdf: '04-load-types-areas-paths.pdf', pdfLabel: 'Open full lecture (174 pages)',
      project: 17, projectPrompt: 'Follow a floor unit through the steel floor beams to a transverse truss.',
      slides: [
        {page: 121, image: 'https://lh3.googleusercontent.com/d/1EXB3eoz6nEKoe0bl37jUwpR8LUMudI_z=s0', title: 'A timber bay from roof to footing',
          read: 'Choose one roof panel. Follow one end reaction to a beam, then a girder, a column and the footing.',
          question: 'What does the column receive directly in this exploded bay?',
          options: ['The panel edge', 'The girder reaction', 'The footing reaction from above'],
          correct: 1, feedback: 'The girder ends bear on the columns. Each column collects the reactions delivered at that location and carries them down to the footing.'},
        {page: 120, image: 'https://lh3.googleusercontent.com/d/1aCRQ898QgW2QNjg6tw5eSl9tqnpmCoor=s0', title: 'Horizontal and vertical roles',
          read: 'Read the words horizontal and vertical with each role. The primary horizontal member still needs a vertical support.',
          question: 'Which part transfers the column load into the soil?',
          options: ['The secondary member', 'The tertiary member', 'The foundation or footing'],
          correct: 2, feedback: 'Following the load beyond the primary vertical member leads to the foundation and the supporting ground.'},
        {page: 131, image: 'https://lh3.googleusercontent.com/d/17UUKeZwQkKa3XHNge93guNIGtoAIV6eb=s0', title: 'The tributary load on a beam',
          read: 'Find one of the four beams. Mark the panel portions delivering load to it and follow that beam to the girders.',
          question: 'Which components immediately supply load to these secondary beams?',
          options: ['Mass plywood panels', 'Footings', 'Primary columns'],
          correct: 0, feedback: 'The twelve panels distribute load to four beams according to their bearings. Each beam then transfers its collected load to its end supports.'}
      ]
    },
    {
      name: 'Precast concrete', lecture: 'Concrete exercise', title: 'Tributary elements in a double-tee bay',
      pdf: 'precast-tributary-elements.pdf', pdfLabel: 'Open original exercise (1 page)',
      project: 3, projectPrompt: 'Trace the slab stems to the facade girders in Wohnregal.',
      slides: [
        {page: 1, image: 'https://lh3.googleusercontent.com/d/1Fq-SdDTeGx3JamIvl0hm_--Uv1KMn_bA=s0', title: 'Double tee, beam, column and footing',
          read: 'Trace one double tee along its stems to the beam. Repeat the trace on the floor below and locate both contributions at the same column.',
          question: 'How many independently spanning horizontal levels are shown between a roof load and its column?',
          options: ['One', 'Two', 'Three'],
          correct: 1, feedback: 'The flange and stems act as one precast unit. The double tee bears on a beam, and that beam transfers its end reaction to the column.'}
      ]
    },
    {
      name: 'Steel', lecture: 'Lecture 9', title: 'Steel building and roof',
      pdf: '09-steel-roof-reading.pdf', pdfLabel: 'Open lecture excerpt (pp. 60–70)', pdfStarts: 60,
      project: 17, projectPrompt: 'Find the members that span between adjacent transverse trusses at Centre Pompidou.',
      slides: [
        {page: 68, image: 'https://lh3.googleusercontent.com/d/1CZoYMLznn4uhzNCMK3RMb-6KjQlnEvBC=s0', title: 'A 30 × 60 ft bay with 60 ft joists',
          read: 'Use the dimensions and the open-web members’ end bearings to tell a joist from a joist girder.',
          question: 'Which members receive the ends of the 60 ft joists?',
          options: ['The metal deck sheets', 'Neighbouring joists', 'The 30 ft joist girders'],
          correct: 2, feedback: 'In Option 1 the joists span 60 ft to joist girders. Each joist girder spans 30 ft between column bearings.'},
        {page: 70, image: 'https://lh3.googleusercontent.com/d/1KkNqIzvzI99oY6R5VEauj0PqYCKrVm9U=s0', title: 'The same bay with 30 ft joists',
          read: 'Compare the two options. The column grid stays at 30 × 60 ft while the framing turns through a quarter turn.',
          question: 'In Option 2, which member now spans 60 ft?',
          options: ['The primary joist girder', 'The secondary joist', 'The corrugated deck sheet'],
          correct: 0, feedback: 'The joist girder spans 60 ft between columns. Secondary joists span 30 ft to those girders, and the deck spans across the joists.'},
        {page: 61, image: 'https://lh3.googleusercontent.com/d/1g5r6YC9EhR12qCU8m-T7ND2gTIgxacu6=s0', title: 'The steel roof element schedule',
          read: 'Follow the three groups in the roof parameters. At each transfer, identify the line of support receiving the load.',
          question: 'Which component is tertiary in this roof exercise?',
          options: ['The joist girder', 'The corrugated metal deck', 'The open-web steel joist'],
          correct: 1, feedback: 'The deck bears on open-web joists, the joists bear on joist girders, and the joist girders transfer their reactions to the columns.'}
      ]
    },
    {
      name: 'Mass timber', lecture: 'Lecture 7', title: 'Wood floor framing',
      pdf: '07-wood-floor-reading.pdf', pdfLabel: 'Open lecture excerpt (pp. 5–8)', pdfStarts: 5,
      project: 33, projectPrompt: 'Compare the roof surface and its receiving glulam frame at Sargans.',
      slides: [
        {page: 5, image: 'https://lh3.googleusercontent.com/d/1mpIqRkam6eBFznd1Q8puTnJypt7AGH1j=s0', title: 'Mass plywood deck and glulam framing',
          read: 'Find the edge of one mass plywood panel. Follow its span across the beams, then trace a beam to its supporting glulam girder.',
          question: 'Two members are both glulam. How do you distinguish the primary girder from the secondary beam here?',
          options: ['Count the laminations shown on the end grain.', 'Choose whichever member is drawn longest.', 'Look for the member that receives beams and spans to columns.'],
          correct: 2, feedback: 'The girder receives beam-end reactions and lands on columns. The same material serves two ranks because the members have different bearings.'}
      ]
    }
  ];

  function mount(host) {
    document.title = 'Structure lectures | Integrated Design III';
    host.innerHTML = '<nav class="abread" aria-label="Breadcrumb"><a href="#morphology">Morphology</a> / <a href="#structure">Structure</a> / Structure lectures</nav>' +
      '<header class="aheading lecture-heading"><div><h1>Structure lectures</h1><p>Choose a bay, find where its members bear, and trace a gravity load down to a support. Use the course drawings to identify the primary, secondary and tertiary elements in each system.</p></div></header>' +
      '<div class="lecture-topics" role="group" aria-label="Lecture topic"></div><section class="lecture-study" aria-label="Course drawing and reading exercise"><div class="lecture-drawing"><div class="lecture-figure-head"><p class="lecture-origin"></p><label>Course drawing<select class="lecture-select"></select></label></div><figure><img class="lecture-slide"><figcaption></figcaption></figure><a class="lecture-pdf" target="_blank" rel="noopener"></a></div>' +
      '<aside class="lecture-read"><h2>Read the drawing</h2><p class="lecture-prompt"></p><form><fieldset><legend></legend><div class="lecture-answers"></div></fieldset><button class="abutton" type="submit">Check my reading</button><p class="lecture-result" role="status"></p></form><div class="lecture-transfer"><h3>Trace it in a precedent</h3><p></p><a class="abutton"></a></div></aside></section>' +
      '<div class="lecture-footer"><a href="#structure">Explore a structural bay</a><a href="#atlas">Browse all precedents</a></div>';
    const find = selector => host.querySelector(selector);
    const element = (tag, text) => { const el = document.createElement(tag); el.textContent = text; return el; };
    const select = find('.lecture-select');
    const drawing = find('.lecture-slide');
    const state = topics.map(() => ({page: 0, attempts: new Map()}));
    let current = 0;

    function displayResult(response) {
      const slide = topics[current].slides[state[current].page];
      const correct = response === slide.correct;
      const result = find('.lecture-result');
      result.textContent = correct ? 'Correct. ' + slide.feedback : 'Trace the bearing at the end of the member and try again.';
      result.className = 'lecture-result ' + (correct ? 'is-correct' : 'is-retry');
    }
    function showDrawing() {
      const topic = topics[current], local = state[current], slide = topic.slides[local.page];
      drawing.src = slide.image;
      drawing.alt = topic.lecture + ', page ' + slide.page + '. ' + slide.title + '.';
      find('figcaption').textContent = topic.lecture + ' · p. ' + slide.page + ' · ' + slide.title;
      find('.lecture-pdf').href = directory + topic.pdf + '#page=' + (slide.page - (topic.pdfStarts || 1) + 1);
      find('.lecture-pdf').textContent = topic.pdfLabel;
      find('.lecture-prompt').textContent = slide.read;
      find('legend').textContent = slide.question;
      const answers = find('.lecture-answers');
      answers.replaceChildren();
      answers.onchange = () => { find('.lecture-result').textContent = ''; };
      const last = local.attempts.get(local.page);
      slide.options.forEach((choice, i) => {
        const label = element('label', ''), radio = document.createElement('input');
        radio.type = 'radio'; radio.name = 'lectureAnswer'; radio.value = String(i);
        radio.checked = i === last;
        label.append(radio, element('span', choice)); answers.append(label);
      });
      find('.lecture-result').textContent = '';
      if (last !== undefined) displayResult(last);
    }
    function chooseTopic(index) {
      current = index;
      const topic = topics[index];
      find('.lecture-topics').querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
      find('.lecture-origin').textContent = topic.lecture + ' · ' + topic.title;
      select.replaceChildren();
      topic.slides.forEach((slide, i) => { const option = element('option', slide.title); option.value = String(i); select.append(option); });
      select.value = String(state[index].page);
      const caseLink = find('.lecture-transfer a');
      caseLink.href = window.AtlasPages.link(topic.project,'path');
      caseLink.textContent = window.ATLAS[topic.project].name;
      find('.lecture-transfer p').textContent = topic.projectPrompt;
      showDrawing();
    }
    topics.forEach((topic, i) => {
      const button = element('button', topic.name); button.type = 'button';
      button.onclick = () => chooseTopic(i); find('.lecture-topics').append(button);
    });
    select.onchange = () => { state[current].page = Number(select.value); showDrawing(); };
    find('form').onsubmit = event => {
      event.preventDefault();
      const answer = find('input[name="lectureAnswer"]:checked');
      if (!answer) { find('.lecture-result').textContent = 'Choose an answer first.'; return; }
      const choice = Number(answer.value);
      state[current].attempts.set(state[current].page, choice); displayResult(choice);
    };
    chooseTopic(0);
  }
  window.StructureLectures = {mount};
})();
