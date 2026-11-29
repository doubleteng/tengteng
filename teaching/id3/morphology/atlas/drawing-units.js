/* Imperial reading aids for original plates. Imported drawings retain their printed dimensions. */
(function () {
  'use strict';

  const inchesPerMillimeter = 1 / 25.4;
  const feetPerMeter = 1 / 0.3048;
  const units = [
    ['Length', [['mm', 0.001], ['cm', 0.01], ['m', 1]]],
    ['Area', [['mm²', 0.001], ['cm²', 0.01], ['m²', 1]]],
    ['Volume', [['mm³', 0.001], ['cm³', 0.01], ['m³', 1]]]
  ];
  const number = new Intl.NumberFormat('en-US', {maximumSignificantDigits: 6});
  const contexts = {
    '2-910': [['Science-wing planning grid', 2400]],
    '3-26': [['Approximate transverse column-axis span', 11050], ['Longitudinal column spacing', 2200]],
    '3-907': [['Approximate transverse column-axis span', 11050], ['Longitudinal column spacing', 2200]],
    '3-917': [['Approximate transverse column-axis span', 11050], ['Longitudinal column spacing', 2200]],
    '7-905': [['Folded concrete section · minimum thickness', 160], ['Maximum thickness', 380], ['Playing-floor slab thickness', 300]],
    '8-901': [['Perforated screen panel', 3000, 6000]],
    '9-4': [['Roof half-module', 1220], ['First occupied floor above datum', 3200], ['Roof crest above datum', 13250]],
    '13-3': [['Office-bay axes', 9360, 5920]],
    '15-901': [['Central service block', 9150], ['Outer intervals', 2750], ['Middle interval', 3650]],
    '15-902': [['Central service block', 9150], ['Outer intervals', 2750], ['Middle interval', 3650]],
    '17-15': [['Girder span', 44800], ['Top tube diameter', 419], ['Secondary beam depth', 500]],
    '17-901': [['Façade diagonal rod diameter', 60]],
    '21-3': [['Transverse frame spacing', 3600], ['Space frame width × depth', 1800, 2400]],
    '29-10': [['Building diameter', 48000]],
    '30-23': [['Length of graphic scale', 10000]],
    '33-905': [['Precast floor plate thickness', 50], ['Cast-in-place topping thickness', 70]],
    '38-23': [['Swimming pool length', 25000]],
    '38-801': [['Swimming pool length', 25000]],
    '2-904': [['Science-wing planning grid', 2400]],
    '8-902': [['Perforated screen panel', 3000, 6000]],
    '9-901': [['Floor above datum', 3200]],
    '9-1101': [['First landing above datum', 3200], ['Second landing', 6400], ['Third landing', 9600]],
    '13-901': [['Lower terrace above datum', 7200], ['Upper terrace above datum', 10800], ['Pavilion roof above datum', 14500], ['Lift overrun above datum', 15400]],
    '13-1103': [['Roof overhang', 3100], ['Terrace above datum', 10920]],
    '15-1101': [['Precast floor unit', 3560, 6550], ['Minimum unit depth', 150], ['Maximum unit depth', 350], ['Topping', 120], ['Cantilever', 1300]],
    '30-1101': [['Inner seat above floor', 500], ['Footwell', 150], ['Outer bench', 635], ['Plywood cover', 9]],
    '32-1101': [['Slab to finished floor', 900]],
    '33-801': [['Court axes', 29600], ['Clear span', 28800], ['Roof beam', 140, 1440]],
    '41-901': [['Typical frame spacing', 5450]],
    '42-909': [['Length of graphic scale', 20000]]
  };


  // Each entry pairs a plan, section or detail in the local collection with verified project measurements.
  // Numbers are millimetres in the underlying source. Strings retain the published imperial precision.
  const projects = {
    1: [4, ['Production hall module', 3000], ['Folded south glazing unit', 3500, 2400]],
    2: [910, ['Science-wing planning grid', 2400], ['Science-wing floor to floor', 3550]],
    3: [26, ['Longitudinal column spacing', 2200], ['Transverse column axes, scaled on plan', 'about 36 ft 3 in']],
    4: [905, ['Residential floors, typical floor to floor', '10 ft'], ['First residential floor above datum', '16 ft']],
    5: [16, ['Palm shell, nominal unit length', 20000], ['Distance between bearings', 17500]],
    6: [914, ['Original showroom display area', 'about 32,300 ft²'], ['Waterfront colonnade', '10 intervals, individual lengths unverified']],
    7: [907, ['Folded frame span', 52600], ['Width of each folded frame', 2930], ['Depth of the fold', 2590]],
    8: [901, ['Perforated screen unit', 3000, 6000], ['Floor field to the central joint', 23000]],
    9: [4, ['Roof half-module', 1220], ['First occupied floor above datum', 3200], ['Roof crest above datum', 13250]],
    10: [23, ['Column spacing', 3750], ['Double-tee width', 2500]],
    11: [6, ['Overall building height', 30000], ['Long side, scaled from section', 'about 315 ft']],
    12: [12, ['Long roof edge, scaled on plan', 'about 367 ft'], ['Teaching wing depth, scaled on plan', 'about 66 ft']],
    13: [3, ['Office bay, column axes', 9360, 5920]],
    14: [935, ['Typical upper deck, scaled on plan', 'about 164 ft × 157 ft']],
    15: [1101, ['Precast floor unit', 3560, 6550], ['Structural topping', 120], ['Cantilever', 1300]],
    16: [8, ['Biomechanics and robotics laboratories, each', '60 ft × 24 ft'], ['Completed complex, floor area', '36,700 ft²']],
    17: [15, ['Steel girder span', 44800], ['Top chord tube diameter', 419], ['Secondary beam depth', 500]],
    18: [901, ['Structural ground slab thickness', '10 in']],
    19: [4, ['Maximum upper-floor projection beyond footprint', '35 ft'], ['Building floor area', '22,600 ft²']],
    20: [5, ['Gallery composite beam depth', '24 in'], ['Ground-floor diagonal section', '8 in × 8 in']],
    21: [3, ['Transverse frame spacing', 3600], ['Space frame width and depth', 1800, 2400]],
    22: [18, ['East wall of lower reading room, scaled on plan', 'about 115 ft'], ['Printed graphic scale', '60 ft']],
    23: [14, ['Glass pavilion height', '24 ft'], ['Canopy height, published', '35 ft']],
    24: [12, ['Building footprint, scaled on plans', 'about 348 ft × 230 ft']],
    25: [7, ['Published project floor area', 'about 12,745 ft²'], ['Steel frame spacing', 'Unverified on the available plan']],
    26: [901, ['Fold spacing, scaled on plan', 'about 16 ft 5 in'], ['Fold tip to column line, scaled on plan', 'about 7 ft 7 in']],
    27: [1, ['Double-beam span', '40 ft'], ['Composite floor span across atrium', '36 ft']],
    28: [901, ['DLT roof module, maximum length and width', '70 ft × 20 ft']],
    29: [10, ['Overall building diameter', 48000]],
    30: [1101, ['Inner seat above finished floor', 500], ['Outer bench height', 635], ['Plywood cover', 9]],
    31: [25, ['Double-tee LVL floor beam span', 8000]],
    32: [1101, ['Slab to finished floor, design detail', 900], ['Library floor area', '14,500 ft²']],
    33: [801, ['Court clear span', 28800], ['Distance between court axes', 29600], ['Roof beam section', 140, 1440]],
    34: [20, ['Structural bay', '10 ft × 32 ft'], ['CLT panel length across six intervals', '60 ft']],
    35: [904, ['Commons truss spacing', '12 ft'], ['Commons length', '84 ft'], ['Commons width from wide to narrow end', 'about 54 ft to 33 ft']],
    36: [801, ['Auditorium interior', '71 ft 3 5/8 in × 52 ft 9 1/4 in']],
    37: [901, ['Office bar plan', 30000, 8000]],
    38: [23, ['Pool length', 25000], ['Glulam portal spacing', 2500], ['Glulam portal section', 220, 1020]],
    39: [902, ['Overall length along the stable ranges', 'nearly 328 ft']],
    40: [4, ['Structural timber stock', 90, 342], ['Square concrete floor tile', 500, 500]],
    41: [901, ['Typical timber frame spacing', 5450]],
    42: [909, ['Transverse clear span', 44800], ['Frame spacing', 6400]]
  };

  function project(host, caseId, showPlate) {
    if (!host) return;
    const entry = projects[caseId];
    host.replaceChildren();
    if (!entry) return;
    host.classList.add('project-dimensions');
    const header = element('div'), title = element('h3', 'Project dimensions');
    header.className = 'project-dimensions-heading';
    header.append(title);
    if (showPlate) {
      const open = element('button', 'Open related drawing');
      open.type = 'button';
      open.addEventListener('click', () => showPlate(entry[0]));
      header.append(open);
    }
    const list = element('dl');
    for (const [label, ...measurements] of entry.slice(1)) {
      const value = measurements.map(displayDimension).join(' × ');
      const pair = element('div');
      pair.append(element('dt', label), element('dd', value));
      list.append(pair);
    }
    host.append(header, list);
  }

  function displayDimension(value) {
    if (typeof value === 'string') return value;
    return feetAndInches(value, Math.abs(value) >= 2500 ? 1 : 16);
  }

  function feetAndInches(millimeters, precision = 16) {
    const exact = Math.abs(millimeters) * inchesPerMillimeter;
    const prefix = millimeters < 0 ? '−' : '';
    if (exact && exact < 1 / 16) return prefix + number.format(exact) + ' in';
    const ticks = Math.round(exact * precision) * (16 / precision);
    const feet = Math.floor(ticks / 192);
    const remainder = ticks % 192, inches = Math.floor(remainder / 16);
    let numerator = remainder % 16, denominator = 16;
    while (numerator && numerator % 2 === 0) { numerator /= 2; denominator /= 2; }
    const fraction = numerator ? (inches ? ' ' : '') + numerator + '/' + denominator : '';
    const approx = Math.abs(exact - ticks / 16) > 1e-8 ? '≈ ' : '';
    const inchesText = (inches || !fraction ? String(inches) : '') + fraction;
    return approx + prefix + (feet ? feet + ' ft' + (remainder ? ' ' + inchesText + ' in' : '') : inchesText + ' in');
  }

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function mount(host, caseId, plate) {
    if (!host) return;
    const page = projects[caseId];
    const related = page && page[0] === Number(plate) ? page.slice(1) : null;
    const key = contexts[caseId + '-' + plate] || related;
    host.replaceChildren();
    host.classList.add('drawing-units');
    if (key) {
      if (key === related) host.append(element('strong', 'Project dimensions'));
      const values = element('dl');
      values.className = 'drawing-key';
      for (const [label, ...dimensions] of key) {
        values.append(element('dt', label), element('dd', dimensions.map(displayDimension).join(' × ')));
      }
      host.append(values);
    }

    const details = element('details');
    details.append(element('summary', 'Convert a printed dimension'));
    const form = element('div');
    form.className = 'drawing-convert';
    const valueLabel = element('label', 'Drawing value'), input = element('input');
    input.type = 'text'; input.inputMode = 'decimal'; input.autocomplete = 'off';
    valueLabel.append(input);
    const unitLabel = element('label', 'Printed unit'), select = element('select');
    units.forEach(([category, options], i) => {
      const optgroup = element('optgroup');
      optgroup.label = category;
      for (const [symbol, meters] of options) {
        const option = element('option', symbol);
        option.value = symbol; option.dataset.meters = String(meters); option.dataset.power = String(i + 1);
        optgroup.append(option);
      }
      select.append(optgroup);
    });
    unitLabel.append(select);
    const output = element('output');
    output.setAttribute('aria-live', 'polite');
    function convert() {
      const raw = input.value.trim();
      if (!raw) { output.textContent = ''; return; }
      if (!/^[+−-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)) {
        output.textContent = 'Use a decimal point and omit thousands separators.'; return;
      }
      const value = Number(raw.replace('−', '-')), selected = select.options[select.selectedIndex];
      const power = Number(selected.dataset.power), meters = Number(selected.dataset.meters);
      const converted = value * Math.pow(meters * feetPerMeter, power);
      if (!Number.isFinite(converted)) { output.textContent = 'Enter a smaller value.'; return; }
      if (power > 1 && value < 0) { output.textContent = 'Enter a nonnegative area or volume.'; return; }
      output.textContent = power === 1 ? feetAndInches(value * meters * 1000) :
        number.format(converted) + (power === 2 ? ' ft²' : ' ft³');
    }
    input.addEventListener('input', convert); select.addEventListener('change', convert);
    form.append(valueLabel, unitLabel, output);
    details.append(form); host.append(details);
  }

  function applies(item) {
    if (!item?.image) return false;
    return !/photograph|visualisation|^Construction$/i.test(item.kind) ||
      /detail|structural drawing|elevation|section|annotated|measured|drawing|dimension|plan\b|diagram/i.test(item.title);
  }

  window.DrawingUnits = {mount, applies, project};
})();
