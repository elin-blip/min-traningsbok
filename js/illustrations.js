const muscleMapRegions = {
  E014: { Rygg: ['lats'] },
  E016: { Ben: ['quads', 'hamstrings', 'glutes'] },
  E027: { Armar: ['triceps'] },
  E030: { Rygg: ['upperBack', 'lats'] },
  E035: { Rygg: ['lats'] },
  E038: { Armar: ['triceps'] },
  E041: { Armar: ['biceps'] }
};

// The order matches the rows in both muscle-map masks.
const muscleRegions = {
  deltoids: ['Axlar'],
  chest: ['Bröst', 'Bröst (stretch)'],
  core: ['Bål'],
  hipFlexors: ['Höftböjare', 'Höftböjare (stretch)'],
  quads: ['Framsida lår', 'Ben'],
  adductors: ['Insida lår'],
  biceps: ['Armar'],
  ankles: ['Fotledsstabilisatorer'],
  upperBack: ['Övre rygg', 'Rygg'],
  lats: ['Rygg'],
  thoracic: ['Bröstrygg (rörlighet)'],
  lateralHip: ['Höftstabilisatorer'],
  glutes: ['Säte', 'Höftrotatorer'],
  hamstrings: ['Baksida lår', 'Ben'],
  calves: ['Vader'],
  triceps: ['Armar']
};
const profileArt = {
  female: { map: 'strength-balance' },
  male: { map: 'strength-build', folder: 'strength-build' },
  sculpt: { map: 'sculpt', folder: 'sculpt' },
  performance: { map: 'performance', folder: 'performance' },
  [activeLifeProfile]: { map: 'strength-balance', folder: 'active-life' }
}[profile];
const muscleMapAsset = 'illustrationer/muskelkartor/' + profileArt.map;

const artworkSelector = 'img[data-artwork]';

function artworkMarkup(source, alt, mask) {
  const asset = illustrationAssets[source];
  if (!asset) return '';
  const [name, width, height] = asset;
  const maskAsset = illustrationAssets[mask];
  return `<img class="illustration" data-artwork="${name}" ${maskAsset ? `data-artwork-mask="${maskAsset[0]}"` : ''}
    width="${width}" height="${height}" decoding="async" alt="${esc(alt)}">`;
}

function showArtwork(img) {
  const { artwork, artworkMask } = img.dataset;
  if (!artwork) return;
  img.src = 'illustrationer/bilder/' + artwork;
  delete img.dataset.artwork;
  if (artworkMask) {
    img.parentElement.style.setProperty(
      '--muscle-mask',
      // Absolute URL: a relative url() here would resolve against css/app.css.
      'url(' + new URL('illustrationer/bilder/' + artworkMask, document.baseURI).href + ')'
    );
    img.parentElement.dataset.maskReady = '';
  }
}

const artworkObserver =
  typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            artworkObserver.unobserve(entry.target);
            if (entry.target.isConnected) showArtwork(entry.target);
          }
        },
        { rootMargin: '120px 0px' }
      )
    : null;

function watchArtwork(node, callback) {
  if (!(node instanceof Element)) return;
  if (node.matches(artworkSelector)) callback(node);
  node.querySelectorAll(artworkSelector).forEach(callback);
}

new MutationObserver(records => {
  for (const record of records) {
    for (const node of record.removedNodes)
      watchArtwork(node, img => artworkObserver?.unobserve(img));
    for (const node of record.addedNodes)
      watchArtwork(node, img => {
        if (artworkObserver) artworkObserver.observe(img);
        else {
          img.loading = 'lazy';
          showArtwork(img);
        }
      });
  }
}).observe(app, { childList: true, subtree: true });

function exerciseIllustration(exercise) {
  const filename = exercise.id + '.png';
  const source = [
    profileArt.folder && 'illustrationer/' + profileArt.folder + '/' + filename,
    exercise.illustration,
    'illustrationer/gemensamt/' + filename,
    'illustrationer/' + filename
  ].find(path => illustrationAssets[path]) ||
    // Last resort: another profile's picture (exercises added for one profile
    // still show up in every profile's library).
    Object.keys(illustrationAssets).find(path => path.endsWith('/' + filename));
  return source ? artworkMarkup(source, exercise.name) : '';
}

