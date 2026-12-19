// Own passes (roadmap step 8, round 1, Elin 2026-12-19): up to two passes per
// profile, put together from the exercise library. Stored in db.ownPasses as
// { id: 'O…', name, place, ids, minutes, deleted? }; the pass's exercises live in
// its version in db.versions like every other pass, so ticking, weights,
// thumbs, the summary, history, statistics, suggestions and Mina muskler work
// as usual. The pass objects are added to `passes` in state.js (ownPassObject).
const ownPassLimit = 2;
const ownPassPlaces = ['Gym', 'Hemma', 'Utomhus'];
let ownDraft = null;
let ownPickerQuery = '';
let ownPickerMuscle = '';

function ownPassesShown() {
  return (db.ownPasses || []).filter(own => !own.deleted);
}

// Estimated minutes from the default doses: sets × (movement + rest).
function ownPassMinutes(ids) {
  const pass = { id: 'own-estimate' };
  let seconds = 0;
  for (const id of ids) {
    const exercise = get(id);
    if (!exercise) continue;
    const dose = plannedDose(exercise, pass, {});
    const setMatch = dose.match(/^(\d+)(?:[–-](\d+))?\s*(?:set|omgång|sträckor|varv)/);
    const sets = setMatch ? (Number(setMatch[1]) + Number(setMatch[2] || setMatch[1])) / 2 : 1;
    const work = dose.split('×')[1]?.split('·')[0]?.trim() || '';
    const restMatch = dose.match(/vila (\d+)(?:[–-](\d+))?\s*(sek|min)/);
    const rest = restMatch
      ? ((Number(restMatch[1]) + Number(restMatch[2] || restMatch[1])) / 2) *
        (restMatch[3] === 'min' ? 60 : 1)
      : 30;
    seconds += sets * (movementSeconds(work || '10', exercise.category) + rest);
  }
  return Math.max(5, Math.round(seconds / 60 / 5) * 5);
}

function ownPassSection() {
  const own = ownPassesShown();
  const cards = own
    .map(item => passes.find(pass => pass.id === item.id))
    .filter(Boolean)
    .map(pass => passbankCard(pass))
    .join('');
  const add =
    own.length < ownPassLimit
      ? `<button class="own-pass-add" onclick="openOwnPassEditor()"><span aria-hidden="true">+</span>Skapa ett eget pass</button>`
      : '';
  return `<section class="passbank-list own-passes${foldedSection('own') ? ' folded' : ''}" aria-labelledby="own-passes-title">
      <h2 class="passbank-list-heading fold-heading" id="own-passes-title">${foldButton('own', 'Mina egna pass')}</h2>
      ${cards}${add}
      ${own.length ? '' : '<p class="muted own-pass-note">Upp till två egna pass med övningar från biblioteket. De följer med i förslagen och i Mina muskler.</p>'}
    </section>`;
}

function openOwnPassEditor(id) {
  const own = id && (db.ownPasses || []).find(item => item.id === id);
  const version = own && latest({ id: own.id });
  ownDraft = own
    ? { id: own.id, name: own.name, place: own.place, ids: [...(version?.ids || own.ids)] }
    : { id: null, name: '', place: 'Gym', ids: [] };
  active = null;
  renderOwnPassEditor();
  window.scrollTo(0, 0);
}

