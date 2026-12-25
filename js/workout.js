function activityDay(value) {
  return new Date(value).toLocaleDateString('sv-SE');
}

function todayExerciseActivity(id, versionId) {
  const today = activityDay(Date.now());
  return (db.exerciseActivity || []).find(
    item => item.id === id && item.versionId === versionId && activityDay(item.at) === today
  );
}

function recordExerciseActivity(id, done, versionId, previousAt, data = {}) {
  const previous = db.exerciseActivity;
  const entries = previous || [];
  const previousEntry = entries.find(
    item => item.id === id && item.versionId === versionId && item.at === previousAt
  );
  const existing = previousEntry || (done ? todayExerciseActivity(id, versionId) : null);
  if (!done && !existing) return null;
  if (done && existing && Object.keys(data).every(key => existing[key] === data[key]))
    return existing.at;
  const at = existing?.at || new Date().toISOString();
  const remaining = entries.filter(item => item !== existing);
  db.exerciseActivity = done
    ? [...remaining, { ...existing, id, at, versionId, ...data }]
    : remaining;
  if (!persist()) {
    db.exerciseActivity = previous;
    alert('Övningen kunde inte sparas.');
    return undefined;
  }
  return done ? at : null;
}

function updateSessionExercise(index, done) {
  const entry = session[index];
  const pass = passes.find(item => item.id === active.pass);
  const exercise = get(entry.id);
  const data = { plannedSets: plannedExposure(pass, active, exercise) };
  if (entry.weightKg !== undefined) {
    data.weightKg = entry.weightKg;
    data.weightAt = entry.weightAt;
  }
  const at = recordExerciseActivity(entry.id, done, active.id, entry.at, data);
  if (at === undefined) return false;
  entry.done = done;
  if (at) entry.at = at;
  else delete entry.at;
  return true;
}

// Rounds (Elin 2026-12-14): "Varv 1", "Varv 2" … under the exercises. Ticking a
// round that is not the last clears the Klar marks for the next round (display
// only: what was done stays saved). Kept for today in db.passRounds:
// { versionId: { date, ticked: [round numbers], current: { exerciseId: true }, earlier: [ids] } }.
// "Tränade du med en vän?" when a pass is ended (Elin 2026-12-15). Saved as
// log.withFriend = true and shown as "med en vän" in the history.
let trainedWithFriend = null;
let noteDraft = '';
function friendQuestion() {
  const on = trainedWithFriend === true;
  return `<div class="friend-question"><span>Tränade du med en vän?${typeof friendIcon === 'string' ? friendIcon : ''}</span><button type="button" class="friend-chip${on ? ' is-on' : ''}" aria-pressed="${on}" onclick="trainedWithFriend=${!on};render()">${on ? '✓ ' : ''}Ja</button></div>`;
}
function passRoundCount(pass) {
  const match = (pass?.setup || '').match(/(\d+)(?:–(\d+))? varv/);
  if (!match) return 0;
  const count = Number(match[2] || match[1]);
  return count >= 2 ? count : 0;
}
function todayRounds(versionId) {
  const entry = db.passRounds?.[versionId];
  return entry && entry.date === activityDay(new Date()) ? entry : null;
}
function shownDone(entry) {
  const state = todayRounds(active.id);
  return state && state.current ? Boolean(state.current[entry.id]) : entry.done;
}
function saveRounds(state) {
  db.passRounds = { ...(db.passRounds || {}), [active.id]: state };
  persist();
}
function roundButtons(pass) {
  const count = passRoundCount(pass);
  if (!count) return '';
  const ticked = todayRounds(active.id)?.ticked || [];
  const word = intervalPasses[pass.id] ? 'Intervall' : 'Varv';
  return `<div class="round-row"><span class="round-label">Bocka av ${word === 'Varv' ? 'varv' : 'intervaller'}</span>${Array.from({ length: count }, (_, k) => {
    const on = ticked.includes(k + 1);
    return `<button type="button" class="done-button round-button${on ? ' is-done' : ''}" aria-pressed="${on}" onclick="toggleRound(${k + 1},${count})"><span class="done-mark" aria-hidden="true">${on ? '✓' : ''}</span>${word} ${k + 1}</button>`;
  }).join('')}</div>`;
}
function toggleRound(round, count) {
  const state = todayRounds(active.id) || { date: activityDay(new Date()), ticked: [] };
  const ticked = state.ticked.includes(round)
    ? state.ticked.filter(n => n !== round)
    : [...state.ticked, round];
  const next = { ...state, ticked };
  if (!state.ticked.includes(round) && round < count) {
    next.current = {};
    next.earlier = [...new Set([...(state.earlier || []), ...session.filter(e => e.done).map(e => e.id)])];
  }
  saveRounds(next);
  render();
  if (ticked.includes(round)) document.getElementById('pass-completion')?.focus();
}
function checkExercise(index, done) {
  const state = !ending && todayRounds(active.id);
  if (state && state.current) {
    const entry = session[index];
    // Only touch what is saved when this is the first time the exercise is done today.
    if (done && !entry.done) updateSessionExercise(index, true);
    if (!done && entry.done && !(state.earlier || []).includes(entry.id)) updateSessionExercise(index, false);
    saveRounds({ ...state, current: { ...state.current, [entry.id]: done } });
    render();
    return;
  }
  if (!ending) updateSessionExercise(index, done);
  render();
  if (done) document.getElementById('pass-completion')?.focus();
}

function checkLibraryActivity(id, checkbox) {
  const previous = todayExerciseActivity(id);
  const at = recordExerciseActivity(id, checkbox.checked, undefined, previous?.at);
  if (at === undefined) {
    checkbox.checked = Boolean(previous);
    return;
  }
  checkbox.closest('article').querySelector('.library-tested input').checked =
    db.libraryTested?.[id] ?? completedExerciseIds().has(id);
}

// "Gjort idag" in the library for an exercise ticked in a pass today: unticking
// it removes today's pass ticks (Elin 2026-12-15). A pass already registered
// today asks first, since its log changes.
function uncheckPassActivity(id, checkbox) {
  if (checkbox.checked) return checkLibraryActivity(id, checkbox);
  const today = activityDay(Date.now());
  const logged = db.versions.flatMap(version =>
    version.logs.flatMap(log =>
      (log.session || []).filter(
        entry =>
          entry.id === id &&
          entry.done &&
          !entry.skip &&
          (entry.at ? activityDay(entry.at) : log.date) === today
      )
    )
  );
  if (logged.length && !confirm('Övningen finns i ett pass som är registrerat idag. Ta bort den ur passet?')) {
    checkbox.checked = true;
    return;
  }
  const previous = db.exerciseActivity;
  db.exerciseActivity = (previous || []).filter(
    item => !(item.id === id && item.versionId !== undefined && activityDay(item.at) === today)
  );
  logged.forEach(entry => (entry.done = false));
  if (!persist()) {
    db.exerciseActivity = previous;
    logged.forEach(entry => (entry.done = true));
    checkbox.checked = true;
    alert('Ändringen kunde inte sparas.');
    return;
  }
  checkbox.setAttribute('onchange', `checkLibraryActivity('${id}',this)`);
  checkbox.closest('article').querySelector('.library-tested input').checked =
    db.libraryTested?.[id] ?? completedExerciseIds().has(id);
}