// underImage: markup placed directly below the pictures (e.g. sets and reps).
function exerciseVisual(exercise, note = '', underImage = '') {
  const illustration = exerciseIllustration(exercise);
  const technique = exerciseTechnique(exercise, isActiveLife, note);
  // Without an illustration the muscle map is left out too; the text takes its place.
  if (!illustration) return `${underImage}${technique}`;
  return `<div class="exercise-visual">${illustration}${muscleMap([exercise.id])}</div>${underImage}${technique}`;
}

const activeLifeNotes = new Map();

// "Fäll ut alla" at the top of a pass / the library opens every fold-out with
// that label and keeps them open when the view is redrawn.
const expandAll = {};
function expandAllButton(label, text) {
  return `<button type="button" class="library-link expand-all" data-label="${esc(label)}" data-text="${esc(text)}" onclick="toggleExpandAll(this)">${expandAll[label] ? 'Fäll ihop alla ' + esc(text) : 'Fäll ut alla ' + esc(text)}</button>`;
}
function toggleExpandAll(button) {
  const label = button.dataset.label;
  const open = !expandAll[label];
  expandAll[label] = open;
  app.querySelectorAll('details').forEach(details => {
    const summary = details.querySelector(':scope > summary');
    if (summary?.textContent !== label) return;
    details.open = open;
    if (summary.dataset.note) activeLifeNotes.set(summary.dataset.note, open);
  });
  app.querySelectorAll(`.expand-all[data-label="${CSS.escape(label)}"]`).forEach(b => {
    b.textContent = (open ? 'Fäll ihop alla ' : 'Fäll ut alla ') + b.dataset.text;
  });
}
function textDetail(label, body, expanded = false, note = '') {
  const track = isActiveLife && note;
  const open =
    expandAll[label] || (track ? (activeLifeNotes.get(note) ?? expanded) : expanded);
  const toggle = track
    ? `data-note="${esc(note)}" onclick="activeLifeNotes.set(this.dataset.note,!this.parentElement.open)"`
    : '';
  const style =
    isActiveLife && label === 'Sittande alternativ' ? 'tech seated-alternative' : 'tech';
  return `<details class="${style}" ${open ? 'open' : ''}><summary ${toggle}>${esc(label)}</summary>${body}</details>`;
}

function exerciseTechnique(exercise, expanded = false, note = '') {
  return textDetail('Tänk på…', `<small>${esc(exercise.technique)}</small>`, expanded, note);
}

function muscleMap(ids) {
  const exercises = ids.map(get).filter(Boolean);
  const primary = [...new Set(exercises.flatMap(e => e.primary))];
  const secondary = [...new Set(exercises.flatMap(e => e.secondary))].filter(
    name => !primary.includes(name)
  );
  const regions = Object.entries(muscleRegions);

  function matches(exercise, labels, region, groups) {
    return labels.some(label => {
      const overrides = muscleMapRegions[exercise.id]?.[label];
      return overrides ? overrides.includes(region) : groups.includes(label);
    });
  }

  const highlights = regions
    .map(([region, groups], index) => {
      const main = exercises.some(e => matches(e, e.primary, region, groups));
      const supporting = exercises.some(e => matches(e, e.secondary, region, groups));
      if (!main && !supporting) return '';
      const row = (index / (regions.length - 1)) * 100;
      return (
        '<span class="muscle-region ' +
        (main ? 'primary' : 'secondary') +
        '" style="--mask-row:' +
        row +
        '%"></span>'
      );
    })
    .join('');

  const label = 'Primära: ' + primary.join(', ') + '; Sekundära: ' + secondary.join(', ');
  const style = '--mask-height:' + regions.length * 100 + '%';
  const picture = artworkMarkup(muscleMapAsset + '.png', '', muscleMapAsset + '-mask.png');
  return `<div class="muscle-map" role="img" aria-label="${esc(label)}" style="${style}">${picture}${highlights}</div>`;
}
