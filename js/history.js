function historyByProfile() {
  const result = {};
  for (const name of Object.keys(trainingProfiles)) {
    if (name === profile) {
      result[name] = db;
      continue;
    }
    try {
      const data = JSON.parse(localStorage.getItem(profileStorageKey(name)));
      if (Array.isArray(data?.versions)) result[name] = data;
    } catch (e) {}
  }
  return result;
}

function sharedHistory() {
  const records = [];
  for (const [name, source] of Object.entries(historyByProfile())) {
    for (const version of source.versions) {
      const pass = [
        ...standardPasses,
        ...supportPasses,
        ...Object.values(officeResets),
        ...activeLifePasses,
        ...additionalPasses
      ].find(item => item.id === version.pass);
      for (const [index, log] of version.logs.entries()) {
        records.push({
          edit: `'${name}','log',${version.id},${index}`,
          profile: trainingProfiles[name].name,
          title: planChanges[version.pass]?.name || pass?.name || version.pass,
          date: log.date,
          rating: log.rating,
          note: log.note,
          time: log.at || log.date
        });
      }
    }
    for (const [index, entry] of (source.exerciseActivity || []).entries()) {
      const exercise = recommendationBank.get(entry.id);
      if (exercise)
        records.push({
          edit: `'${name}','exercise',${index},0`,
          profile: trainingProfiles[name].name,
          title: exercise.name,
          date: activityDay(entry.at),
          time: entry.at
        });
    }
  }
  records.sort((a, b) => Date.parse(b.time) - Date.parse(a.time));
  return `<details class="shared-history"><summary>Träningshistorik${records.length ? ' (' + records.length + ')' : ''}</summary>
    ${
      records.length
        ? `<ul>${records
            .slice(0, 30)
            .map(
              item => `<li><strong>${esc(item.title)}</strong>
      <small>${esc(item.date)} · ${esc(item.profile)}${item.rating ? ' · ' + esc(item.rating) + '/5' : ''}</small>
      ${item.note ? `<small>${esc(item.note)}</small>` : ''}
      <button class="library-link record-edit" onclick="editHistoryRecord(${item.edit})">Redigera</button></li>`
            )
            .join('')}</ul>`
        : '<small>Här visas pass du har registrerat och övningar du har bockat av, oavsett profil.</small>'
    }
  </details>`;
}

let recordEdit = null;

function findHistoryRecord(edit) {
  const bundle = historyByProfile();
  const data = bundle[edit?.profileName];
  if (!data) return null;
  if (edit.kind === 'log') {
    const version = data.versions.find(item => item.id === edit.a);
    const log = version?.logs[edit.b];
    return log ? { bundle, data, version, log } : null;
  }
  const entry = (data.exerciseActivity || [])[edit.a];
  return entry ? { bundle, data, entry } : null;
}

// Edit a registration from the training history, in any profile.
function editHistoryRecord(profileName, kind, a, b) {
  recordEdit = { profileName, kind, a, b };
  const found = findHistoryRecord(recordEdit);
  if (!found) return;
  const isLog = kind === 'log';
  const title = isLog
    ? planChanges[found.version.pass]?.name ||
      passes.find(item => item.id === found.version.pass)?.name ||
      'Pass'
    : recommendationBank.get(found.entry.id)?.name || 'Övning';
  document.getElementById('record-edit-context').textContent =
    title + ' · ' + trainingProfiles[profileName].name;
  document.getElementById('record-date').value = isLog
    ? found.log.date
    : activityDay(found.entry.at);
  document.getElementById('record-date').max = activityDay(Date.now());
  document.getElementById('record-pass-fields').hidden = !isLog;
  if (isLog) {
    document.getElementById('record-rating').value = String(found.log.rating || 0);
    document.getElementById('record-note').value = found.log.note || '';
    document.getElementById('record-exercises').innerHTML = (found.log.session || [])
      .map(
        entry =>
          `<label><input type="checkbox" ${entry.done && !entry.skip ? 'checked' : ''}> ${esc(
            recommendationBank.get(entry.id)?.name || entry.id
          )}</label>`
      )
      .join('');
  }
  document.getElementById('record-editor').showModal();
}

