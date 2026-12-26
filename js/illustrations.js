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
  // Dark mode loads the prepared dark picture straight away, so no light version flashes by.
  if (typeof darkTestOn === 'function' && darkTestOn()) {
    img.addEventListener('error', () => { img.src = 'illustrationer/bilder/' + artwork; }, { once: true });
    img.src = 'illustrationer/dark/' + artwork + '?v=15';
    img.dataset.dkImg = '1';
    const floor = typeof darkFloors === 'object' && darkFloors[artwork.replace(/\.webp$/, '')];
    if (floor) img.style.setProperty('--floor', (floor * 100).toFixed(1) + '%');
    const horizon = typeof darkHorizons === 'object' && darkHorizons[artwork.replace(/\.webp$/, '')];
    if (horizon) img.style.setProperty('--horizon', (horizon * 100).toFixed(1) + '%');
    if (typeof darkNoRoom === 'object' && darkNoRoom.has(artwork.replace(/\.webp$/, ''))) img.classList.add('no-room');
  } else img.src = 'illustrationer/bilder/' + artwork;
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
  const source = exerciseIllustrationPath(exercise);
  return source ? artworkMarkup(source, exercise.name) : '';
}
function exerciseIllustrationPath(exercise) {
  const filename = exercise.id + '.png';
  return [
    profileArt.folder && 'illustrationer/' + profileArt.folder + '/' + filename,
    exercise.illustration,
    'illustrationer/gemensamt/' + filename,
    'illustrationer/' + filename
  ].find(path => illustrationAssets[path]) ||
    // Last resort: another profile's picture (exercises added for one profile
    // still show up in every profile's library).
    Object.keys(illustrationAssets).find(path => path.endsWith('/' + filename));
}
// Which profile a picture belongs to, as an index in the profile list (Balance,
// Build Up, Sculpt, Performance, Active Life). Root and gemensamt are Balance's pink figure.
const artProfileOrder = ['gemensamt', 'strength-build', 'sculpt', 'performance', 'active-life'];
function artProfileRank(path) {
  const folder = String(path || '').split('/').length === 3 ? path.split('/')[1] : 'gemensamt';
  const rank = artProfileOrder.indexOf(folder);
  return rank < 0 ? artProfileOrder.length : rank;
}
function ownArtRank() {
  return artProfileRank(profileArt.folder ? 'illustrationer/' + profileArt.folder + '/x.png' : 'illustrationer/x.png');
}

// underImage: markup placed directly below the pictures (e.g. sets and reps).
// Title in Swedish with the English name under it (when the exercise has an English name).
// Stretch and mobility exercises say so after the English name:
// "Chest Opener · Rörlighet" (Elin 2026-12-19).
function exerciseTitle(exercise) {
  const mobility =
    typeof exerciseTypes === 'function'
      ? exerciseTypes(exercise).includes('Rörlighet & stretch')
      : exercise.category === 'mobility';
  const tag = text => (mobility ? (text ? text + ' · Rörlighet' : 'Rörlighet') : text);
  const sv = typeof swedishNames !== 'undefined' && swedishNames[exercise.id];
  if (sv) return { title: sv, sub: tag(exercise.name) };
  const en = typeof englishNames !== 'undefined' && englishNames[exercise.id];
  return { title: exercise.name, sub: tag(en || '') };
}
// "vila 135 sek" -> "vila 2 min 15 sek" (display only; stored doses keep seconds).
function friendlyRest(text) {
  return String(text || '').replace(/vila (\d+) sek/g, (match, value) => {
    const seconds = Number(value);
    if (seconds < 60) return match;
    const rest = seconds % 60;
    return 'vila ' + Math.floor(seconds / 60) + ' min' + (rest ? ' ' + rest + ' sek' : '');
  });
}
function exerciseVisual(exercise, note = '', underImage = '', withTechnique = true) {
  const illustration = exerciseIllustration(exercise);
  if (exercise.own) {
    const technique = withTechnique ? exerciseTechnique(exercise, isActiveLife, note) : '';
    const picture = exercise.photo
      ? `<img class="illustration own-photo" src="${exercise.photo}" alt="${esc(exercise.name)}">`
      : '<span class="own-photo-empty">Egen övning</span>';
    return `<div class="exercise-visual own-visual">${picture}${muscleMap([exercise.id])}</div>${underImage}${technique}`;
  }
  const technique = withTechnique ? exerciseTechnique(exercise, isActiveLife, note) : '';
  // No picture yet: a box saying one is coming, next to the muscle map (Elin
  // 2026-12-19: new exercises can be used before their pictures are made).
  if (!illustration)
    return `<div class="exercise-visual image-coming-visual"><span class="image-coming">Bild kommer snart</span>${muscleMap([exercise.id])}</div>${underImage}${technique}`;
  return `<div class="exercise-visual">${illustration}${muscleMap([exercise.id])}</div>${underImage}${technique}`;
}

const activeLifeNotes = new Map();