const swapIcon =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>';
// Swaps ("Byt ut övning" or an easier or harder variant) only last while the
// pass is open; leaving the pass brings the planned exercises back (Elin 2026-12-20).
// { planned id: chosen id }
let passSwaps = {};
function swapForToday(i, id) {
  const oldId = session[i]?.id;
  if (!oldId || !get(id)) return;
  const planned = active.ids.includes(oldId)
    ? oldId
    : Object.keys(passSwaps).find(key => passSwaps[key] === oldId) || oldId;
  passSwaps = { ...passSwaps, [planned]: id };
  if (passSwaps[planned] === planned) delete passSwaps[planned];
  session[i] = { id, done: false, skip: false };
  backToPass();
}
// Asks before leaving a pass with swaps that would be lost. Not after the pass is registered.
function confirmLeaveSwaps() {
  if (ending || !Object.keys(passSwaps).length || !app.querySelector('.pass-main-heading, .swap-view')) return true;
  return confirm('Om du lämnar passet sparas inte övningsbytet. Vill du lämna passet?');
}
// Where the passbank was when a pass was opened (Elin 2026-12-21), so leaving
// the pass goes back to the same place instead of the top.
let passbankReturnY = null;
function openPass(id) {
  passbankReturnY = !active && app.querySelector('.passbank-header') ? window.scrollY : null;
  activeLifeNotes.clear();
  active = db.versions.find(version => version.id === id);
  passSwaps = {};
  session = active.ids
    .filter(id => !sharedArchived.includes(id))
    .map(id => {
      const checked = todayExerciseActivity(id, active.id);
      return checked
        ? {
            id,
            done: true,
            skip: false,
            at: checked.at,
            weightKg: checked.weightKg,
            weightAt: checked.weightAt
          }
        : { id, done: false, skip: false };
    })
    .map(entry => (noBandOn() && needsBand(entry.id) && !entry.done ? { ...entry, skip: true, noBand: true } : entry));
  ending = false;
  trainedWithFriend = null;
  noteDraft = '';
  rating = 0;
  render();
  // A newly opened pass always starts at the top. Repeated shortly after, since
  // iPhone can keep scrolling from a flick or restore the old position after a reload.
  window.scrollTo(0, 0);
  requestAnimationFrame(() => window.scrollTo(0, 0));
  setTimeout(() => window.scrollTo(0, 0), 120);
}
const weightUnits = {
  dumbbell: 'kg per hantel',
  barbell: 'kg inklusive stång',
  machine: 'kg',
  assistance: 'kg assistans',
  kettlebell: 'kg',
  sled: 'kg last på släden',
  load: 'kg last',
  plate: 'kg viktplatta'
};

function recentWeights() {
  const latest = new Map();
  function add(id, kg, stamp) {
    const time = Date.parse(stamp);
    if (!Number.isFinite(kg) || kg < 0 || !Number.isFinite(time)) return;
    if (time >= (latest.get(id)?.time ?? -Infinity)) latest.set(id, { kg, time });
  }
  for (const source of recommendationProfiles()) {
    for (const entry of source.exerciseActivity || [])
      add(entry.id, entry.weightKg, entry.weightAt || entry.at);
    for (const version of source.versions) {
      for (const log of version.logs) {
        for (const entry of log.session || []) {
          if (entry.done && !entry.skip)
            add(entry.id, entry.weightKg, entry.weightAt || entry.at || log.at || log.date);
        }
      }
    }
  }
  return latest;
}

function recordConfirmedWeight(index, form, event) {
  event.preventDefault();
  const field = form.elements.weight;
  const raw = field.value.trim();
  const value = /^\d+(?:[,.]\d{1,2})?$/.test(raw) ? Number(raw.replace(',', '.')) : NaN;
  if (!Number.isFinite(value) || value < 0 || value > 1000) {
    field.setCustomValidity('Ange en vikt mellan 0 och 1 000 kg.');
    field.reportValidity();
    return;
  }
  field.setCustomValidity('');
  const entry = session[index];
  const previous = { ...entry };
  entry.weightKg = value;
  entry.weightAt = new Date().toISOString();
  if (entry.done && !entry.skip && !updateSessionExercise(index, true)) {
    Object.assign(entry, previous);
    if (previous.weightKg === undefined) {
      delete entry.weightKg;
      delete entry.weightAt;
    }
    return;
  }
  render();
}

function exerciseWeightControl(exercise, entry, index, last) {
  if (!exercise.weight || ending) return '';
  const latest = last.get(exercise.id);
  const known = entry.weightKg ?? latest?.kg;
  const shown = known === undefined ? '' : String(known).replace('.', ',');
  const unit = weightUnits[exercise.weight];
  const caption =
    entry.weightKg !== undefined
      ? '✓ Idag: ' + shown + ' ' + unit
      : latest
        ? 'Senast ' + shown + ' ' + unit
        : exercise.weight === 'assistance'
          ? 'Ange assistans'
          : 'Ange vikt';
  return `<details class="weight-entry"${typeof expandAll !== 'undefined' && expandAll ? ' open' : ''}><summary>${esc(caption)}</summary>
    <form onsubmit="recordConfirmedWeight(${index},this,event)">
      <label>Vikt · ${esc(unit)}<input name="weight" type="text" inputmode="decimal" value="${shown}" oninput="this.setCustomValidity('');const b=this.form.querySelector('button');b.classList.remove('saved');b.textContent='Bekräfta'" required></label>
      ${entry.weightKg !== undefined ? '<button class="saved">✓ Sparad</button>' : '<button>Bekräfta</button>'}
    </form>
  </details>`;
}

function plannedExposure(pass, version, exercise) {
  if (pass.exposures?.[exercise.id] && version.programRevision === pass.programRevision)
    return pass.exposures[exercise.id].sets;
  if (pass.routine) return 1;
  if (pass.category === 'Mjuk gympa') return 1;
  if (pass.category === 'Aktiv hemmagympa') return 3;
  const setText = pass.doses?.[exercise.id]?.match(/^(\d+)(?:[–-](\d+))? set/);
  if (setText) return Number(setText[1]);
  return exercise.category === 'strength' ? 2 : 1;
}