function renderOwnPassEditor() {
  const rows = ownDraft.ids
    .map((id, index) => {
      const exercise = get(id);
      if (!exercise) return '';
      const source = exerciseIllustrationPath(exercise);
      return `<li class="own-exercise">
        <span class="own-exercise-picture">${source ? artworkMarkup(source, '') : ''}</span>
        <span class="own-exercise-name">${esc(exerciseTitle(exercise).title)}<small>${esc(friendlyRest(plannedDose(exercise, { id: 'own' }, {})))}</small></span>
        <span class="own-exercise-actions">
          <button type="button" aria-label="Flytta upp" onclick="moveOwnExercise(${index},-1)" ${index ? '' : 'disabled'}>↑</button>
          <button type="button" aria-label="Flytta ner" onclick="moveOwnExercise(${index},1)" ${index === ownDraft.ids.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" aria-label="Ta bort ${esc(exerciseTitle(exercise).title)}" onclick="removeOwnExercise(${index})">×</button>
        </span>
      </li>`;
    })
    .join('');
  app.innerHTML = `<section class="own-editor">
    <button onclick="closeOwnPassEditor()">← Avbryt</button>
    <h1>${ownDraft.id ? 'Ändra eget pass' : 'Nytt eget pass'}</h1>
    <label class="own-label" for="own-name">Namn på passet</label>
    <input id="own-name" type="text" maxlength="40" value="${esc(ownDraft.name)}" placeholder="Till exempel Mitt gympass" oninput="ownDraft.name=this.value">
    <span class="own-label">Plats</span>
    <div class="own-chips" role="group" aria-label="Plats">${ownPassPlaces
      .map(
        place =>
          `<button type="button" aria-pressed="${ownDraft.place === place}" onclick="ownDraft.place='${place}';renderOwnPassEditor()">${place}</button>`
      )
      .join('')}</div>
    <span class="own-label">Övningar (${ownDraft.ids.length})</span>
    ${rows ? `<ul class="own-exercises">${rows}</ul>` : '<p class="muted">Inga övningar än.</p>'}
    <button type="button" class="own-add-exercise" onclick="openOwnPicker()">+ Lägg till övningar från biblioteket</button>
    <p class="muted own-hint">Upplägget (set, repetitioner och vila) följer övningens typ, som i de andra passen.</p>
    <button class="primary own-save" onclick="saveOwnPass()">Spara passet</button>
    ${ownDraft.id ? '<button class="own-delete" onclick="deleteOwnPass()">Ta bort passet</button>' : ''}
  </section>`;
}

function moveOwnExercise(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= ownDraft.ids.length) return;
  [ownDraft.ids[index], ownDraft.ids[target]] = [ownDraft.ids[target], ownDraft.ids[index]];
  renderOwnPassEditor();
}
function removeOwnExercise(index) {
  ownDraft.ids.splice(index, 1);
  renderOwnPassEditor();
}
function closeOwnPassEditor() {
  const id = ownDraft?.id;
  ownDraft = null;
  const version = id && latest({ id });
  if (version) openPass(version.id);
  else home();
}

function openOwnPicker() {
  ownPickerQuery = '';
  ownPickerMuscle = '';
  renderOwnPicker();
  window.scrollTo(0, 0);
}
function ownPickerExercises() {
  return bank
    .filter(
      exercise =>
        !sharedArchived.includes(exercise.id) &&
        !exercisesAwaitingImages.has(exercise.id) &&
        !(db.archived || []).includes(exercise.id)
    )
    .sort((a, b) => exerciseTitle(a).title.localeCompare(exerciseTitle(b).title, 'sv'));
}
function renderOwnPicker() {
  const all = ownPickerExercises();
  const muscles = [...new Set(all.flatMap(exerciseMuscles))].sort((a, b) => a.localeCompare(b, 'sv'));
  app.innerHTML = `<section class="own-picker">
    <button onclick="renderOwnPassEditor();window.scrollTo(0,0)">← Tillbaka till passet (${ownDraft.ids.length})</button>
    <h1>Lägg till övningar</h1>
    <input id="own-search" type="search" placeholder="Sök övning" value="${esc(ownPickerQuery)}" oninput="ownPickerQuery=this.value;filterOwnPicker()">
    <div class="own-chips own-muscles" role="group" aria-label="Muskelgrupp">${muscles
      .map(
        muscle =>
          `<button type="button" aria-pressed="${ownPickerMuscle === muscle}" onclick="ownPickerMuscle=ownPickerMuscle==='${muscle}'?'':'${muscle}';renderOwnPicker()">${esc(muscle)}</button>`
      )
      .join('')}</div>
    <ul class="own-exercises own-picker-list">${all
      .map(exercise => {
        const source = exerciseIllustrationPath(exercise);
        const added = ownDraft.ids.includes(exercise.id);
        return `<li class="own-exercise" data-name="${esc((exercise.name + ' ' + exerciseTitle(exercise).title).toLocaleLowerCase('sv-SE'))}" data-muscles="${esc(exerciseMuscles(exercise).join('|'))}">
          <span class="own-exercise-picture">${source ? artworkMarkup(source, '') : ''}</span>
          <span class="own-exercise-name">${esc(exerciseTitle(exercise).title)}<small>${esc(exerciseMuscles(exercise).join(', '))}</small></span>
          <button type="button" class="own-pick${added ? ' added' : ''}" aria-pressed="${added}" onclick="toggleOwnExercise('${exercise.id}',this)">${added ? '✓ Tillagd' : 'Lägg till'}</button>
        </li>`;
      })
      .join('')}</ul>
  </section>`;
  filterOwnPicker();
}
function filterOwnPicker() {
  const query = ownPickerQuery.trim().toLocaleLowerCase('sv-SE');
  for (const row of app.querySelectorAll('.own-picker-list .own-exercise')) {
    const hit =
      (!query || row.dataset.name.includes(query)) &&
      (!ownPickerMuscle || row.dataset.muscles.split('|').includes(ownPickerMuscle));
    row.hidden = !hit;
  }
}
function toggleOwnExercise(id, button) {
  const index = ownDraft.ids.indexOf(id);
  if (index >= 0) ownDraft.ids.splice(index, 1);
  else ownDraft.ids.push(id);
  const added = index < 0;
  button.classList.toggle('added', added);
  button.setAttribute('aria-pressed', String(added));
  button.textContent = added ? '✓ Tillagd' : 'Lägg till';
  const back = app.querySelector('.own-picker > button');
  if (back) back.textContent = `← Tillbaka till passet (${ownDraft.ids.length})`;
}