// Move a timestamp to another day, keeping the time of day.
function moveToDay(value, day) {
  if (!value) return value;
  const old = new Date(value);
  const moved = new Date(day + 'T12:00:00');
  moved.setHours(old.getHours(), old.getMinutes(), old.getSeconds());
  return moved.toISOString();
}

function writeEditedHistory(found) {
  found.data.historyRevision = (found.data.historyRevision ?? 0) + 1;
  try {
    writeHistoryBundle(found.bundle);
    storage = true;
  } catch (e) {
    alert('Ändringen kunde inte sparas.');
    return false;
  }
  document.getElementById('record-editor').close();
  recordEdit = null;
  home();
  document.querySelector('.shared-history').open = true;
  return true;
}

function saveHistoryRecord(event) {
  event.preventDefault();
  const found = findHistoryRecord(recordEdit);
  const day = document.getElementById('record-date').value;
  if (!found || !day) return;
  if (recordEdit.kind === 'log') {
    const { log } = found;
    const shift = (log.at ? Date.parse(moveToDay(log.at, day)) - Date.parse(log.at) : 0) || 0;
    const boxes = document.querySelectorAll('#record-exercises input');
    const shifted = value => (value && shift ? new Date(Date.parse(value) + shift).toISOString() : value);
    found.version.logs[recordEdit.b] = {
      ...log,
      date: day,
      at: log.at ? moveToDay(log.at, day) : log.at,
      rating: Number(document.getElementById('record-rating').value),
      note: document.getElementById('record-note').value,
      session: (log.session || []).map((entry, i) => {
        const next = { ...entry, at: shifted(entry.at), weightAt: shifted(entry.weightAt) };
        if (boxes[i]?.checked) return { ...next, done: true, skip: false };
        return entry.done && !entry.skip ? { ...next, done: false } : next;
      })
    };
    found.version.logs.sort((x, y) => Date.parse(x.at || x.date) - Date.parse(y.at || y.date));
  } else {
    found.entry.at = moveToDay(found.entry.at, day);
    if (found.entry.weightAt) found.entry.weightAt = moveToDay(found.entry.weightAt, day);
  }
  writeEditedHistory(found);
}

function deleteHistoryRecord() {
  const found = findHistoryRecord(recordEdit);
  if (!found || !confirm('Ta bort den här registreringen från historiken?')) return;
  if (recordEdit.kind === 'log') found.version.logs.splice(recordEdit.b, 1);
  else found.data.exerciseActivity.splice(recordEdit.a, 1);
  writeEditedHistory(found);
}