// Progression tip (roadmap step 7, Elin 2026-12-19): one short grey line right
// under the dose of the pass's first two exercises that take a weight and a rep
// count. With a saved weight: "Klarar jag 10 med kraft kvar: prova 42,5 kg."
// (step per equipment in progressionSteps); without: "Öka vikten när 10
// repetitioner känns lätta." Not for time doses, warm-ups or cool-downs.
const progressionSteps = {
  dumbbell: 1,
  barbell: 2.5,
  machine: 5,
  kettlebell: 4,
  load: 2.5,
  sled: 10,
  assistance: 5
};
function progressionReps(dose) {
  const match = String(dose || '').match(/×\s*(\d+)(?:\s*[–-]\s*(\d+))?(\s*\S*)/);
  if (!match || /^\s*(sek|s|min|m|meter)\b/.test(match[3] || '')) return null;
  return Number(match[2] || match[1]);
}
function progressionIndexes(pass) {
  const result = new Set();
  session.forEach((entry, index) => {
    const exercise = get(entry.id);
    if (result.size < 2 && exercise?.weight && !entry.skip && progressionReps(plannedDose(exercise, pass, active)))
      result.add(index);
  });
  return result;
}
function progressionTip(exercise, pass, lastWeights) {
  const reps = progressionReps(plannedDose(exercise, pass, active));
  if (!reps) return '';
  const kg = lastWeights.get(exercise.id)?.kg;
  const format = value => String(Math.round(value * 10) / 10).replace('.', ',');
  const text =
    kg === undefined
      ? `Öka vikten när ${reps} repetitioner känns lätta.`
      : exercise.weight === 'assistance'
        ? `Klarar jag ${reps} i alla set: prova ${format(Math.max(0, kg - progressionSteps.assistance))} kg assistans.`
        : `Klarar jag ${reps} med kraft kvar: prova ${format(kg + (progressionSteps[exercise.weight] || 2.5))} kg.`;
  return `<p class="progression-tip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17l6-6 4 4 6-7M15 8h5v5"/></svg><span>${esc(text)}</span></p>`;
}

// Bodyweight and band exercises: the next harder step, as the weight tip is
// for weights (Elin 2026-12-20). Shown under the dose when there is no weight tip.
// Bodyweight and band exercises: the next harder step, as the weight tip is
// for weights (Elin 2026-12-20). Shown under the dose when there is no weight tip.
// {Eid} becomes a link to the exercise, where it can be swapped in for today.
const harderVariants = {
  E027: 'armhävning på knä eller {E132}',
  E048: '{E079}',
  E079: 'armhävning på knä på golvet',
  E132: '{E166}',
  E166: 'sänk dig långsamt på 3 sekunder',
  E167: 'fötterna på en stol',
  E028: 'knäböj utan stol eller {E165}',
  E047: '{E072}',
  E072: 'tyngre ryggsäck eller långsam nedgång',
  E159: 'sätt dig långsamt på 3 sekunder',
  E021: '{E165}',
  E020: '{E165}',
  E069: 'stanna 2 sekunder längst ner',
  E165: 'stanna 2 sekunder längst ner',
  E025: '{E005}',
  E049: 'enbens höftlyft',
  E005: '{E168}',
  E168: 'en fot i taget',
  E110: 'starkare band eller kortare grepp',
  E163: 'starkare band eller kortare grepp',
  E164: 'starkare band',
  E026: 'starkare band',
  E054: 'starkare band',
  E161: 'starkare band',
  E018: 'håll 3 sekunder i varje läge',
  E022: 'sträck benet nästan rakt',
  E023: 'håll 3 sekunder i varje läge',
  E105: 'lyft det övre benet',
  E029: 'stå på en trappkant',
  E053: '{E076}',
  E068: 'högre steg'
};
// Turns "{E084} eller {E032}." into text with tappable exercise names. A name
// that is not in this profile's bank stays plain text.
function variantHtml(template, i, label) {
  const ids = [...template.matchAll(/\{(E\d+)\}/g)].map(m => m[1]).filter(id => get(id));
  return template
    .split(/(\{E\d+\})/)
    .map((part, n) => {
      const m = part.match(/^\{(E\d+)\}$/);
      if (!m) return esc(part);
      const e = get(m[1]);
      let name = e ? exerciseTitle(e).title : (typeof swedishNames !== 'undefined' && swedishNames[m[1]]) || m[1];
      if (n > 0 && template.split(/(\{E\d+\})/).slice(0, n).join('').trim()) name = name.charAt(0).toLowerCase() + name.slice(1);
      return e
        ? `<button type="button" class="variant-link" onclick="showVariants(${i},'${ids.join(',')}','${m[1]}','${label}')">${esc(name)}</button>`
        : esc(name);
    })
    .join('');
}
function harderTip(exercise, i) {
  const next = harderVariants[exercise.id];
  if (!next || exercise.weight) return '';
  return `<p class="progression-tip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17l6-6 4 4 6-7M15 8h5v5"/></svg><span>Gör det tuffare: ${variantHtml(next, i, 'Tuffare variant')}</span></p>`;
}
// Shows the suggested variants as cards; "Välj" swaps for today like "Byt ut övning".
function showVariants(i, ids, first, label) {
  if (ending) return;
  if (!app.querySelector('.swap-view')) passScrollY = window.scrollY;
  const original = get(session[i]?.id);
  const taken = new Set(session.map(entry => entry.id));
  const list = ids
    .split(',')
    .sort((a, b) => (b === first) - (a === first))
    .map(get)
    .filter(Boolean)
    .map(e => (taken.has(e.id) ? swapChoice(e, i, false, false).replace(/<button type="button" class="swap-pick"[^>]*>Välj<\/button>/, '<small class="muted">Finns i passet</small>') : swapChoice(e, i, false, false)))
    .join('');
  app.innerHTML = `<div class="swap-view">${swapBar('Byter ut', original ? exerciseTitle(original).title : '')}<h1>${esc(label)}</h1><p class="muted swap-note">I stället för ${esc(original ? exerciseTitle(original).title.charAt(0).toLowerCase() + exerciseTitle(original).title.slice(1) : '')}. Bytet gäller bara under passet.</p><div id="choices">${list}</div><button type="button" class="library-link" onclick="pickExercise(${i},false)">Se alla övningar ›</button></div>`;
  window.scrollTo(0, 0);
}