function saveOwnPass() {
  const name = ownDraft.name.trim();
  if (!name) {
    alert('Ge passet ett namn.');
    document.getElementById('own-name')?.focus();
    return;
  }
  if (!ownDraft.ids.length) {
    alert('Lägg till minst en övning.');
    return;
  }
  const minutes = ownPassMinutes(ownDraft.ids);
  const before = structuredClone({ ownPasses: db.ownPasses || [], versions: db.versions });
  db.ownPasses = db.ownPasses || [];
  let own = ownDraft.id && db.ownPasses.find(item => item.id === ownDraft.id);
  if (!own) {
    if (ownPassesShown().length >= ownPassLimit) {
      alert('Det går att ha två egna pass. Ta bort ett för att skapa ett nytt.');
      return;
    }
    own = { id: 'O' + Date.now().toString(36), created: new Date().toISOString() };
    db.ownPasses.push(own);
    db.versions.push({
      id: Math.max(0, ...db.versions.map(version => version.id)) + 1,
      pass: own.id,
      ids: [],
      logs: []
    });
  }
  Object.assign(own, { name, place: ownDraft.place, ids: [...ownDraft.ids], minutes });
  const version = latest({ id: own.id });
  version.ids = [...ownDraft.ids];
  if (!persist()) {
    db.ownPasses = before.ownPasses;
    db.versions = before.versions;
    alert('Passet kunde inte sparas.');
    return;
  }
  const pass = passes.find(item => item.id === own.id);
  if (pass) Object.assign(pass, ownPassObject(own));
  else passes.push(ownPassObject(own));
  ownDraft = null;
  openPass(version.id);
}

function deleteOwnPass() {
  const own = (db.ownPasses || []).find(item => item.id === ownDraft.id);
  if (!own) return;
  const version = latest({ id: own.id });
  const done = version?.logs.length || 0;
  if (
    !confirm(
      done
        ? 'Ta bort passet? Det försvinner från passbanken, men de gånger jag har gjort det finns kvar i historiken.'
        : 'Ta bort passet?'
    )
  )
    return;
  if (done) own.deleted = true;
  else {
    db.ownPasses = db.ownPasses.filter(item => item !== own);
    db.versions = db.versions.filter(item => item.pass !== own.id);
  }
  persist();
  const index = passes.findIndex(item => item.id === own.id);
  if (index >= 0) {
    if (done) passes[index].hidden = true;
    else passes.splice(index, 1);
  }
  ownDraft = null;
  home();
  document.getElementById('own-passes-title')?.scrollIntoView();
}

// Own passes of every profile, for the history and statistics.
function findOwnPass(passId) {
  for (const data of Object.values(historyByProfile()))
    for (const own of data.ownPasses || []) if (own.id === passId) return own;
  return null;
}