let workoutWeekOffset = 0;
const workoutWeekDates = new Intl.DateTimeFormat('sv-SE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});
const workoutWeekDay = new Intl.DateTimeFormat('sv-SE', { weekday: 'short' });

const passTimeModels = new Map();

// Estimated seconds per exercise for a pass, from the same model that gives
// the pass its "Ca X min". Works for passes in every training profile.
function passTimeModel(passId) {
  if (passTimeModels.has(passId)) return passTimeModels.get(passId);
  const definition = [
    ...standardPasses,
    ...additionalPasses,
    ...supportPasses,
    ...activeLifePasses,
    ...Object.values(officeResets)
  ].find(pass => pass.id === passId);
  const program = revisedPrograms[passId];
  let model = null;
  if (definition && program) {
    try {
      const timing = defineProgram(definition, program, id => sharedCatalogById.get(id));
      model = { base: timing.baseSeconds, each: timing.exerciseSeconds };
    } catch (e) {}
  }
  if (!model && definition) {
    const minutes =
      definition.minutes || Number(String(definition.duration || '').match(/\d+/)?.[0]) || 0;
    const ids = definition.ids || Object.keys(definition.doses || {});
    if (minutes && ids.length)
      model = {
        base: 0,
        each: Object.fromEntries(ids.map(id => [id, (minutes * 60) / ids.length]))
      };
  }
  passTimeModels.set(passId, model);
  return model;
}

// Estimated training time for a registered pass: only the exercises that were done count.
function estimatedLogSeconds(passId, log) {
  const done = (log.session || []).filter(entry => entry.done && !entry.skip);
  if (!done.length) return 0;
  const model = passTimeModel(passId);
  const known = Object.values(model?.each || {});
  const average = known.length ? known.reduce((sum, value) => sum + value, 0) / known.length : 180;
  return (
    (model?.base || 0) + done.reduce((sum, entry) => sum + (model?.each[entry.id] ?? average), 0)
  );
}

// Estimated seconds for one exercise ticked off outside a registered pass:
// its time in the pass it was ticked in, otherwise its time in any pass.
function estimatedExerciseSeconds(entry, versions) {
  const version = versions.find(item => item.id === entry.versionId);
  const fromPass = version && passTimeModel(version.pass)?.each[entry.id];
  if (fromPass) return fromPass;
  for (const id of Object.keys(revisedPrograms)) {
    const seconds = passTimeModel(id)?.each[entry.id];
    if (seconds) return seconds;
  }
  return typicalExerciseSeconds(recommendationBank.get(entry.id)?.category);
}

// Exercise in no current pass: use the median time of exercises of the same
// type (strength, mobility ...) across all passes.
const typicalSecondsByCategory = new Map();
function typicalExerciseSeconds(category) {
  if (!typicalSecondsByCategory.size) {
    for (const id of Object.keys(revisedPrograms)) {
      for (const [exerciseId, seconds] of Object.entries(passTimeModel(id)?.each || {})) {
        const type = recommendationBank.get(exerciseId)?.category;
        if (!typicalSecondsByCategory.has(type)) typicalSecondsByCategory.set(type, []);
        typicalSecondsByCategory.get(type).push(seconds);
      }
    }
  }
  const values = (typicalSecondsByCategory.get(category) || []).sort((a, b) => a - b);
  return values.length ? values[Math.floor(values.length / 2)] : 180;
}

function workoutWeek() {
  const monday = new Date();
  monday.setHours(12, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) + 7 * workoutWeekOffset);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
  const seconds = new Map(days.map(date => [activityDay(date), 0]));
  let passCount = 0;
  let exerciseCount = 0;
  for (const source of Object.values(historyByProfile())) {
    for (const version of source.versions) {
      for (const log of version.logs) {
        const day = log.date;
        if (!seconds.has(day)) continue;
        seconds.set(day, seconds.get(day) + estimatedLogSeconds(version.pass, log));
        passCount++;
      }
    }
    for (const entry of source.exerciseActivity || []) {
      const day = activityDay(entry.at);
      if (!seconds.has(day) || !recommendationBank.has(entry.id)) continue;
      seconds.set(day, seconds.get(day) + estimatedExerciseSeconds(entry, source.versions));
      exerciseCount++;
    }
  }
  const minutes = new Map([...seconds].map(([day, value]) => [day, Math.round(value / 60)]));
  const max = Math.max(1, ...minutes.values());
  const total = [...minutes.values()].reduce((sum, value) => sum + value, 0);
  return {
    label: workoutWeekDates.formatRange(monday, days[6]),
    chart: `<ul class="week-days">${days
      .map(date => {
        const value = minutes.get(activityDay(date));
        return `<li><strong>${value || ''}</strong><div class="week-day-bar" aria-hidden="true"><span style="height:${(100 * value) / max}%"></span></div>
        <small class="week-day-label">${esc(workoutWeekDay.format(date))}</small></li>`;
      })
      .join('')}</ul><small class="week-total">Ca ${total} min träning den här veckan · ${passCount} pass${
        exerciseCount ? ` · ${exerciseCount} ${exerciseCount === 1 ? 'övningstillfälle' : 'övningstillfällen'}` : ''
      }</small>
      <small class="week-note">Uppskattad tid för allt du bockat av, i pass och som enskilda övningar (övningstillfällen). Saknas pass från en annan enhet eller webbläsare? Spara en säkerhetskopia där och läs in den här. Inget som redan finns sparat skrivs över.</small>`
  };
}

function weeklyWorkoutHistory() {
  const week = workoutWeek();
  return `<details class="weekly-history"><summary>Träningsstatistik</summary>
    <div class="week-nav">
      <button onclick="changeWorkoutWeek(-1)" aria-label="Föregående vecka">‹</button>
      <small id="workout-week-label" aria-live="polite">${esc(week.label)}</small>
      <button id="workout-week-next" onclick="changeWorkoutWeek(1)" aria-label="Nästa vecka" ${workoutWeekOffset === 0 ? 'disabled' : ''}>›</button>
    </div>
    <div id="workout-week-chart">${week.chart}</div>
  </details>`;
}