function render() {
  const pass = passes.find(p => p.id === active.pass);
  const weights = recentWeights();
  const tipIndexes = ending || pass.routine ? new Set() : progressionIndexes(pass);
  app.innerHTML = `<button onclick="leavePass()">← Min passbank</button><h1>${esc(pass.name)}</h1>${pass.englishName ? `<small class="pass-english">${esc(pass.englishName)}</small>` : ''}<small class="version-meta">${passMetaLine(pass)}</small>${pass.routine || ending ? '' : favoriteStar(pass, ' fav-star-pass')}${pass.own && !pass.hidden && !ending ? `<button class="library-link own-edit-link" onclick="openOwnPassEditor('${pass.id}')">Ändra passet</button>` : ''}${pass.plan ? `<p class="pass-plan pass-plan-top">${esc(pass.plan)}</p>` : ''}${ending ? '' : `<div class="expand-all-row">${expandAllButton()}</div>`}${ending ? '' : routineSection(pass, 'warmup')}<h2 class="pass-main-heading">Övningar (${session.filter(s => !s.skip).length})</h2>${ending ? '' : passEssentials(pass)}${session
    .map((s, i) => {
      if (s.noBand) return '';
      let e = get(s.id);
      const interval = intervalPasses[pass.id];
      const dose = interval?.dose || doseWithoutRounds(plannedDose(e, pass, active));
      const alternative = pass.alternatives?.[e.id] ?? technicalAlternatives[e.id];
      const names = exerciseTitle(e);
      const technique = exerciseTechnique(interval ? { ...e, technique: interval.technique } : e, isActiveLife, 'tech-' + e.id);
      const alternativeText = alternative
        ? textDetail(pass.alternativeLabel || 'Enklare variant', `<small>${pass.alternatives?.[e.id] ? esc(alternative) : variantHtml(alternative, i, 'Enklare variant')}</small>`, false, 'alt-' + e.id)
        : '';
      const shown = shownDone(s);
      const doneButton = `<button type="button" class="done-button${shown ? ' is-done' : ''}" aria-pressed="${shown}" ${s.skip || ending ? 'disabled' : ''} onclick="checkExercise(${i},${!shown})"><span class="done-mark" aria-hidden="true">${shown ? '✓' : ''}</span>Klar</button>`;
      return `<article><div class="exercise-controls">
  <div class="exercise-head">
    <h3 class="exercise-name">${esc(names.title)}${noBandOn() && bandOptionalExercises.has(e.id) ? '<span class="noband-tag">Anpassning utan redskap</span>' : ''}</h3>
    <details class="exercise-menu" name="exercise-actions">
      <summary aria-label="Fler val för ${esc(names.title)}"><span aria-hidden="true">•••</span></summary>
      <div class="exercise-menu-actions">
        <span class="exercise-menu-label first">Gäller bara idag</span>
        <button onclick="change(${i},false)">${s.skip ? 'Återställ' : 'Hoppa över'}</button>
        <button onclick="pickExercise(${i},false)">Byt ut övning</button>
        <span class="exercise-menu-label">Ändrar passet även framöver</span>
        <button onclick="pickExercise(${i},true)">Lägg till en övning efter</button>
        <div class="exercise-menu-move">
          <button onclick="moveExercise(${i},-1)" aria-label="Flytta upp" ${i === 0 ? 'disabled' : ''}>↑ Upp</button>
          <button onclick="moveExercise(${i},1)" aria-label="Flytta ner" ${i === session.length - 1 ? 'disabled' : ''}>↓ Ner</button>
        </div>
        <button onclick="change(${i},true)" ${session.length === 1 ? 'disabled' : ''}>Ta bort ur passet</button>
      </div>
    </details>
    <span class="exercise-sub">${esc(names.sub)}</span>
  </div>
</div>${ending ? '' : Object.values(passSwaps).includes(s.id) ? `<div class="keep-swap"><span>Utbytt idag mot ${esc(exerciseTitle(get(Object.keys(passSwaps).find(key => passSwaps[key] === s.id))).title)}</span><button type="button" onclick="keepSwap(${i})">Behåll i passet</button></div>` : keptSwapId === s.id ? '<p class="keep-swap kept">✓ Sparad i passet framöver</p>' : ''}${s.skip ? '<small>Överhoppad</small>' : `${exerciseVisual(e, '', `<div class="dose-row">${dose ? `<small class="exercise-dose">${esc(friendlyRest(dose))}</small>` : '<span></span>'}${typeof exerciseThumbs !== 'function' ? '' : exerciseThumbs(e.id, pass.id)}</div>${tipIndexes.has(i) ? progressionTip(e, pass, weights) : ending || pass.routine ? '' : harderTip(e, i)}`, false)}<div class="exercise-foot"><div class="exercise-foot-left">${technique}${exerciseWeightControl(e, s, i, weights)}${isActiveLife ? alternativeText : ''}</div><div class="exercise-foot-buttons">${ending ? '' : `<button type="button" class="swap-button-foot" onclick="pickExercise(${i},false)">Byt ut övning<span class="swap-chevron" aria-hidden="true">›</span></button>`}${doneButton}</div></div>${isActiveLife ? '' : alternativeText}`}</article>`;
    })
    .join(
      ''
    )}${ending ? '' : roundButtons(pass)}${ending ? '' : routineSection(pass, 'cooldown')}${passCompletionMessage()}<div class="finish-box">${friendQuestion()}<textarea id="note" rows="2" placeholder="Anteckning (frivilligt)" oninput="noteDraft=this.value">${esc(noteDraft)}</textarea></div><button class="primary" ${session.some(s => s.done && !s.skip) ? '' : 'disabled'} onclick="save()">Avsluta och registrera passet</button><details class="tech muscles" open><summary>Muskelgrupper</summary><small><b>Primära:</b> ${[...new Set(session.filter(s => !s.skip).flatMap(s => get(s.id).primary))].join(', ')}<br><b>Sekundära:</b> ${[...new Set(session.filter(s => !s.skip).flatMap(s => get(s.id).secondary))].filter(n => !session.filter(s => !s.skip).some(s => get(s.id).primary.includes(n))).join(', ')}</small></details><details class="pass-history"><summary>Historik (${active.logs.length})</summary>${active.logs
    .slice()
    .reverse()
    .map(
      (l, i) =>
        `<p>${esc(l.date)} · ${l.session.filter(s => s.done && !s.skip).length} övningar<br>${esc(l.note || '')}<br><button class="library-link" onclick="editHistory(${active.logs.length - 1 - i})">Redigera</button></p>`
    )
    .join(
      ''
    )} ${active.logs.length ? '<button onclick="if(confirm(&quot;Ångra senaste registreringen?&quot;)){active.logs.pop();persist();render()}">Ångra senaste</button>' : ''}</details><button class="library-link pass-feedback" onclick="openFeedback()">Skicka feedback om passet</button>`;
}
let historyEdit = null;
function passCompletionMessage() {
  const count = passRoundCount(passes.find(item => item.id === active.pass));
  if (count) {
    // Pass in rounds: praise only once a round is ticked (Elin 2026-12-14).
    const ticked = todayRounds(active.id)?.ticked || [];
    if (!ticked.length) return '';
    const last = ticked.includes(count);
    return `<div class="pass-completion" id="pass-completion" role="status" tabindex="-1"><strong>Starkt jobbat!</strong><p>Varvets alla övningar är klara. ${last ? 'Dags att avsluta passet.' : 'Dags att avsluta passet eller tar du ett varv till?'}</p></div>`;
  }
  return session.some(entry => !entry.noBand) && session.filter(entry => !entry.noBand).every(entry => entry.done && !entry.skip)
    ? '<div class="pass-completion" id="pass-completion" role="status" tabindex="-1"><strong>Starkt jobbat!</strong><p>Alla övningar är klara. Dags att avsluta passet?</p></div>'
    : '';
}

