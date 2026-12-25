// Own passes (roadmap step 8, round 1, Elin 2026-12-19): up to two passes per
// profile, put together from the exercise library. Stored in db.ownPasses as
// { id: 'O…', name, place, ids, minutes, deleted? }; the pass's exercises live in
// its version in db.versions like every other pass, so ticking, weights,
// thumbs, the summary, history, statistics, suggestions and Mina muskler work
// as usual. The pass objects are added to `passes` in state.js (ownPassObject).
const ownPassLimit = 5;
const ownPassPlaces = ['Gym', 'Hemma', 'Utomhus'];
let ownDraft = null;
let ownPickerQuery = '';
let ownPickerMuscle = '';
let ownPickerEquipment = '';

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
  if (isActiveLife) return '';
  const own = ownPassesShown();
  const cards = own
    .map(item => passes.find(pass => pass.id === item.id))
    .filter(pass => pass && !isFavoritePass(pass.id))
    .map(pass => passbankCard(pass))
    .join('');
  const add =
    own.length < ownPassLimit
      ? `<button class="own-pass-add" onclick="openOwnPassEditor()"><span aria-hidden="true">+</span>Skapa ett eget pass</button>`
      : '';
  return `<section class="passbank-list own-passes${foldedSection('own') ? ' folded' : ''}" aria-labelledby="own-passes-title">
      <h2 class="passbank-list-heading fold-heading" id="own-passes-title">${foldButton('own', 'Mina egna pass')}</h2>
      ${cards}${add}
      ${own.length ? '' : '<p class="muted own-pass-note">Upp till fem pass med egna övningar eller val från biblioteket.</p>'}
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
      return `<li class="own-exercise">
        <span class="own-exercise-picture">${ownThumb(exercise)}</span>
        <span class="own-exercise-name">${esc(exerciseTitle(exercise).title)}<small>${esc(friendlyRest(plannedDose(exercise, { id: 'own' }, {})))}</small>${exercise.own ? `<button type="button" class="own-change" onclick="openOwnExerciseForm('${exercise.id}')">Ändra övningen</button>` : ''}</span>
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
    <div class="own-add-row">
      <button type="button" class="own-add-exercise" onclick="openOwnPicker()">+ Från biblioteket</button>
      <button type="button" class="own-add-exercise" onclick="openOwnExerciseForm()">+ Egen övning</button>
    </div>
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
  ownPickerEquipment = '';
  renderOwnPicker();
  window.scrollTo(0, 0);
}
// Only exercises that work at the pass's place (Elin 2026-12-19): Hemma leaves
// out exercises that need gym equipment, Utomhus keeps those that work outdoors,
// Gym keeps everything. Own exercises are always shown.
function ownPlaceFits(exercise) {
  if (exercise.own || !ownDraft || ownDraft.place === 'Gym') return true;
  if (ownDraft.place === 'Utomhus') return canDoOutdoors(exercise);
  return libraryPlaces(exercise).includes('hemma');
}
function ownPickerExercises() {
  return bank
    .filter(
      exercise =>
        !sharedArchived.includes(exercise.id) &&
        !exercisesAwaitingImages.has(exercise.id) &&
        !retiredExercises.has(exercise.id) &&
        !(db.archived || []).includes(exercise.id) &&
        ownPlaceFits(exercise)
    )
    .sort(
      (a, b) =>
        Number(Boolean(b.own)) - Number(Boolean(a.own)) ||
        exerciseTitle(a).title.localeCompare(exerciseTitle(b).title, 'sv')
    );
}
function ownThumb(exercise) {
  if (exercise.own)
    return exercise.photo
      ? `<img src="${exercise.photo}" alt="">`
      : '<span class="own-thumb-empty" aria-hidden="true">Egen</span>';
  const source = exerciseIllustrationPath(exercise);
  return source ? artworkMarkup(source, '') : '';
}
function renderOwnPicker() {
  const all = ownPickerExercises();
  const muscles = [...new Set(all.flatMap(exerciseMuscles))].sort((a, b) => a.localeCompare(b, 'sv'));
  const equipment = [...new Set(all.filter(item => !item.own).flatMap(exerciseEquipment))].sort(
    (a, b) => Number(b === 'Utan redskap') - Number(a === 'Utan redskap') || a.localeCompare(b, 'sv')
  );
  app.innerHTML = `<section class="own-picker">
    <button onclick="renderOwnPassEditor();window.scrollTo(0,0)">← Tillbaka till passet (${ownDraft.ids.length})</button>
    <h1>Lägg till övningar</h1>
    <p class="muted own-place-note">Övningar som passar ${ownDraft.place === 'Gym' ? 'på gym' : ownDraft.place === 'Hemma' ? 'hemma' : 'utomhus'}.</p>
    <input id="own-search" type="search" placeholder="Sök övning" value="${esc(ownPickerQuery)}" oninput="ownPickerQuery=this.value;filterOwnPicker()">
    <span class="own-label">Muskelgrupp</span>
    <div class="own-chips own-muscles" role="group" aria-label="Muskelgrupp">${muscles
      .map(
        muscle =>
          `<button type="button" aria-pressed="${ownPickerMuscle === muscle}" onclick="ownPickerMuscle=ownPickerMuscle==='${muscle}'?'':'${muscle}';renderOwnPicker()">${esc(muscle)}</button>`
      )
      .join('')}</div>
    <span class="own-label">Redskap</span>
    <div class="own-chips own-equipment" role="group" aria-label="Redskap">${equipment
      .map(
        item =>
          `<button type="button" aria-pressed="${ownPickerEquipment === item}" onclick="ownPickerEquipment=ownPickerEquipment==='${item}'?'':'${item}';renderOwnPicker()">${esc(item)}</button>`
      )
      .join('')}</div>
    <ul class="own-exercises own-picker-list">${all
      .map(exercise => {
        const added = ownDraft.ids.includes(exercise.id);
        return `<li class="own-exercise" data-name="${esc((exercise.name + ' ' + exerciseTitle(exercise).title).toLocaleLowerCase('sv-SE'))}" data-muscles="${esc(exerciseMuscles(exercise).join('|'))}" data-equipment="${esc(exercise.own ? '' : exerciseEquipment(exercise).join('|'))}">
          <span class="own-exercise-picture">${ownThumb(exercise)}</span>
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
      (!ownPickerMuscle || row.dataset.muscles.split('|').includes(ownPickerMuscle)) &&
      (!ownPickerEquipment || row.dataset.equipment.split('|').includes(ownPickerEquipment));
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
      alert('Det går att ha fem egna pass. Ta bort ett för att skapa ett nytt.');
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
  Object.assign(own, {
    name,
    place: ownDraft.place,
    ids: [...ownDraft.ids],
    minutes,
    updated: new Date().toISOString()
  });
  const version = latest({ id: own.id });
  version.ids = [...ownDraft.ids];
  if (!persist()) {
    db.ownPasses = before.ownPasses;
    db.versions = before.versions;
    alert('Passet kunde inte sparas.');
    return;
  }
  saveOwnShared();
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
  const done = Object.values(historyByProfile()).some(data =>
    data.versions?.some(item => item.pass === own.id && item.logs?.length)
  );
  if (
    !confirm(
      done
        ? 'Ta bort passet? Det försvinner från passbanken, men de gånger jag har gjort det finns kvar i historiken.'
        : 'Ta bort passet?'
    )
  )
    return;
  // Kept as deleted (shared with the other profiles, so an older copy there
  // cannot bring it back); its history still opens.
  own.deleted = true;
  own.updated = new Date().toISOString();
  persist();
  saveOwnShared();
  const index = passes.findIndex(item => item.id === own.id);
  if (index >= 0) passes[index].hidden = true;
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

// Own exercises (roadmap step 8, round 2, Elin 2026-12-19): for exercises from
// the gym that are not in the app. Stored in db.ownExercises as
// { id: 'X…', name, category: 'strength' | 'mobility' | 'conditioning', primary,
// dose, technique, photo, deleted? }. The photo is a reduced JPEG copy (data
// URL, longest side 480 px) kept in the app's own storage, so it stays when the
// original is deleted from the phone, and it is part of backups. Everything can
// be changed afterwards.
const ownExerciseMuscles = [
  'Rygg',
  'Säte',
  'Bål',
  'Axlar',
  'Bröst',
  'Armar',
  'Framsida lår',
  'Baksida lår',
  'Vader'
];
let ownExerciseDraft = null;

function openOwnExerciseForm(id) {
  const own = id && (db.ownExercises || []).find(item => item.id === id);
  ownExerciseDraft = own
    ? { ...own, primary: [...(own.primary || [])], equipment: [...(own.equipment || [])], musclesTouched: true }
    : {
        id: null,
        name: '',
        category: 'strength',
        primary: [],
        equipment: [],
        dose: '3 set × 10',
        technique: '',
        photo: '',
        musclesTouched: false
      };
  renderOwnExerciseForm();
  window.scrollTo(0, 0);
}

function renderOwnExerciseForm() {
  const draft = ownExerciseDraft;
  app.innerHTML = `<section class="own-editor own-exercise-form">
    <button onclick="closeOwnExerciseForm()">← Tillbaka</button>
    <h1>${draft.id ? 'Ändra egen övning' : 'Egen övning'}</h1>
    <p class="muted">För övningar från gymmet som inte finns i appen.</p>
    <label class="own-label" for="own-ex-name">Namn</label>
    <input id="own-ex-name" type="text" maxlength="40" value="${esc(draft.name)}" placeholder="Till exempel Kabelrotation" oninput="ownExerciseDraft.name=this.value;suggestOwnMuscles()">
    <span class="own-label">Bild (valfritt)</span>
    ${
      draft.photo
        ? `<img class="own-photo-preview" src="${draft.photo}" alt="Bild på övningen">
           <div class="own-add-row">
             <label class="own-add-exercise own-file">Byt bild<input type="file" accept="image/*" onchange="pickOwnPhoto(this)"></label>
             <button type="button" class="own-add-exercise" onclick="ownExerciseDraft.photo='';renderOwnExerciseForm()">Ta bort bild</button>
           </div>`
        : `<label class="own-photo-drop">Ta ett foto eller välj en bild<small>Till exempel maskinen eller en egen skiss</small><input type="file" accept="image/*" onchange="pickOwnPhoto(this)"></label>`
    }
    <span class="own-label">Typ</span>
    <div class="own-chips" role="group" aria-label="Typ">${Object.entries(ownExerciseCategories)
      .map(
        ([value, label]) =>
          `<button type="button" aria-pressed="${draft.category === value}" onclick="ownExerciseDraft.category='${value}';renderOwnExerciseForm()">${label}</button>`
      )
      .join('')}</div>
    <span class="own-label">Muskler som jobbar${draft.musclesTouched ? '' : ' <small class="own-suggest-note">föreslås utifrån namnet</small>'}</span>
    <div class="own-chips" role="group" aria-label="Muskler som jobbar">${ownExerciseMuscles
      .map(
        muscle =>
          `<button type="button" aria-pressed="${draft.primary.includes(muscle)}" onclick="toggleOwnMuscle('${muscle}')">${muscle}</button>`
      )
      .join('')}</div>
    <span class="own-label">Redskap (valfritt)</span>
    <div class="own-chips" role="group" aria-label="Redskap">${ownExerciseEquipment
      .map(
        item =>
          `<button type="button" aria-pressed="${draft.equipment.includes(item)}" onclick="toggleOwnEquipment('${item}')">${item}</button>`
      )
      .join('')}</div>
    <label class="own-label" for="own-ex-dose">Upplägg</label>
    <input id="own-ex-dose" type="text" maxlength="60" value="${esc(draft.dose)}" placeholder="Till exempel 3 set × 10 · vila 60 sek" oninput="ownExerciseDraft.dose=this.value">
    <label class="own-label" for="own-ex-tech">Tänk på (valfritt)</label>
    <textarea id="own-ex-tech" rows="2" maxlength="200" oninput="ownExerciseDraft.technique=this.value">${esc(draft.technique)}</textarea>
    <button class="primary own-save" onclick="saveOwnExercise()">${draft.id ? 'Spara övningen' : 'Lägg till i passet'}</button>
    ${draft.id ? '<button class="own-delete" onclick="deleteOwnExercise()">Ta bort övningen</button>' : ''}
  </section>`;
}

function toggleOwnEquipment(item) {
  const list = ownExerciseDraft.equipment;
  const index = list.indexOf(item);
  if (index >= 0) list.splice(index, 1);
  else list.push(item);
  const y = window.scrollY;
  renderOwnExerciseForm();
  window.scrollTo(0, y);
}
function toggleOwnMuscle(muscle) {
  ownExerciseDraft.musclesTouched = true;
  const list = ownExerciseDraft.primary;
  const index = list.indexOf(muscle);
  if (index >= 0) list.splice(index, 1);
  else list.push(muscle);
  renderOwnExerciseForm();
}

// Reduce the photo to at most 480 px on the longest side, as JPEG.
function pickOwnPhoto(input) {
  const file = input.files?.[0];
  if (!file) return;
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    const scale = Math.min(1, 480 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    ownExerciseDraft.photo = canvas.toDataURL('image/jpeg', 0.75);
    renderOwnExerciseForm();
  };
  image.onerror = () => {
    URL.revokeObjectURL(url);
    alert('Bilden kunde inte läsas. Prova en annan bild.');
  };
  image.src = url;
}

function closeOwnExerciseForm() {
  ownExerciseDraft = null;
  if (ownDraft) {
    renderOwnPassEditor();
    window.scrollTo(0, 0);
  } else home();
}

function saveOwnExercise() {
  const draft = ownExerciseDraft;
  const name = draft.name.trim();
  if (!name) {
    alert('Ge övningen ett namn.');
    document.getElementById('own-ex-name')?.focus();
    return;
  }
  if (!draft.primary.length) {
    alert('Välj minst en muskel som jobbar.');
    return;
  }
  const before = structuredClone(db.ownExercises || []);
  db.ownExercises = db.ownExercises || [];
  let own = draft.id && db.ownExercises.find(item => item.id === draft.id);
  const isNew = !own;
  if (!own) {
    own = { id: 'X' + Date.now().toString(36), created: new Date().toISOString() };
    db.ownExercises.push(own);
  }
  Object.assign(own, {
    name,
    category: draft.category,
    primary: [...draft.primary],
    equipment: [...draft.equipment],
    dose: draft.dose.trim() || '3 set × 10',
    technique: draft.technique.trim(),
    photo: draft.photo || '',
    updated: new Date().toISOString()
  });
  if (!own.photo) delete own.photo;
  if (!own.equipment.length) delete own.equipment;
  if (!persist()) {
    db.ownExercises = before;
    alert(
      draft.photo
        ? 'Övningen kunde inte sparas. Utrymmet i appen kan vara fullt; prova utan bild eller med en annan bild.'
        : 'Övningen kunde inte sparas.'
    );
    return;
  }
  saveOwnShared();
  registerOwnExercise(own);
  ownExerciseDraft = null;
  if (ownDraft && isNew) ownDraft.ids.push(own.id);
  // Passes using the exercise get a new time estimate.
  for (const item of db.ownPasses || []) {
    if (!item.ids.includes(own.id)) continue;
    item.minutes = ownPassMinutes(latest({ id: item.id })?.ids || item.ids);
    item.updated = new Date().toISOString();
    const pass = passes.find(entry => entry.id === item.id);
    if (pass) Object.assign(pass, ownPassObject(item));
  }
  persist();
  saveOwnShared();
  closeOwnExerciseForm();
}

function deleteOwnExercise() {
  const own = (db.ownExercises || []).find(item => item.id === ownExerciseDraft.id);
  if (!own) return;
  if (!confirm('Ta bort övningen? Den tas också bort ur mina egna pass.')) return;
  own.deleted = true;
  own.updated = new Date().toISOString();
  for (const version of db.versions) {
    if (version.ids.includes(own.id) && String(version.pass).startsWith('O'))
      version.ids = version.ids.filter(id => id !== own.id);
  }
  for (const item of db.ownPasses || []) {
    if (!item.ids.includes(own.id)) continue;
    item.ids = item.ids.filter(id => id !== own.id);
    item.minutes = ownPassMinutes(item.ids.length ? item.ids : []);
    item.updated = new Date().toISOString();
    const pass = passes.find(entry => entry.id === item.id);
    if (pass) Object.assign(pass, ownPassObject(item));
  }
  persist();
  saveOwnShared();
  registerOwnExercise(own);
  if (ownDraft) ownDraft.ids = ownDraft.ids.filter(id => id !== own.id);
  ownExerciseDraft = null;
  closeOwnExerciseForm();
}

// Muscle groups suggested from the name (Elin 2026-12-19), no AI: first an
// exercise in the bank whose name is in the typed name (or the other way
// round), then common words. Only until the person picks muscles by hand.
const ownMuscleWords = [
  [/axelpress|militärpress|sidolyft|axellyft|face ?pull|axel/, ['Axlar']],
  [/rodd|drag|pulldown|pull-?up|chins|latsdrag|ryggresning|rygg/, ['Rygg']],
  [/bänkpress|bröstpress|flyes|fly\b|armhävning|bröst|push-?up/, ['Bröst', 'Armar']],
  [/knäböj|squat|utfall|lunge|benpress|uppsteg|step-?up|bensträck|leg ?press|leg ?ext/, ['Framsida lår', 'Säte']],
  [/marklyft|deadlift|höftlyft|hip ?thrust|kickback|abduktion|abduction|glute|säte|bäcken|bridge/, ['Säte', 'Baksida lår']],
  [/lårcurl|leg ?curl|bencurl|baksida/, ['Baksida lår']],
  [/curl|biceps|triceps|dips|pushdown|arm/, ['Armar']],
  [/planka|plank|crunch|situp|sit-?up|rotation|mage|bål|core|pallof|benlyft/, ['Bål']],
  [/tåhävning|vad|calf/, ['Vader']]
];
function suggestedOwnMuscles(name) {
  const text = name.toLocaleLowerCase('sv-SE').trim();
  if (text.length < 3) return [];
  const toGroups = labels =>
    labels.flatMap(label => {
      const group = label.replace(/ \(.*\)$/, '');
      if (group === 'Övre rygg') return ['Rygg'];
      if (group === 'Ben') return ['Framsida lår', 'Säte'];
      return ownExerciseMuscles.includes(group) ? [group] : [];
    });
  const match = bank.find(exercise => {
    if (exercise.own) return false;
    const names = [exercise.name, exerciseTitle(exercise).title].map(item =>
      item.toLocaleLowerCase('sv-SE')
    );
    return names.some(item => item.length > 3 && (text.includes(item) || item.includes(text)));
  });
  if (match) return [...new Set(toGroups(match.primary))];
  return [...new Set(ownMuscleWords.filter(([pattern]) => pattern.test(text)).flatMap(([, groups]) => groups))];
}
function suggestOwnMuscles() {
  const draft = ownExerciseDraft;
  if (!draft || draft.musclesTouched) return;
  draft.primary = suggestedOwnMuscles(draft.name);
  for (const button of app.querySelectorAll('.own-chips[aria-label="Muskler som jobbar"] button'))
    button.setAttribute('aria-pressed', String(draft.primary.includes(button.textContent)));
  if (/stretch|töj|rörlighet|mobility/.test(draft.name.toLocaleLowerCase('sv-SE')) && draft.category === 'strength') {
    draft.category = 'mobility';
    for (const button of app.querySelectorAll('.own-chips[aria-label="Typ"] button'))
      button.setAttribute('aria-pressed', String(button.textContent === 'Rörlighet'));
  }
}