function changeWorkoutWeek(step) {
  workoutWeekOffset = Math.min(0, workoutWeekOffset + step);
  const week = workoutWeek();
  document.getElementById('workout-week-label').textContent = week.label;
  document.getElementById('workout-week-chart').innerHTML = week.chart;
  document.getElementById('workout-week-next').disabled = workoutWeekOffset === 0;
}

function backup() {
  const bundle = { format: 'min-traningsbok', version: 2, profiles: historyByProfile() };
  const link = document.createElement('a');
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' })
  );
  link.href = url;
  link.download = 'traningshistorik.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function cleanBackupEntry(entry) {
  if (!entry || !recommendationBank.has(entry.id)) return null;
  const weightKg =
    Number.isFinite(entry.weightKg) && entry.weightKg >= 0 && entry.weightKg <= 1000
      ? entry.weightKg
      : undefined;
  const validTime = value =>
    typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : undefined;
  return {
    id: entry.id,
    done: Boolean(entry.done),
    skip: Boolean(entry.skip),
    at: validTime(entry.at),
    weightKg,
    weightAt: weightKg === undefined ? undefined : validTime(entry.weightAt),
    plannedSets: Number.isFinite(entry.plannedSets)
      ? Math.max(1, Math.min(8, entry.plannedSets))
      : undefined
  };
}

function cleanBackupLog(log) {
  if (!log || typeof log.date !== 'string' || !Number.isFinite(Date.parse(log.date))) return null;
  const rating =
    Number.isInteger(log.rating) && log.rating >= 1 && log.rating <= 5 ? log.rating : 0;
  return {
    date: log.date,
    at: typeof log.at === 'string' && Number.isFinite(Date.parse(log.at)) ? log.at : undefined,
    rating,
    note: typeof log.note === 'string' ? log.note : '',
    session: (Array.isArray(log.session) ? log.session : []).map(cleanBackupEntry).filter(Boolean)
  };
}

function mergeBackupLogs(existing, incoming) {
  function signature(log) {
    return JSON.stringify([
      log.date,
      log.at,
      log.rating || 0,
      log.note || '',
      (log.session || []).map(entry => [
        entry.id,
        Boolean(entry.done),
        Boolean(entry.skip),
        entry.at,
        entry.weightKg,
        entry.weightAt
      ])
    ]);
  }
  const occurrences = new Map();
  for (const log of existing) {
    const key = signature(log);
    occurrences.set(key, (occurrences.get(key) || 0) + 1);
  }
  return [
    ...existing,
    ...incoming.filter(log => {
      const key = signature(log);
      const remaining = occurrences.get(key) || 0;
      if (!remaining) return true;
      occurrences.set(key, remaining - 1);
      return false;
    })
  ].sort((a, b) => Date.parse(a.at || a.date) - Date.parse(b.at || b.date));
}