function editHistory(index) {
  const log = active?.logs[index];
  if (!log) return;
  historyEdit = { version: active, log };
  const pass = passes.find(item => item.id === active.pass);
  document.getElementById('history-edit-context').textContent =
    (pass?.name || 'Pass') + ' · ' + log.date;
  document.getElementById('history-rating').value = String(log.rating || 0);
  document.getElementById('history-note').value = log.note || '';
  document.getElementById('history-exercises').innerHTML = (log.session || [])
    .map(
      entry =>
        '<label><input type="checkbox" ' +
        (entry.done && !entry.skip ? 'checked' : '') +
        '> ' +
        esc((get(entry.id) && exerciseTitle(get(entry.id)).title) || entry.id) +
        '</label>'
    )
    .join('');
  document.getElementById('history-editor').showModal();
}
function saveHistoryEdit(event) {
  event.preventDefault();
  const { version, log } = historyEdit || {};
  if (version !== active || !version?.logs.includes(log)) return;
  const entries = document.querySelectorAll('#history-exercises input');
  const index = version.logs.indexOf(log);
  version.logs[index] = {
    ...log,
    rating: Number(document.getElementById('history-rating').value),
    note: document.getElementById('history-note').value,
    session: (log.session || []).map((entry, i) =>
      entries[i].checked
        ? { ...entry, done: true, skip: false }
        : entry.done && !entry.skip
          ? { ...entry, done: false }
          : entry
    )
  };
  if (!persist()) {
    version.logs[index] = log;
    alert('Ändringarna kunde inte sparas.');
    return;
  }
  document.getElementById('history-editor').close();
  historyEdit = null;
  render();
  document.querySelector('.pass-history').open = true;
}

