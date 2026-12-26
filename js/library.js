const libraryMuscleGroups = {
  'Framsida lår': 'Ben',
  'Baksida lår': 'Ben',
  'Insida lår': 'Ben',
  Vader: 'Ben',
  Höftböjare: 'Höft',
  Höftrotatorer: 'Höft',
  Höftstabilisatorer: 'Höft',
  Fotledsstabilisatorer: 'Ben',
  'Övre rygg': 'Rygg',
  Bröstrygg: 'Rygg'
};
function exerciseMuscles(exercise) {
  return [
    ...new Set(
      exercise.primary.map(label => {
        const name = label.replace(/ \(.*\)$/, '');
        return libraryMuscleGroups[name] ?? name;
      })
    )
  ];
}
const libraryExerciseTypes = {
  E001: ['Explosivitet'],
  E003: ['Balans & kontroll', 'Styrka'],
  E004: ['Rörlighet & stretch'],
  E006: ['Explosivitet'],
  E007: ['Rörlighet & stretch'],
  E008: ['Balans & kontroll', 'Styrka'],
  E009: ['Balans & kontroll'],
  E012: ['Balans & kontroll', 'Styrka'],
  E016: ['Balans & kontroll', 'Styrka'],
  E017: ['Rörlighet & stretch'],
  E019: ['Rörlighet & stretch'],
  E020: ['Balans & kontroll', 'Styrka'],
  E022: ['Balans & kontroll', 'Styrka'],
  E023: ['Balans & kontroll', 'Styrka'],
  E026: ['Rörlighet & stretch', 'Styrka'],
  E042: ['Rörlighet & stretch'],
  E043: ['Kondition'],
  E044: ['Kondition'],
  E045: ['Kondition'],
  E046: ['Kondition']
};
function exerciseTypes(exercise) {
  const definitions = {
    cardio: 'Kondition',
    mobility: 'Rörlighet & stretch',
    balance: 'Balans & kontroll',
    power: 'Explosivitet',
    conditioning: 'Kondition'
  };
  return (
    exercise.types ??
    libraryExerciseTypes[exercise.id] ?? [definitions[exercise.category] || 'Styrka']
  );
}
// A group of tick-able filter chips; several can be chosen.
// Where an exercise can be done, for the library's Plats filter. Gym = needs gym
// equipment; Hemma = everything else; Utomhus as for passes (canDoOutdoors).
const gymOnlyEquipment = [
  'Kabelmaskin', 'Gymmaskin', 'Motionscykel', 'Roddmaskin', 'Skivstång', 'Rack', 'Fotledsrem',
  'Chinsstång', 'Assisterad chinsmaskin', 'Släde', 'Plyolåda', 'Dipsställning', 'Rep',
  'Ryggresningsbänk', 'Bänk', 'Trapbar', 'Viktskiva', 'TRX'
];
function libraryPlaces(exercise) {
  const gym = (exercise.equipment_required || []).some(item => gymOnlyEquipment.includes(item));
  return [gym ? 'gym' : 'hemma', ...(canDoOutdoors(exercise) ? ['utomhus'] : [])];
}
function libraryChips(label, filter, values) {
  const items = values
    .map(value => (Array.isArray(value) ? value : [value, value]))
    .sort((a, b) => (filter === 'tested' ? 0 : a[1].localeCompare(b[1], 'sv')));
  return `<fieldset class="library-chips" data-filter="${filter}"><legend>${esc(label)}</legend>${items
    .map(
      ([value, text]) =>
        `<label class="chip"><input type="checkbox" value="${esc(value)}" onchange="filterLibrary()"><span>${esc(text)}</span></label>`
    )
    .join('')}</fieldset>`;
}
function libraryFilterOptions(values) {
  return [...new Set(values)]
    .sort((a, b) => a.localeCompare(b, 'sv'))
    .map(value => '<option>' + esc(value) + '</option>')
    .join('');
}
// "Gjort tidigare": done on an earlier day. Today's ticks show as "Gjort idag".
function completedExerciseIds() {
  const today = activityDay(Date.now());
  const before = (at, fallback) => (at ? activityDay(at) : fallback) < today;
  const saved = db.versions.flatMap(version =>
    version.logs.flatMap(log => [
      ...(log.session || [])
        .filter(exercise => exercise.done && !exercise.skip && before(exercise.at, log.date))
        .map(exercise => exercise.id),
      ...(log.extras || []).filter(extra => before(extra.at, log.date)).map(extra => extra.id)
    ])
  );
  return new Set([
    ...saved,
    ...(db.exerciseActivity || []).filter(entry => before(entry.at, '')).map(entry => entry.id)
  ]);
}
function exercisesDoneInPassToday() {
  const today = activityDay(Date.now());
  const ids = new Set(
    (db.exerciseActivity || [])
      .filter(entry => entry.versionId !== undefined && activityDay(entry.at) === today)
      .map(entry => entry.id)
  );
  for (const version of db.versions) {
    for (const log of version.logs) {
      for (const entry of log.session || []) {
        if (entry.done && !entry.skip && (entry.at ? activityDay(entry.at) : log.date) === today)
          ids.add(entry.id);
      }
    }
  }
  return ids;
}
function markLibraryTested(id, checkbox) {
  const wasRecorded = completedExerciseIds().has(id);
  db.libraryTested ??= {};
  const previous = db.libraryTested[id];
  if (checkbox.checked === wasRecorded) delete db.libraryTested[id];
  else db.libraryTested[id] = checkbox.checked;
  if (!persist()) {
    if (previous === undefined) delete db.libraryTested[id];
    else db.libraryTested[id] = previous;
    checkbox.checked = previous ?? wasRecorded;
    alert('Markeringen kunde inte sparas.');
  }
}
// Remember where the passbank was scrolled (and which panels were open) so
// "← Min passbank" returns to the same place.
let libraryReturn = null;
// With an exercise id (a link in the history) the library opens at that exercise.
function openLibraryFromHome(focusId) {
  libraryReturn = {
    y: window.scrollY,
    open: [...app.querySelectorAll('details')].map(d => d.open)
  };
  library();
  const entry = focusId && app.querySelector(`.library-entry[data-id="${focusId}"]`);
  // Centred on the screen; again once the pictures above have loaded and moved it.
  if (entry) {
    entry.closest('details.library-box')?.setAttribute('open', '');
    entry.scrollIntoView({ block: 'center' });
    setTimeout(() => entry.isConnected && entry.scrollIntoView({ block: 'center' }), 300);
  }
  else if (focusId) {
    const search = document.getElementById('library-search');
    const exercise = typeof get === 'function' ? get(focusId) : null;
    if (search && exercise) {
      search.value = exercise.name;
      filterLibrary();
    }
    window.scrollTo(0, 0);
  } else window.scrollTo(0, 0);
}
function leaveLibrary() {
  const back = libraryReturn;
  libraryReturn = null;
  home();
  if (!back) return window.scrollTo(0, 0);
  const panels = [...app.querySelectorAll('details')];
  if (panels.length === back.open.length) panels.forEach((d, i) => (d.open = back.open[i]));
  requestAnimationFrame(() => window.scrollTo(0, back.y));
}
let libraryBoxState = null;
function library(showArchived = false) {
  active = null;
  libraryBoxState = null;
  const exercises = bank
    .filter(
      e =>
        !sharedArchived.includes(e.id) &&
        !exercisesAwaitingImages.has(e.id) &&
        !retiredExercises.has(e.id) &&
        showArchived === (db.archived || []).includes(e.id)
    )
    .sort((a, b) => exerciseTitle(a).title.localeCompare(exerciseTitle(b).title, 'sv'));
  const completed = completedExerciseIds();
  const doneInPassToday = exercisesDoneInPassToday();
  // The profile's own exercises first, then the rest of the shared bank under
  // its own heading (Elin 2026-12-15).
  const ownIds = new Set([
    ...passes.flatMap(pass => [...(pass.ids || []), ...(latest(pass)?.ids || [])]),
    ...bank.filter(exercise => exercise.own).map(exercise => exercise.id),
    // New exercises meant for this profile count as its own even before they
    // have a picture or a place in a pass (Elin 2026-12-24).
    ...(plannedProfileExercises[profile] || [])
  ]);
  const entry = e => {
    const equipment = exerciseEquipment(e);
    const tested = db.libraryTested?.[e.id] ?? completed.has(e.id);
    return `<article class="library-entry" data-id="${e.id}" data-place="${libraryPlaces(e).join('|')}" data-name="${esc((e.name + ' ' + exerciseTitle(e).title).toLocaleLowerCase('sv-SE'))}" data-equipment="${esc(equipment.join('|'))}" data-muscles="${esc(exerciseMuscles(e).join('|'))}" data-types="${esc(exerciseTypes(e).join('|'))}" data-gear="${needsBand(e.id) ? 'need' : bandOptionalExercises.has(e.id) ? 'optional' : 'none'}">
        <div class="row"><div><h2>${esc(exerciseTitle(e).title)}${bandOptionalExercises.has(e.id) ? '<span class="noband-tag library-gear-tag">Anpassning utan redskap</span>' : ''}</h2>${exerciseTitle(e).sub ? `<span class="exercise-sub">${esc(exerciseTitle(e).sub)}</span>` : ''}</div>
          <div class="library-row-actions">
            ${e.own && !showArchived ? `<button class="archive-link" onclick="openOwnExerciseForm('${e.id}')">Ändra</button>` : ''}<button class="archive-link" onclick="archiveExercise('${e.id}',${showArchived})">${showArchived ? 'Återställ' : 'Dölj övning'}</button>
          </div>
        </div>${exerciseVisual(e, '', `<div class="dose-row library-check-row"><span class="library-checks">${showArchived ? '' : `<label class="library-today"><input type="checkbox" aria-label="Gjort idag: ${esc(e.name)}" ${doneInPassToday.has(e.id) || todayExerciseActivity(e.id) ? 'checked' : ''} onchange="${doneInPassToday.has(e.id) ? 'uncheckPassActivity' : 'checkLibraryActivity'}('${e.id}',this)"> Gjort idag</label>`}<label class="library-tested"><input type="checkbox" aria-label="Gjort tidigare: ${esc(e.name)}" ${tested ? 'checked' : ''} onchange="markLibraryTested('${e.id}',this)"> Gjort tidigare</label></span>${showArchived || typeof exerciseThumbs !== 'function' ? '' : exerciseThumbs(e.id, 'library')}</div>`)}${e.equipment_required?.length ? textDetail('Redskap', `<small>${esc(equipment.join(' · '))}</small>`) : ''}
        </article>`;
  };
  // Exercises still showing another profile's picture go last in each section,
  // in the order of the profile list (Elin 2026-12-15).
  const myArt = ownArtRank();
  const artRank = e => {
    const rank = artProfileRank(exerciseIllustrationPath(e));
    return rank === myArt ? -1 : rank;
  };
  const byArt = list =>
    list
      .map((e, index) => ({ e, index, rank: artRank(e) }))
      .sort((a, b) => a.rank - b.rank || a.index - b.index)
      .map(item => item.e);
  const own = byArt(exercises.filter(e => ownIds.has(e.id)));
  const others = byArt(exercises.filter(e => !ownIds.has(e.id)));
  const sections = showArchived
    ? exercises.map(entry).join('')
    : `<details class="library-section library-box library-own" open><summary class="library-section-heading">Övningar från mina pass <span class="library-box-count">(${own.length})</span></summary>${own.map(entry).join('')}</details>` +
      (others.length
        ? `<details class="library-section library-box library-others"><summary class="library-section-heading">Övningar från andra träningsprofiler <span class="library-box-count">(${others.length})</span></summary><p class="library-section-note">Övningar som inte ingår i mina pass. De flesta finns i andra profilers pass.</p>${others.map(entry).join('')}</details>`
        : '');
  app.innerHTML = `<nav class="library-nav" aria-label="Tillbaka till min passbank"><button onclick="libraryReturn=null;home();window.scrollTo(0,0)">← Min passbank</button></nav>
    <h1>Övningsbibliotek</h1>
    <input id="library-search" type="search" aria-label="Sök övning" placeholder="Sök övning" oninput="filterLibrary()" style="width:100%;padding:10px">
    ${showArchived ? '' : `<div class="band-choice library-band-choice"><button type="button" role="switch" aria-checked="${noBandSaved}" onclick="toggleLibraryNoGear(this)"><span>Utan redskap</span><span class="band-switch" aria-hidden="true"><span></span></span></button></div>`}
    <div class="library-filters">
      <details class="library-filter-menu"><summary><span id="library-filter-count">Filter</span><button type="button" class="filter-clear" id="library-filter-clear" aria-label="Rensa alla filter" onclick="clearLibraryFilters(event)" hidden>×</button></summary>
        ${libraryChips('Muskelgrupp', 'muscles', [...new Set(exercises.flatMap(exerciseMuscles))])}
        ${libraryChips('Redskap', 'equipment', [...new Set(exercises.flatMap(exerciseEquipment))].filter(item => item !== 'Utan redskap'))}
        ${libraryChips('Typ', 'types', [...new Set(exercises.flatMap(exerciseTypes))])}
        ${libraryChips('Plats', 'place', [['hemma', 'Hemma'], ['gym', 'Gym'], ['utomhus', 'Utomhus']])}
        ${libraryChips('Gjort', 'tested', [['yes', 'Har gjort'], ['no', 'Ej gjort']])}
      </details>
    </div>
    <div class="library-filter-summary">
      <small id="library-matches" role="status"></small>
      ${expandAllButton()}
    </div>
    <div id="choices">${sections}</div>
    <button class="library-link" onclick="library(${!showArchived})">${showArchived ? 'Visa bibliotek' : 'Borttagna övningar (' + (db.archived || []).length + ')'}</button>`;
  filterLibrary();
}
// "Utan redskap" in the library, for every profile (Elin 2026-12-25). Shares the
// saved choice with the passbank switch.
function toggleLibraryNoGear(button) {
  noBandSaved = !noBandSaved;
  try {
    localStorage.setItem(noBandKey, noBandSaved ? '1' : '0');
  } catch (e) {}
  button.setAttribute('aria-checked', noBandSaved);
  filterLibrary();
}
function resetLibraryFilters() {
  document.getElementById('library-search').value = '';
  for (const box of document.querySelectorAll('.library-chips input')) box.checked = false;
  filterLibrary();
}
function clearLibraryFilters(event) {
  event.preventDefault();
  event.stopPropagation();
  document.querySelectorAll('.library-chips input:checked').forEach(box => (box.checked = false));
  filterLibrary();
}
function filterLibrary() {
  const query = document.getElementById('library-search').value.trim().toLocaleLowerCase('sv-SE');
  // Within a group any ticked choice matches; all groups with choices must match.
  const chosen = [...document.querySelectorAll('.library-chips')]
    .map(group => ({
      filter: group.dataset.filter,
      values: [...group.querySelectorAll('input:checked')].map(box => box.value)
    }))
    .filter(group => group.values.length);
  const count = chosen.reduce((sum, group) => sum + group.values.length, 0);
  // Same as the passbank: "2 filter valda", a blue frame and a blue × that clears them.
  document.getElementById('library-filter-count').textContent = count
    ? `${count} ${count === 1 ? 'filter valt' : 'filter valda'}`
    : 'Filter';
  document.querySelector('.library-filter-menu')?.classList.toggle('has-filters', count > 0);
  const clear = document.getElementById('library-filter-clear');
  if (clear) clear.hidden = !count;
  const articles = document.querySelectorAll('.library-entry');
  let matches = 0;
  for (const entry of articles) {
    const show =
      !(noBandSaved && entry.dataset.gear === 'need') &&
      entry.dataset.name.includes(query) &&
      chosen.every(({ filter, values }) =>
        filter === 'tested'
            ? values.includes(entry.querySelector('.library-tested input').checked ? 'yes' : 'no')
            : entry.dataset[filter].split('|').some(value => values.includes(value))
      );
    entry.hidden = !show;
    if (show) matches++;
  }
  document.getElementById('choices')?.classList.toggle('library-nogear', noBandSaved);
  for (const section of document.querySelectorAll('.library-section'))
    section.hidden = !section.querySelector('.library-entry:not([hidden])');
  // Both boxes fold; "Från andra profiler" is closed by default. A search or
  // filter with hits in a box opens it; clearing the search and filters puts
  // the boxes back as they were before (Elin 2026-12-15).
  const boxes = [...document.querySelectorAll('.library-box')];
  const filtering = Boolean(query || count);
  if (filtering && !libraryBoxState) libraryBoxState = boxes.map(box => box.open);
  if (!filtering && libraryBoxState) {
    boxes.forEach((box, index) => (box.open = libraryBoxState[index]));
    libraryBoxState = null;
  }
  for (const box of boxes) {
    const shown = box.querySelectorAll('.library-entry:not([hidden])').length;
    box.querySelector('.library-box-count').textContent = `(${shown})`;
    if (filtering && shown) box.open = true;
  }
  // No total count (Elin 2026-12-15); only a message when nothing matches.
  document.getElementById('library-matches').textContent = matches
    ? ''
    : articles.length
      ? 'Inga övningar matchar filtren.'
      : 'Inga övningar.';
}
function removeEverywhere(id) {
  if (ending || !get(id)) return;
  const affected = passes.map(latest).filter(version => version?.ids.includes(id));
  if (
    !confirm(
      'Dölj ' + exerciseTitle(get(id)).title + ' i biblioteket och ta bort övningen från den här profilens pass?'
    )
  )
    return;
  const previousArchive = db.archived;
  const previousIds = affected.map(version => version.ids);
  db.archived = [...new Set([...(previousArchive || []), id])];
  affected.forEach(version => {
    version.ids = version.ids.filter(exerciseId => exerciseId !== id);
  });
  if (!persist()) {
    db.archived = previousArchive;
    affected.forEach((version, index) => {
      version.ids = previousIds[index];
    });
    alert('Ändringen kunde inte sparas.');
    return;
  }
  // From a pass: stay in the (now shorter) pass.
  if (active && session.some(entry => entry.id === id)) {
    if (active.ids.includes(id)) active.ids = active.ids.filter(exerciseId => exerciseId !== id);
    session = session.filter(entry => entry.id !== id);
    if (session.length) {
      persist();
      render();
      return;
    }
  }
  home();
}
function archiveExercise(id, restore) {
  if (!restore) {
    removeEverywhere(id);
    return;
  }
  if (!get(id)) return;
  if (
    !restore &&
    !confirm(
      'Ta bort ' +
        exerciseTitle(get(id)).title +
        ' från biblioteket? Övningen försvinner från nya övningsval. Befintliga pass och historik behålls.'
    )
  )
    return;
  db.archived = restore
    ? (db.archived || []).filter(x => x !== id)
    : [...new Set([...(db.archived || []), id])];
  persist();
  library(restore);
}
// "Dölj övning" in a pass with a replacement: hide the old exercise everywhere
// in this profile and put the new one in its place in this pass.
function hideAndReplace(i, id) {
  const oldId = session[i]?.id;
  const old = get(oldId);
  const next = get(id);
  if (ending || !old || !next || active.ids.includes(id)) return;
  if (!confirm('Dölj ' + old.name + ' och ersätt den med ' + next.name + ' i det här passet?')) return;
  const affected = passes.map(latest).filter(version => version?.ids.includes(oldId));
  const previousArchive = db.archived;
  const previousIds = affected.map(version => version.ids);
  const previousActive = active.ids;
  db.archived = [...new Set([...(previousArchive || []), oldId])];
  affected.forEach(version => {
    if (version !== active) version.ids = version.ids.filter(exerciseId => exerciseId !== oldId);
  });
  active.ids = active.ids.map(exerciseId => (exerciseId === oldId ? id : exerciseId));
  if (!persist()) {
    db.archived = previousArchive;
    affected.forEach((version, index) => {
      version.ids = previousIds[index];
    });
    active.ids = previousActive;
    alert('Ändringen kunde inte sparas.');
    return;
  }
  session[i] = { id, done: false, skip: false };
  backToPass();
}
function filterExercises(q) {
  document
    .querySelectorAll('#choices article')
    .forEach(el => (el.hidden = !el.dataset.name.includes(q.toLowerCase())));
  const others = document.querySelector('#choices .swap-others');
  if (others && q.trim()) others.open = true;
  document.querySelectorAll('#choices .swap-heading').forEach(heading => {
    let next = heading.nextElementSibling;
    let visible = false;
    while (next && next.tagName === 'ARTICLE') {
      if (!next.hidden) visible = true;
      next = next.nextElementSibling;
    }
    heading.hidden = !visible;
  });
}
function chooseExercise(i, add, id, hide = false) {
  if (hide) return hideAndReplace(i, id);
  if (!add) return swapForToday(i, id);
  let ids = [...active.ids];
  if (
    ids.includes(id) ||
    !get(id) ||
    (db.archived || []).includes(id) ||
    sharedArchived.includes(id)
  )
    return;
  const position = ids.indexOf(session[i].id);
  ids.splice(add ? position + 1 : position, add ? 0 : 1, id);
  savePassExercises(ids);
}
function save() {
  const pass = passes.find(pass => pass.id === active.pass);
  const at = new Date().toISOString();
  const previousActivity = db.exerciseActivity;
  const previousTested = db.libraryTested;
  const checked = new Map(
    session.filter(entry => entry.done && !entry.skip).map(entry => [entry.id, entry.at])
  );
  // Warm-up and cool-down exercises ticked today become part of this pass, so
  // they do not show up as single exercises in the history.
  const routineVersions = new Map(
    ['warmup', 'cooldown']
      .map(kind => {
        const routine = passRoutine(pass, kind);
        const version = routine && latest(routine);
        return version ? [version.id, { kind, pass: routine.id }] : null;
      })
      .filter(Boolean)
  );
  const isRoutineTick = entry =>
    routineVersions.has(entry.versionId) && activityDay(entry.at) === activityDay(at);
  const extras = (previousActivity || []).filter(isRoutineTick).map(entry => ({
    id: entry.id,
    at: entry.at,
    ...routineVersions.get(entry.versionId)
  }));
  active.logs.push({
    date: activityDay(at),
    at,
    rating,
    note: document.getElementById('note').value,
    ...(trainedWithFriend === true ? { withFriend: true } : {}),
    session: session.map(entry => {
      if (entry.done && !entry.skip)
        return { ...entry, plannedSets: plannedExposure(pass, active, get(entry.id)) };
      const { weightKg, weightAt, ...state } = entry;
      return state;
    }),
    ...(extras.length ? { extras } : {})
  });
  if (previousActivity)
    db.exerciseActivity = previousActivity.filter(
      entry =>
        !isRoutineTick(entry) &&
        (entry.versionId !== active.id ||
          !checked.has(entry.id) ||
          checked.get(entry.id) !== entry.at)
    );
  if (previousTested) {
    db.libraryTested = { ...previousTested };
    for (const id of checked.keys())
      if (db.libraryTested[id] === false) delete db.libraryTested[id];
  }
  if (!persist()) {
    active.logs.pop();
    db.exerciseActivity = previousActivity;
    db.libraryTested = previousTested;
    alert('Passet kunde inte sparas.');
    return;
  }
  if (typeof sendThumbs === 'function') sendThumbs();
  if (typeof reportPass === 'function') reportPass(pass, active.logs[active.logs.length - 1]);
  showPassSummary(pass);
}