function mergeBackupProfile(current, incoming) {
  const next = structuredClone(singlePassVersions(current || { versions: [] }));
  const importVersions = [];
  for (const old of incoming.versions) {
    if (
      !old ||
      !Number.isSafeInteger(old.id) ||
      !Array.isArray(old.ids) ||
      !Array.isArray(old.logs)
    )
      continue;
    const pass = old.pass || 'P001';
    if (typeof pass !== 'string' || !/^[PU]\d{3}$/.test(pass)) continue;
    importVersions.push({
      id: old.id,
      pass,
      ids: [...new Set(old.ids.filter(id => recommendationBank.has(id)))],
      logs: old.logs.map(cleanBackupLog).filter(Boolean),
      programRevision: old.programRevision === programRevision ? programRevision : undefined,
      appliedProgramRevision:
        old.appliedProgramRevision === programRevision ? programRevision : undefined,
      preservedDefault: Number.isSafeInteger(old.preservedDefault)
        ? old.preservedDefault
        : undefined
    });
  }
  const supplied = singlePassVersions({
    versions: importVersions,
    exerciseActivity: Array.isArray(incoming.exerciseActivity)
      ? incoming.exerciseActivity.filter(entry => entry && recommendationBank.has(entry.id))
      : []
  });
  const renumbered = new Map();
  let nextId = Math.max(0, ...next.versions.map(version => version.id)) + 1;
  for (const old of supplied.versions) {
    let version = next.versions.find(item => item.pass === old.pass);
    if (!version) {
      const id = next.versions.some(item => item.id === old.id) ? nextId++ : old.id;
      nextId = Math.max(nextId, id + 1);
      const { preservedDefault, ...kept } = old;
      version = { ...kept, id, logs: [] };
      next.versions.push(version);
    }
    renumbered.set(old.id, version.id);
    version.logs = mergeBackupLogs(version.logs, old.logs);
  }
  const combined = new Map(
    (next.exerciseActivity || []).map(entry => [
      [entry.id, entry.versionId, entry.at].join('|'),
      entry
    ])
  );
  for (const old of supplied.exerciseActivity) {
    const entry = cleanBackupEntry(old);
    if (!entry?.at) continue;
    const versionId = renumbered.get(old.versionId);
    if (old.versionId !== undefined && versionId === undefined) continue;
    const item = {
      id: entry.id,
      at: entry.at,
      versionId,
      weightKg: entry.weightKg,
      weightAt: entry.weightAt,
      plannedSets: entry.plannedSets
    };
    const identity = [item.id, item.versionId, item.at].join('|');
    if (!combined.has(identity)) combined.set(identity, item);
  }
  next.exerciseActivity = [...combined.values()];
  const archived = Array.isArray(incoming.archived)
    ? incoming.archived.filter(id => recommendationBank.has(id))
    : [];
  if (archived.length) next.archived = [...new Set([...(next.archived || []), ...archived])];
  for (const [id, value] of Object.entries(incoming.libraryTested || {})) {
    if (
      recommendationBank.has(id) &&
      typeof value === 'boolean' &&
      next.libraryTested?.[id] === undefined
    ) {
      (next.libraryTested ??= {})[id] = value;
    }
  }
  return next;
}

function writeHistoryBundle(bundle) {
  const saved = [];
  try {
    for (const [name, data] of Object.entries(bundle)) {
      const storageKey = profileStorageKey(name);
      saved.push([storageKey, localStorage.getItem(storageKey)]);
      localStorage.setItem(storageKey, JSON.stringify(data));
    }
  } catch (error) {
    for (const [storageKey, raw] of saved) {
      if (raw === null) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, raw);
    }
    throw error;
  }
  if (bundle[profile]) db = bundle[profile];
}

async function importHistory(input) {
  const file = input.files[0];
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    const sourceName = file.name
      .match(/^traningshistorik-(female|male|sculpt|performance|active-life)\.json$/i)?.[1]
      ?.toLowerCase();
    const profiles =
      backup?.format === 'min-traningsbok' ? backup.profiles : { [sourceName || profile]: backup };
    const entries = Object.entries(profiles || {});
    if (
      !entries.length ||
      entries.some(
        ([name, data]) => !Object.hasOwn(trainingProfiles, name) || !Array.isArray(data?.versions)
      )
    ) {
      throw Error('Ogiltig historik');
    }
    const current = historyByProfile();
    const merged = Object.fromEntries(
      entries.map(([name, data]) => [name, mergeBackupProfile(current[name], data)])
    );
    writeHistoryBundle(merged);
    initializeProgramUpdates();
    consolidateStoredPasses();
    home();
    document.getElementById('history-import-status').textContent = 'Historiken har lagts till.';
  } catch (e) {
    input.value = '';
    document.getElementById('history-import-status').textContent =
      'Det gick inte att läsa in filen. Välj en säkerhetskopia från Min Träningsbok.';
  }
}

function clearHistory() {
  if (
    !confirm(
      'Radera träningshistorik, vikter och bockar för alla träningsprofiler i den här webbläsaren?'
    )
  )
    return;
  try {
    const cleared = Object.fromEntries(
      Object.entries(historyByProfile()).map(([name, saved]) => {
        const versions = saved.versions.map(version => ({ ...version, logs: [] }));
        const data = { ...saved, versions, historyRevision: (saved.historyRevision ?? 0) + 1 };
        delete data.libraryTested;
        delete data.exerciseActivity;
        return [name, data];
      })
    );
    writeHistoryBundle(cleared);
    storage = true;
    home();
  } catch (e) {
    alert('Träningshistoriken kunde inte raderas.');
  }
}