function savePassExercises(ids, confirmed = false) {
  if (
    ending ||
    !ids.length ||
    (!confirmed && !confirm('Spara ändringen i passet? Mina tidigare genomföranden bevaras.'))
  )
    return false;
  const before = active.ids;
  active.ids = ids;
  if (!persist()) {
    active.ids = before;
    alert('Ändringen kunde inte sparas.');
    return false;
  }
  // Own passes keep their definition in step with the version (time, card).
  const own = (db.ownPasses || []).find(item => item.id === active.pass);
  if (own && typeof ownPassMinutes === 'function') {
    own.ids = [...ids];
    own.minutes = ownPassMinutes(ids);
    own.updated = new Date().toISOString();
    persist();
    saveOwnShared();
    const pass = passes.find(item => item.id === own.id);
    if (pass) Object.assign(pass, ownPassObject(own));
  }
  const byId = new Map(session.map(entry => [entry.id, entry]));
  session = ids
    .filter(id => !sharedArchived.includes(id))
    .map(id => byId.get(passSwaps[id] || id) || { id: passSwaps[id] || id, done: false, skip: false })
    .map(entry => (noBandOn() && needsBand(entry.id) && !entry.done ? { ...entry, skip: true, noBand: true } : entry));
  render();
  return true;
}
// Keeps today's swap in the pass from now on (Elin 2026-12-23): the saved
// version gets the new exercise in the old one's place, and the swap is sent
// as a row to the sheet (with the thumbs, if sharing is on).
function keepSwap(i) {
  const newId = session[i]?.id;
  const planned = Object.keys(passSwaps).find(key => passSwaps[key] === newId);
  if (ending || !planned) return;
  const oldName = exerciseTitle(get(planned)).title;
  const newName = exerciseTitle(get(newId)).title;
  if (!confirm(`Byta ${oldName} mot ${newName} i passet även framöver? Mina tidigare genomföranden bevaras.`)) return;
  const swaps = passSwaps;
  passSwaps = { ...passSwaps };
  delete passSwaps[planned];
  const ids = active.ids.map(id => (id === planned ? newId : id)).filter((id, n, all) => all.indexOf(id) === n);
  if (!savePassExercises(ids, true)) {
    passSwaps = swaps;
    return;
  }
  if (typeof queueSwapReport === 'function') queueSwapReport(planned, newId, active.pass);
  keptSwapId = newId;
  render();
}
let keptSwapId = null;
function change(i, remove) {
  if (ending) return;
  if (!remove) {
    if (!updateSessionExercise(i, false)) return;
    session[i].skip = !session[i].skip;
    render();
    return;
  }
  if (active.ids.length > 1) savePassExercises(active.ids.filter(id => id !== session[i].id));
}
function moveExercise(index, direction) {
  const destination = index + direction;
  if (ending || !session[index] || !session[destination]) return;

  const previousIds = active.ids;
  const ids = [...previousIds];
  const from = ids.indexOf(session[index].id);
  const to = ids.indexOf(session[destination].id);
  [ids[from], ids[to]] = [ids[to], ids[from]];
  active.ids = ids;
  if (!persist()) {
    active.ids = previousIds;
    alert('Den nya ordningen kunde inte sparas.');
    return;
  }

  [session[index], session[destination]] = [session[destination], session[index]];
  render();
  const menu = app.querySelectorAll('.exercise-menu')[destination];
  menu.open = true;
  menu.querySelector('summary').focus({ preventScroll: true });
}
// Swap list: exercises that train the same muscles come first (under their own
// heading), the rest below. A swap is usually because the equipment is missing,
// so within the first group exercises that need the same equipment are put last.
function swapGear(e) {
  return (e.equipment_required || []).filter(g => g !== 'Matta');
}
function swapGroups(original, candidates) {
  const overlap = (a, b) => (a || []).filter(m => (b || []).includes(m)).length;
  const gear = swapGear(original);
  const same = [];
  const other = [];
  for (const e of candidates) {
    const primary = overlap(e.primary, original.primary);
    if (!primary) {
      other.push(e);
      continue;
    }
    same.push({
      e,
      primary,
      secondary: overlap([...(e.primary || []), ...(e.secondary || [])], original.secondary),
      sameGear: swapGear(e).some(g => gear.includes(g)),
      otherKind: e.category !== original.category
    });
  }
  // Exercises drawn with the profile's own figure come first (Elin 2026-12-23).
  const foreignArt = e => (artProfileRank(exerciseIllustrationPath(e)) === ownArtRank() ? 0 : 1);
  same.sort(
    (a, b) =>
      foreignArt(a.e) - foreignArt(b.e) ||
      a.otherKind - b.otherKind ||
      a.sameGear - b.sameGear ||
      b.primary - a.primary ||
      b.secondary - a.secondary ||
      a.e.name.localeCompare(b.e.name, 'sv')
  );
  other.sort((a, b) => foreignArt(a) - foreignArt(b) || a.name.localeCompare(b.name, 'sv'));
  return { same: same.map(item => item.e), other };
}
// A bar that stays at the top while choosing, so it is clear what is going on
// and how to get back (Elin 2026-12-23).
function swapBar(action, name) {
  return `<div class="swap-bar"><span class="swap-bar-text">${esc(action)}${name ? `: <b>${esc(name)}</b>` : ''}</span><button type="button" class="swap-bar-cancel" onclick="backToPass()">Avbryt</button></div>`;
}
function swapChoice(e, i, add, hide) {
  const names = exerciseTitle(e);
  const picture = exerciseIllustration(e);
  const gear = e.equipment_required?.length ? exerciseEquipment(e).join(' · ') : 'Utan redskap';
  return `<article class="swap-choice" data-name="${esc((names.title + ' ' + names.sub).toLowerCase())}"><div class="swap-choice-head"><div><h3 class="exercise-name">${esc(names.title)}</h3>${names.sub ? `<span class="exercise-sub">${esc(names.sub)}</span>` : ''}</div><button type="button" class="swap-pick" onclick="chooseExercise(${i},${add},'${e.id}',${hide})">Välj</button></div>${picture ? `<div class="exercise-visual">${picture}${muscleMap([e.id])}</div>` : ''}<small class="swap-gear">${esc(gear)}</small></article>`;
}
// Where the pass was scrolled when the swap list opened, so "Tillbaka" and a
// choice return to the same place.
let passScrollY = 0;
function backToPass() {
  const y = passScrollY;
  render();
  window.scrollTo(0, y);
  requestAnimationFrame(() => window.scrollTo(0, y));
}
function pickExercise(i, add, hide = false) {
  if (ending) return;
  if (!app.querySelector('.swap-view')) passScrollY = window.scrollY;
  const original = get(session[i]?.id);
  const taken = new Set([...active.ids, ...session.map(entry => entry.id)]);
  const homeBuild = isBuildUpHome(passes.find(pass => pass.id === active.pass));
  const candidates = bank.filter(
    e => (!homeBuild || buildUpHomeExercise(e)) && !taken.has(e.id) && !retiredExercises.has(e.id) && !exercisesAwaitingImages.has(e.id) && !(db.archived || []).includes(e.id) && !sharedArchived.includes(e.id)
  );
  let list;
  if (add || !original) {
    const foreignArt = e => (artProfileRank(exerciseIllustrationPath(e)) === ownArtRank() ? 0 : 1);
    list = candidates
      .slice()
      .sort((a, b) => foreignArt(a) - foreignArt(b) || exerciseTitle(a).title.localeCompare(exerciseTitle(b).title, 'sv'))
      .map(e => swapChoice(e, i, add, hide))
      .join('');
  } else {
    const { same, other } = swapGroups(original, candidates);
    list =
      (same.length
        ? `<section class="swap-same"><h2 class="swap-heading">Tränar samma muskler</h2>${same.map(e => swapChoice(e, i, add, hide)).join('')}</section>`
        : '') +
      (other.length
        ? `<details class="swap-others"${same.length ? '' : ' open'}><summary>Fler övningar (${other.length})</summary>${other.map(e => swapChoice(e, i, add, hide)).join('')}</details>`
        : '');
  }
  const name = original ? exerciseTitle(original).title : '';
  const title = add ? 'Lägg till övning' : hide ? 'Dölj ' + name : 'Byt ut ' + name;
  const intro = hide
    ? `<p class="muted">${esc(name)} döljs i biblioteket och tas bort ur profilens pass. Välj en övning att ersätta den med i det här passet, eller dölj den utan att ersätta.</p><button onclick="removeEverywhere('${original.id}')">Dölj utan att ersätta</button>`
    : add
      ? ''
      : '<p class="muted swap-note">Bytet gäller bara under passet.</p>';
  app.innerHTML = `<div class="swap-view">${swapBar(add ? 'Lägger till övning' : hide ? 'Döljer' : 'Byter ut', add ? '' : name)}<h1>${esc(title)}</h1>${intro}<input aria-label="Sök övning" placeholder="Sök övning" oninput="filterExercises(this.value)" style="width:100%;padding:10px"><div id="choices">${
    list || '<p>Alla övningar finns redan i passet.</p>'
  }</div></div>`;
  window.scrollTo(0, 0);
}
// "Ca 60 min" -> "60 min (uppskattad tid)" in the pass header.
function estimatedDuration(text) {
  return /^Ca /.test(text) ? text.replace(/^Ca /, '') + ' (uppskattad tid)' : text;
}
// Short line under the pass name: category, time and place.
function passMetaLine(pass) {
  return `${pass.category ? esc(pass.category) + ' · ' : ''}${esc(listDuration(passDuration(pass, active)))} · ${esc(pass.place || 'Hemma / gym')}`;
}
function durationMinutes(text) {
  const numbers = String(text || '').match(/\d+/g)?.map(Number) || [];
  return numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : 0;
}
// Total time with the suggested warm-up and cool-down, shown under "Övningar".
function passTotalLine(pass) {
  const parts = [passRoutine(pass, 'warmup'), passRoutine(pass, 'cooldown')].filter(Boolean);
  if (!parts.length) return '';
  const total = Math.round(
    durationMinutes(passDuration(pass, active)) +
      parts.reduce((sum, item) => sum + durationMinutes(item.duration), 0)
  );
  return `<p class="pass-total">Totalt ca ${total} min med upp- och nedvarvning</p>`;
}
// Only the parts of the old "Passupplägg" text needed to do the pass right:
// rounds and superset pairs. Warm-up, rest and progression live elsewhere.
// Interval passes made of one exercise: told as intervals, not as rounds of
// several exercises (Elin 2026-12-23).
const intervalPasses = {
  P077: {
    head: '8 intervaller: 90 sek rask gång, sedan 1 min lugn gång.',
    dose: '90 sek rask gång · 1 min lugn gång',
    technique: 'Gå med raka steg och låt armarna pendla. Öka tempot under de raska minuterna och sakta ner till lugn gång mellan dem.',
    noWarmup: true
  }
};
function passEssentials(pass) {
  const interval = intervalPasses[pass.id];
  if (interval) {
    const feel = isActiveLife && typeof activeLifeFeel !== 'undefined' && activeLifeFeel[pass.id];
    const line = [interval.head, feel ? activeLifeFeelText[feel[0]] : ''].filter(Boolean).join(' ');
    return `<p class="pass-essentials">${esc(line)}</p>`;
  }
  const text = (pass.setup || '')
    .split(/(?<=\.)\s+/)
    .filter(sentence => /varv|markerat par|Vila efter den andra/.test(sentence) && !/^Börja första varvet/.test(sentence))
    .join(' ');
  // Say plainly that a round is all exercises in a row, repeated.
  const rounds = text.match(/(?:Gör )?(\d+(?:–\d+)?) varv(?: i lugn takt)?\.\s*/);
  const clear = rounds
    ? `${rounds[1]} varv av alla övningar i följd. ${text.replace(rounds[0], '')}`.trim()
    : text;
  const feel = isActiveLife && typeof activeLifeFeel !== 'undefined' && activeLifeFeel[pass.id];
  // Rounds and how it should feel in one line (Elin 2026-12-21).
  const line = [clear, feel ? activeLifeFeelText[feel[0]] : ''].filter(Boolean).join(' ');
  return line ? `<p class="pass-essentials">${esc(line)}</p>` : '';
}
// The round count is said once above the exercises, so it is left out of each dose.
function doseWithoutRounds(dose) {
  return String(dose || '').replace(/^\d+(?:–\d+)? varv (?:×|·) /, '');
}
// Optional warm-up shown as the first part of a pass, with its extra time.
// Optional warm-up (first) and cool-down (last) inside an ordinary pass.
const routineWords = {
  warmup: {
    title: 'Uppvärmning',
    noun: 'uppvärmning',
    choice: 'warmupChoice',
    why: ''
  },
  cooldown: {
    title: 'Nedvarvning',
    noun: 'nedvarvning',
    choice: 'cooldownChoice',
    why: ''
  }
};
const routineOpen = { warmup: false, cooldown: false };
function passRoutine(pass, kind) {
  if (!pass || pass.routine || pass.office) return null;
  if (kind === 'warmup' && intervalPasses[pass.id]?.noWarmup) return null;
  const options = routineOptions(pass, kind);
  const chosen = db[routineWords[kind].choice]?.[pass.id];
  return options.find(item => item.id === chosen) || options[0] || null;
}
function chooseRoutine(passId, kind, routineId) {
  const key = routineWords[kind].choice;
  db[key] = { ...(db[key] || {}), [passId]: routineId };
  persist();
  routineOpen[kind] = true;
  render();
}
// The exercises shown in a pass's warm-up or cool-down. An exercise that is
// already in the pass (or, for the cool-down, in the warm-up) is swapped for a
// similar one from the profile's other warm-ups and cool-downs, so nobody is
// asked to do the same exercise twice in one pass.
function routineIds(pass, kind) {
  const routine = passRoutine(pass, kind);
  const version = routine && latest(routine);
  if (!version) return [];
  const taken = new Set(active?.pass === pass.id ? session.map(entry => entry.id) : latest(pass).ids);
  if (kind === 'cooldown') routineIds(pass, 'warmup').forEach(id => taken.add(id));
  // The warm-up does not borrow what the cool-down itself starts with.
  const cooldown = kind === 'warmup' && passRoutine(pass, 'cooldown');
  const reserved = new Set(cooldown ? latest(cooldown)?.ids || [] : []);
  const gear = new Set(version.ids.flatMap(id => get(id)?.equipment_required || []));
  // A cool-down may also use a wall or a mat, like most stretches.
  if (kind === 'cooldown') ['Vägg', 'Matta'].forEach(item => gear.add(item));
  const pool = [
    ...passes
      .filter(item => item.routine && item !== routine)
      .sort((a, b) => (a.routine === kind ? 0 : 1) - (b.routine === kind ? 0 : 1))
      .flatMap(item => latest(item)?.ids || []),
    // Then calm exercises from the profile's own passes.
    ...passes
      .filter(item => !item.routine && latest(item))
      .flatMap(item => latest(item).ids)
      .filter(id => get(id)?.category === 'mobility')
  ];
  const chosen = [];
  for (const id of version.ids) {
    if (!taken.has(id) && !chosen.includes(id)) {
      chosen.push(id);
      continue;
    }
    const category = get(id)?.category;
    const fits = candidate =>
      get(candidate) &&
      // A cool-down only takes calm exercises (mobility), never pulse-raising ones.
      (kind !== 'cooldown' || get(candidate).category === 'mobility') &&
      !taken.has(candidate) &&
      !chosen.includes(candidate) &&
      !version.ids.includes(candidate) &&
      !reserved.has(candidate) &&
      (get(candidate).equipment_required || []).every(item => gear.has(item));
    const swap =
      pool.find(candidate => fits(candidate) && get(candidate).category === category) ||
      pool.find(fits);
    if (swap) chosen.push(swap);
  }
  return chosen;
}
// Dose for an exercise in a warm-up or cool-down, also when it was swapped in.
function routineDose(routine, id) {
  if (routine.doses?.[id]) return routine.doses[id];
  const source = passes.find(item => item.routine && item.doses?.[id]);
  if (source) return source.doses[id];
  const fromPass = passes.find(item => !item.routine && latest(item)?.ids.includes(id));
  return fromPass ? doseWithoutRounds(plannedDose(get(id), fromPass, latest(fromPass))) : '';
}
// Equipment a warm-up or cool-down needs, shown next to its name.
function routineEquipment(routine) {
  const items = [
    ...new Set(latest(routine)?.ids.flatMap(id => get(id)?.equipment_required || []) || [])
  ];
  return items.length ? items.join(', ').toLowerCase().replace(/^./, c => c.toUpperCase()) : '';
}
// "Name · Equipment", or just the name when nothing is needed.
function routineLabel(routine) {
  const gear = routineEquipment(routine);
  return gear ? `${routine.name} · ${gear}` : routine.name;
}
function routineChooser(pass, kind, current) {
  const options = routineOptions(pass, kind);
  if (options.length < 2) return '';
  return `<div class="warmup-choices" role="group" aria-label="Välj ${routineWords[kind].noun}">${options
    .map(
      item => `<button type="button" class="chip ${item === current ? 'selected' : ''}" aria-pressed="${
        item === current
      }" onclick="chooseRoutine('${pass.id}','${kind}','${item.id}')">${esc(routineLabel(item))}</button>`
    )
    .join('')}</div>`;
}
function routineExtra(pass) {
  return ['warmup', 'cooldown']
    .map(kind => {
      const routine = passRoutine(pass, kind);
      return routine ? ` + ${listDuration(routine.duration || '')} ${routineWords[kind].noun}` : '';
    })
    .join('');
}
// Minutes for the warm-up or cool-down as shown, fewer if exercises were left out.
function routineMinutesText(pass, kind) {
  const routine = passRoutine(pass, kind);
  const base = latest(routine)?.ids.length || 1;
  const shown = routineIds(pass, kind).length;
  const text = listDuration(routine.duration || '');
  if (shown >= base) return text;
  const scaled = text.replace(/\d+/g, number => Math.max(1, Math.round((number * shown) / base)));
  return scaled.replace(/^(\d+)–\1 /, '$1 ');
}
function routineSection(pass, kind) {
  const routine = passRoutine(pass, kind);
  const version = routine && latest(routine);
  if (!version) return '';
  const ids = routineIds(pass, kind);
  if (!ids.length) return '';
  const rows = ids
    .map(get)
    .filter(Boolean)
    .map(
      exercise => {
        const names = exerciseTitle(exercise);
        const done = Boolean(todayExerciseActivity(exercise.id, version.id));
        const dose = `<div class="dose-row"><small class="exercise-dose">${esc(friendlyRest(routineDose(routine, exercise.id)))}</small>${typeof exerciseThumbs !== 'function' ? '' : exerciseThumbs(exercise.id, routine.id)}</div>`;
        return `<li><div class="exercise-head routine-head"><h3 class="exercise-name">${esc(names.title)}</h3><span></span>${names.sub ? `<span class="exercise-sub">${esc(names.sub)}</span>` : ''}</div>
        ${exerciseVisual(exercise, '', dose, false)}<div class="exercise-foot routine-foot"><div class="exercise-foot-left">${exerciseTechnique(exercise, isActiveLife, kind + '-' + exercise.id)}</div><div class="exercise-foot-buttons">${routineDoneButton(exercise.id, version.id, done)}</div></div></li>`;
      }
    )
    .join('');

  return `<details class="pass-warmup pass-${kind}" ${routineOpen[kind] ? 'open' : ''} ontoggle="routineOpen['${kind}']=this.open">
    <summary><span>${routineWords[kind].title}${routineWords[kind].why ? `<small class="routine-why">${routineWords[kind].why}</small>` : ''}</span><small>+ ${esc(routineMinutesText(pass, kind))}</small></summary>
    ${routineChooser(pass, kind, routine) || `<p class="routine-name">${esc(routineLabel(routine))}</p>`}
    <ul>${rows}</ul>
  </details>`;
}
function routineDoneButton(id, versionId, done) {
  return `<button type="button" class="done-button${done ? ' is-done' : ''}" aria-pressed="${done}" onclick="checkRoutineDone(this,'${id}',${versionId},${!done})"><span class="done-mark" aria-hidden="true">${done ? '✓' : ''}</span>Klar</button>`;
}
// Klar on a warm-up/cool-down exercise: saved as a single exercise, button redrawn in place.
function checkRoutineDone(button, id, versionId, done) {
  const previous = todayExerciseActivity(id, versionId);
  const at = recordExerciseActivity(id, done, versionId, previous?.at);
  const saved = at === undefined ? Boolean(previous) : done;
  button.outerHTML = routineDoneButton(id, versionId, saved);
}
function checkRoutineExercise(id, versionId, checkbox) {
  const previous = todayExerciseActivity(id, versionId);
  const at = recordExerciseActivity(id, checkbox.checked, versionId, previous?.at);
  if (at === undefined) checkbox.checked = Boolean(previous);
}
// Short how-to above the exercises until the first pass has been registered.
function passHowTo() {
  const registered = Object.values(historyByProfile()).some(data =>
    data.versions.some(version => version.logs.length)
  );
  return registered
    ? ''
    : `<p class="pass-howto">Bocka i rutan vid varje övning när den är klar. Tryck på Avsluta passet längst ner när passet är färdigt.</p>`;
}
function exerciseEquipment(exercise) {
  return exercise.equipment_required?.length ? exercise.equipment_required : ['Utan redskap'];
}

// The "•••" pop-over closes when tapping anywhere outside it.
document.addEventListener('click', event => {
  document.querySelectorAll('details.exercise-menu[open]').forEach(menu => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});

// Summary after a registered pass (roadmap step 3, Elin 2026-12-19): the muscle
// map of this pass only (its done main exercises; Elin 2026-12-19). No minutes or
// week figures (Elin 2026-12-20). No "next pass" line: the suggestion
// can change when more is done later the same day, and the hero on the passbank
// always shows the current one.
// One warm, true line after a pass (Elin 2026-12-20): no medals or streaks,
// just what the data shows, the first that fits.
function summaryPraise(log, ids, exercises, byDay, today, monday, todayMinutes) {
  const todayKey = activityDay(today);
  const earlier = [...byDay.keys()].filter(key => key < todayKey).sort();
  if (!earlier.length) return 'Kul att du har kommit igång!';
  const last = new Date(earlier.at(-1) + 'T12:00:00');
  if ((today - last) / 86400000 >= 14) return 'Kul att du är igång igen!';
  const before = new Set();
  for (const version of db.versions || [])
    for (const other of version.logs || [])
      if (other !== log) for (const entry of other.session || []) if (entry.done) before.add(entry.id);
  for (const entry of db.exerciseActivity || []) if (!log?.at || entry.at < log.at) before.add(entry.id);
  const fresh = ids.filter(id => !before.has(id)).length;
  const words = ['', 'en', 'två', 'tre', 'fyra', 'fem', 'sex'];
  if (fresh >= 2) return `I dag testade du ${words[fresh] || fresh} nya övningar.`;
  // No week line or numbers here (Elin 2026-12-20): the summary is about today.
  const kinds = new Set(exercises.map(exercise => exercise.category));
  if ((kinds.has('strength') || kinds.has('power')) && kinds.has('mobility'))
    return 'Du har fått in både styrka och rörlighet i din träning.';
  return '';
}

function showPassSummary(pass) {
  const log = active?.logs?.[active.logs.length - 1];
  const ids = [
    ...new Set((log?.session || []).filter(entry => entry.done && !entry.skip).map(entry => entry.id))
  ].filter(id => get(id));
  active = null;
  const exercises = ids.map(get);
  const primary = [...new Set(exercises.flatMap(exercise => exercise.primary))];
  // A pass of only mobility exercises (Elin 2026-12-21): only main areas; the muscle map came back 2026-12-25.
  const onlyMobility = exercises.length > 0 && exercises.every(exercise => exercise.category === 'mobility');
  const secondary = onlyMobility
    ? []
    : [...new Set(exercises.flatMap(exercise => exercise.secondary))]
        .filter(name => !primary.includes(name))
        .slice(0, 4);
  const byDay = trainingByDay();
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const todayMinutes = Math.round((byDay.get(activityDay(today))?.seconds || 0) / 60);
  const praise = summaryPraise(log, ids, exercises, byDay, today, monday, todayMinutes);
  const groupWord = { 'Övre rygg': 'Rygg', Ben: 'Ben' };
  // The groups most exercises worked, most first.
  const groupCount = {};
  for (const exercise of exercises.filter(exercise => exercise.category !== 'mobility'))
    for (const name of new Set(exercise.primary.map(name => groupWord[name] || name.replace(/ \(.*\)$/, ''))))
      groupCount[name] = (groupCount[name] || 0) + 1;
  const trainedNames = Object.entries(groupCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => (typeof groupNames !== 'undefined' && groupNames[name]) || name.toLowerCase());
  const mobilityNames = primary.map(name => name.replace(/ \(.*\)$/, '').toLowerCase());
  const listWords = list => (list.length > 1 ? list.slice(0, -1).join(', ') + ' och ' + list.at(-1) : list[0]);
  const trainedLine = onlyMobility
    ? `I dag har du tränat rörlighet för ${listWords(mobilityNames)}.`
    : trainedNames.length
    ? `I dag har du framför allt tränat ${
        trainedNames.length > 1 ? trainedNames.slice(0, -1).join(', ') + ' och ' + trainedNames.at(-1) : trainedNames[0]
      }.`
    : '';
  app.innerHTML = `<section class="pass-summary" aria-labelledby="pass-summary-title">
    <div class="pass-summary-top">
      <div class="pass-summary-check" aria-hidden="true">✓</div>
      <h1 id="pass-summary-title">Härligt, du är klar!</h1>
      <p>${esc(pass.name)} är registrerat${ids.length ? ` · ${ids.length} ${ids.length === 1 ? 'övning' : 'övningar'}` : ''}.</p>
      ${trainedLine ? `<p class="pass-summary-trained">${esc(trainedLine)}</p>` : ''}
      ${praise ? `<p class="pass-summary-praise">${esc(praise)}</p>` : ''}
      ${ids.length ? `<div class="pass-summary-map">${muscleMap(ids)}</div>` : ''}
    </div>
    ${
      primary.length
        ? `<h2>${onlyMobility ? 'Det här fick röra på sig' : 'Det här fick jobba i passet'}</h2><p class="pass-summary-chips">${primary
            .map(name => `<span>${esc(name)}</span>`)
            .join('')}${secondary.map(name => `<span class="secondary">${esc(name)}</span>`).join('')}</p>`
        : ''
    }
    ${typeof installBanner === 'function' ? installBanner() : ''}
    <button class="pass-summary-home" onclick="home();setTimeout(()=>showNeedMap(true),80)">Se min träning</button>
  </section>`;
  window.scrollTo(0, 0);
}