// "Fäll ut alla flikar" at the top of a pass / the library opens every small
// fold-out (Tänk på…, Redskap, Alternativ, Ange vikt) and keeps them open when the view is redrawn.
let expandAll = false;
function expandAllButton() {
  if (isActiveLife) return ''; // Active Life: no "Fäll ut alla flikar" (Elin 2026-12-14)
  return `<button type="button" class="library-link expand-all" onclick="toggleExpandAll()">${expandAllLabel()}</button>`;
}
// Same black triangle as other things that open in place: right when closed, down
// when open (Elin 2026-12-15; a double chevron was tried and declined).
function expandAllLabel() {
  return `<span class="expand-all-mark" aria-hidden="true">${expandAll ? '▼' : '▶'}</span>${expandAll ? 'Fäll in alla flikar' : 'Fäll ut alla flikar'}`;
}
function toggleExpandAll() {
  expandAll = !expandAll;
  app.querySelectorAll('details.tech:not(.muscles), details.weight-entry').forEach(details => {
    details.open = expandAll;
    const note = details.querySelector(':scope > summary')?.dataset.note;
    if (note) activeLifeNotes.set(note, expandAll);
  });
  app.querySelectorAll('.expand-all').forEach(button => {
    button.innerHTML = expandAllLabel();
  });
}
function textDetail(label, body, expanded = false, note = '') {
  const track = isActiveLife && note;
  const open =
    expandAll || (track ? (activeLifeNotes.get(note) ?? expanded) : expanded);
  const toggle = track
    ? `data-note="${esc(note)}" onclick="activeLifeNotes.set(this.dataset.note,!this.parentElement.open)"`
    : '';
  const style =
    isActiveLife && label === 'Sittande alternativ' ? 'tech seated-alternative' : 'tech';
  return `<details class="${style}" ${open ? 'open' : ''}><summary ${toggle}>${esc(label)}</summary>${body}</details>`;
}

// A breathing tip under the advice, by kind of exercise, in light blue
// (Elin 2026-12-19). Exercises whose advice already covers breathing get none.
const breathHolds = new Set(['E012', 'E016', 'E105', 'E147']);
const breathCarries = new Set(['E078', 'E101', 'E102']);
const breathTwists = new Set(['E039', 'E074', 'E145']);
// Breathing tips written for one exercise.
const breathCustom = { E182: 'Andas lugnt genom hela serien.' };
function breathingTip(exercise) {
  if (breathCustom[exercise.id]) return breathCustom[exercise.id];
  if (/andas|andning|andan/i.test(exercise.technique || '')) return '';
  const equipment = exercise.equipment_required || [];
  if (breathCarries.has(exercise.id)) return 'Andas lugnt och jämnt medan du går, med magen lätt spänd.';
  if (breathHolds.has(exercise.id)) return 'Andas lugnt hela tiden och håll inte andan.';
  if (breathTwists.has(exercise.id)) return 'Andas ut när du vrider eller trycker ut, in på vägen tillbaka.';
  switch (exercise.category) {
    case 'mobility':
      return 'Andas lugnt och låt rörelsen bli lite större på utandningen.';
    case 'balance':
      return 'Andas lugnt och jämnt, då är det lättare att stå stadigt.';
    case 'cardio':
    case 'conditioning':
      return 'Andas i jämn takt genom hela rörelsen.';
    case 'power':
      return 'Andas ut kraftigt i den snabba delen.';
  }
  if (equipment.some(item => ['Skivstång', 'Trapbar'].includes(item)))
    return 'Andas in och spänn magen före varje repetition, andas ut när du är förbi det tyngsta.';
  if (isActiveLife) return 'Andas ut när du tar i, in när du släpper.';
  return 'Andas ut i den tunga delen av rörelsen, in på vägen tillbaka.';
}

function exerciseTechnique(exercise, expanded = false, note = '') {
  if (!exercise.technique) return '';
  const breath = breathingTip(exercise);
  // Active Life: the advice is shown as plain text, without a "Tänk på…" heading.
  if (isActiveLife)
    return `<p class="technique-text${exercise.technique.includes('\n') ? ' technique-steps' : ''}">${esc(exercise.technique)}</p>${
      breath ? `<p class="technique-text breath-tip">${esc(breath)}</p>` : ''
    }`;
  return textDetail(
    'Tänk på…',
    `<small${exercise.technique.includes('\n') ? ' class="technique-steps"' : ''}>${esc(exercise.technique)}</small>${breath ? `<small class="breath-tip">${esc(breath)}</small>` : ''}`,
    expanded,
    note
  );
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

// Hide "Fäll ut alla flikar" when the view has nothing to fold out (e.g. Active Life
// passes without weights, where the advice is plain text).
new MutationObserver(() => {
  const empty = !app.querySelector('details.tech:not(.muscles), details.weight-entry');
  app.querySelectorAll('.expand-all').forEach(button => (button.hidden = empty));
}).observe(app, { childList: true });
