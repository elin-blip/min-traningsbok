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
        morningSwing,
        bandPosture,
        wholeBodyStretch,
        ...Object.values(officeResets),
        ...activeLifePasses,
        ...additionalPasses
      ].find(item => item.id === version.pass);
      for (const [index, log] of version.logs.entries()) {
        records.push({
          edit: `'${name}','log',${version.id},${index}`,
          profile: trainingProfiles[name].name,
          pid: name,
          // Every pass links to the version that was done (switching profile if needed).
          open: version.id,
          kind: 'Pass',
          title:
            planChanges[version.pass]?.name ||
            pass?.name ||
            [...(isActiveLife ? ownShared.ownPasses : db.ownPasses || []), ...(source.ownPasses || [])].find(
              own => own.id === version.pass
            )?.name ||
            version.pass,
          date: log.date,
          rating: log.rating,
          extra: routineExtraText(log),
          friend: log.withFriend === true,
          note: log.note,
          time: log.at || log.date
        });
      }
    }
    // Single exercises: only those ticked outside a pass (the library). Ticks inside a
    // pass that has not been ended are not shown (Elin 2026-12-15). Several on one day
    // are grouped under one row that can be expanded.
    const byDay = new Map();
    for (const [index, entry] of (source.exerciseActivity || []).entries()) {
      const exercise = recommendationBank.get(entry.id);
      if (!exercise || !isLibraryActivity(entry)) continue;
      const day = activityDay(entry.at);
      if (!byDay.has(day)) byDay.set(day, []);
      byDay.get(day).push({
        edit: `'${name}','exercise',${index},0`,
        exercise: entry.id,
        title: exerciseTitle(exercise).title,
        time: entry.at
      });
    }
    for (const [day, items] of byDay) {
      items.sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
      const last = items[items.length - 1];
      records.push(
        items.length === 1
          ? { ...items[0], profile: trainingProfiles[name].name, pid: name, kind: 'Övning', date: day }
          : {
              group: items,
              profile: trainingProfiles[name].name,
              pid: name,
              kind: 'Övning',
              title: items.length + ' övningar',
              date: day,
              time: last.time
            }
      );
    }
    for (const [index, entry] of (source.manualActivity || []).entries())
      records.push({
        manual: `'${name}',${index}`,
        profile: trainingProfiles[name].name,
        pid: name,
        kind: 'Egen',
        title: entry.note || 'Egen träning',
        date: activityDay(entry.at),
        minutes: entry.minutes,
        time: entry.at
      });
  }
  records.sort((a, b) => Date.parse(b.time) - Date.parse(a.time));
  const shown = records.slice(0, historyShown);
  return `<details class="shared-history"${historyOpen ? ' open' : ''} ontoggle="historyOpen=this.open"><summary>Träningshistorik</summary>
    ${
      records.length
        ? `<ul>${shown
            .map(
              item => item.group ? historyGroupRow(item) : `<li><div class="record-text"><span class="record-kind kind-${item.kind === 'Pass' ? 'pass' : item.kind === 'Egen' ? 'own' : 'exercise'}" data-p="${item.pid}" title="${esc(item.profile)}"><span class="visually-hidden">${esc(item.profile)}: </span>${esc(item.kind)}</span>${
        item.open ? `<button class="record-title" onclick="openHistoryPass('${item.pid}',${item.open})">${esc(item.title)}</button>` : item.exercise ? `<button class="record-title" onclick="openLibraryFromHome('${item.exercise}')">${esc(item.title)}</button>` : `<strong>${esc(item.title)}</strong>`
      }${item.friend ? friendIcon : ''}
      <small>${esc(item.date)}${item.minutes ? ' · ' + esc(item.minutes) + ' min' : ''}${item.extra ? ' · ' + esc(item.extra) : ''}</small>
      ${item.note ? `<small>${esc(item.note)}</small>` : ''}</div>
      <button class="library-link record-edit" onclick="${item.manual ? `editManualActivity(${item.manual})` : `editHistoryRecord(${item.edit})`}">Redigera</button></li>`
            )
            .join('')}</ul>${
            records.length > shown.length
              ? `<button class="library-link history-more" onclick="historyShown+=10;home();document.querySelector('.shared-history').scrollIntoView()">Visa fler (${records.length - shown.length} till)</button>`
              : ''
          }`
        : '<small>Här visas mina registrerade pass och övningar jag har bockat av, oavsett profil.</small>'
    }
  </details>`;
}

// Two people: shown after the title of a pass trained with a friend.
const friendIcon =
  '<span class="friend-icon" title="Tränade med en vän" aria-label="med en vän"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9" r="2.6"/><path d="M15.8 14.2c2.3-.3 4.2 1.2 4.7 4.3"/></svg></span>';
// A ticked single exercise counts in the history only when it was done outside a pass
// (versionId empty). Ticks in a pass are saved into the pass's log when it is ended.
function isLibraryActivity(entry) {
  return entry.versionId === undefined || entry.versionId === null;
}
function historyGroupRow(item) {
  return `<li class="record-group"><details><summary class="record-text"><span class="record-kind kind-exercise" data-p="${item.pid}" title="${esc(item.profile)}">Övning</span><strong class="record-title">${esc(item.title)}</strong><small>${esc(item.date)}</small></summary><ul>${item.group
    .map(
      entry => `<li><button class="record-title" onclick="openLibraryFromHome('${entry.exercise}')">${esc(entry.title)}</button><button class="library-link record-edit" onclick="editHistoryRecord(${entry.edit})">Redigera</button></li>`
    )
    .join('')}</ul></details></li>`;
}
let historyShown = 5;
let historyOpen = true;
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

// Exercise names in the history in Swedish (Elin 2026-12-19).
function historyExerciseName(id) {
  const exercise = recommendationBank.get(id) || get(id);
  return exercise ? exerciseTitle(exercise).title : '';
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
    : historyExerciseName(found.entry.id) || 'Övning';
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
    document.getElementById('record-friend').checked = found.log.withFriend === true;
    const friendLabel = document.querySelector('.record-friend');
    if (friendLabel && !friendLabel.querySelector('.friend-icon')) friendLabel.insertAdjacentHTML('beforeend', friendIcon);
    document.getElementById('record-exercises').innerHTML = (found.log.session || [])
      .map(
        entry =>
          `<label><input type="checkbox" ${entry.done && !entry.skip ? 'checked' : ''}> ${esc(
            historyExerciseName(entry.id) || entry.id
          )}</label>`
      )
      .join('');
  }
  document.getElementById('record-editor').showModal();
  // Do not open the date picker by itself: only when the date is tapped.
  if (document.activeElement?.type === 'date') document.activeElement.blur();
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
      withFriend: document.getElementById('record-friend').checked || undefined,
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

let statsMode = 'week';
let statsOffset = 0;
const workoutWeekDates = new Intl.DateTimeFormat('sv-SE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});
const workoutWeekDay = new Intl.DateTimeFormat('sv-SE', { weekday: 'short' });
const workoutMonthName = new Intl.DateTimeFormat('sv-SE', { month: 'long', year: 'numeric' });
const workoutMonthShort = new Intl.DateTimeFormat('sv-SE', { month: 'short' });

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
    morningSwing,
        bandPosture,
        wholeBodyStretch,
    ...Object.values(officeResets)
  ].find(pass => pass.id === passId) || (typeof findOwnPass === 'function' ? findOwnPass(passId) : null);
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

// A warm-up or cool-down exercise saved as part of a pass.
function routineExtraSeconds(extra) {
  return (
    passTimeModel(extra.pass)?.each[extra.id] ||
    typicalExerciseSeconds(recommendationBank.get(extra.id)?.category)
  );
}
// "med uppvärmning" etc. for a pass in the history.
function routineExtraText(log) {
  const kinds = new Set((log.extras || []).map(extra => extra.kind));
  if (kinds.has('warmup') && kinds.has('cooldown')) return 'med upp- och nedvarvning';
  if (kinds.has('warmup')) return 'med uppvärmning';
  if (kinds.has('cooldown')) return 'med nedvarvning';
  return '';
}

// Estimated minutes per day for all registrations, plus counts per day.
function trainingByDay() {
  const days = new Map();
  let owner = '';
  const add = (day, seconds, kind) => {
    const item = days.get(day) || { seconds: 0, passes: 0, exercises: 0, manual: 0, byProfile: {} };
    item.seconds += seconds;
    item.byProfile[owner] = (item.byProfile[owner] || 0) + seconds;
    item[kind]++;
    days.set(day, item);
  };
  for (const [name, source] of Object.entries(historyByProfile())) {
    owner = name;
    for (const version of source.versions)
      for (const log of version.logs)
        add(
          log.date,
          estimatedLogSeconds(version.pass, log) +
            (log.extras || []).reduce((sum, extra) => sum + routineExtraSeconds(extra), 0),
          'passes'
        );
    for (const entry of source.exerciseActivity || [])
      if (recommendationBank.has(entry.id) && isLibraryActivity(entry))
        add(activityDay(entry.at), estimatedExerciseSeconds(entry, source.versions), 'exercises');
    for (const entry of source.manualActivity || [])
      add(activityDay(entry.at), entry.minutes * 60, 'manual');
  }
  return days;
}

function isoWeek(date) {
  const day = new Date(date);
  day.setDate(day.getDate() + 3 - ((day.getDay() + 6) % 7));
  const firstThursday = new Date(day.getFullYear(), 0, 4);
  return 1 + Math.round(((day - firstThursday) / 86400000 - 3 + ((firstThursday.getDay() + 6) % 7)) / 7);
}

// The period shown: a week (bars per day) or a month (bars per week).
function statsPeriod(offset = statsOffset) {
  const start = new Date();
  start.setHours(12, 0, 0, 0);
  if (statsMode === 'week') {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + 7 * offset);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start, end, label: workoutWeekDates.formatRange(start, end) };
  }
  if (statsMode === 'year') {
    const year = start.getFullYear() + offset;
    return {
      start: new Date(year, 0, 1, 12),
      end: new Date(year, 11, 31, 12),
      label: String(year)
    };
  }
  start.setDate(1);
  start.setMonth(start.getMonth() + offset);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 0, 12);
  const label = workoutMonthName.format(start);
  return { start, end, label: label[0].toUpperCase() + label.slice(1) };
}

// Year bars hold a month each, so long totals are shown in hours.
// Values carry their unit so the bars read at a glance (Elin 2026-12-24).
function barValue(minutes) {
  if (statsMode === 'year') return minutes >= 60 ? Math.round(minutes / 60) + ' h' : '<1 h';
  return minutes + '<small> min</small>';
}
function minutesText(minutes) {
  if (minutes < 60) return minutes + ' min';
  const rest = minutes % 60;
  return Math.floor(minutes / 60) + ' h' + (rest ? ' ' + rest + ' min' : '');
}

// Each bar is split by profile, in the profile's colour.
function barSegments(bar) {
  if (!bar.seconds) return '';
  return Object.keys(trainingProfiles)
    .filter(name => bar.byProfile[name])
    .map(
      name =>
        `<i data-p="${name}" style="height:${((100 * bar.byProfile[name]) / bar.seconds).toFixed(1)}%"></i>`
    )
    .join('');
}
// Text under the chart (Elin 2026-12-15): average minutes per day and the number of days
// with training in the period. The average counts the days that have passed, from the
// first registration on.
function statsSummary(byDay, start, end, first) {
  const today = activityDay(Date.now());
  let days = 0;
  let trained = 0;
  let seconds = 0;
  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    const day = activityDay(date);
    const item = byDay.get(day);
    if (day >= first && day <= today) days++;
    if (item?.seconds) {
      trained++;
      seconds += item.seconds;
    }
  }
  const average = days ? Math.round(seconds / 60 / days) : 0;
  // Simplified (Elin 2026-12-24): only days and total, no averages.
  void average;
  return `${trained} ${trained === 1 ? 'träningsdag' : 'träningsdagar'} · ${minutesText(Math.round(seconds / 60))} totalt`;
}
function workoutStats() {
  const byDay = trainingByDay();
  const { start, end, label } = statsPeriod();
  const bars = [];
  for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
    const item = byDay.get(activityDay(date));
    const key =
      statsMode === 'week'
        ? activityDay(date)
        : statsMode === 'year'
          ? workoutMonthShort.format(date).replace('.', '').slice(0, 3)
          : 'v ' + isoWeek(date);
    let bar = bars.find(entry => entry.key === key);
    if (!bar) {
      bar = {
        key,
        start: activityDay(date),
        label: statsMode === 'week' ? workoutWeekDay.format(date) : key,
        seconds: 0,
        passes: 0,
        exercises: 0,
        manual: 0,
        byProfile: {}
      };
      bars.push(bar);
    }
    if (item) {
      bar.seconds += item.seconds;
      bar.passes += item.passes;
      bar.exercises += item.exercises;
      bar.manual += item.manual;
      for (const [name, seconds] of Object.entries(item.byProfile))
        bar.byProfile[name] = (bar.byProfile[name] || 0) + seconds;
    }
  }
  const minutes = bars.map(bar => Math.round(bar.seconds / 60));
  const max = Math.max(1, ...minutes);
  // Average over the days/weeks/months that have started (not future ones),
  // counted from the one with the first registration.
  const today = activityDay(Date.now());
  const first = [...byDay.keys()].sort()[0] || today;
  const firstIndex = Math.max(0, bars.findLastIndex(bar => bar.start <= first));
  const elapsed = minutes.filter(
    (_, index) => index >= firstIndex && bars[index].start <= today
  );
  const average = elapsed.length
    ? Math.round(elapsed.reduce((sum, value) => sum + value, 0) / elapsed.length)
    : 0;
  const unit = { week: 'dag', month: 'vecka', year: 'månad' }[statsMode];
  // No average line any more (Elin 2026-12-24); kept for a possible return.
  const averageLine = average
    ? `<i class="avg-line" style="bottom:${((100 * average) / max).toFixed(1)}%"></i>`
    : '';
  // The line is named once, at its right end.
  const averageLabel = average
    ? `<em class="avg-label" style="bottom:${((100 * average) / max).toFixed(1)}%">snitt ${minutesText(average)}${unit === 'dag' ? '' : '/' + unit}</em>`
    : '';
  const total = minutes.reduce((sum, value) => sum + value, 0);
  const passCount = bars.reduce((sum, bar) => sum + bar.passes, 0);
  const exerciseCount = bars.reduce((sum, bar) => sum + bar.exercises, 0);
  const manualCount = bars.reduce((sum, bar) => sum + bar.manual, 0);
  const firstDay = [...byDay.keys()].sort()[0];
  return {
    label,
    canGoBack: Boolean(firstDay) && activityDay(start) > firstDay,
    chart: `<ul class="week-days${statsMode === 'year' ? ' year-bars' : ''}" style="grid-template-columns:repeat(${bars.length},minmax(0,1fr))">${bars
      .map(
        (bar, index) => `<li><div class="week-day-bar"><span aria-hidden="true" style="height:${(100 * minutes[index]) / max}%">${barSegments(bar)}</span>${minutes[index] ? `<strong class="bar-value" style="bottom:${(100 * minutes[index]) / max}%">${barValue(minutes[index])}</strong>` : ''}</div>
        <small class="week-day-label">${esc(bar.label)}</small></li>`
      )
      .join('')}</ul><small class="week-total">${statsSummary(byDay, start, end, first)}</small>`
  };
}

// "Mina muskler" (roadmap step 6, Elin 2026-12-19): a need map. Each muscle
// region goes from green (just trained) through yellow to red (time to train
// again), weighted by the profile's focus (`weights` in trainingProfiles), so a
// profile's main groups turn red first and groups outside its focus get no
// colour. Full red after 10 days of rest. Counts strength and other main work
// from passes and the library in every profile (warm-ups do not count). Under
// the map: the recommended next pass, as a link, with the red groups it trains.
// Hidden for users with no history.
const needColours = [
  [0, [112, 193, 140]],
  [0.5, [242, 201, 76]],
  [1, [226, 92, 72]]
];
// One colour in growing strength instead of green → red, so the map reads as
// "passar härnäst" rather than a warning (Elin 2026-12-24). The hue is set in
// CSS (--need-hue): the profile colour.
function needColour(value) {
  const share = Math.max(0, Math.min(1, value));
  // Profile colour = kan vänta, light yellow = passar härnäst (Elin 2026-12-24).
  // The waiting end is the profile colour toned down, so trained and untrained
  // differ clearly (Elin 2026-12-24).
  return `color-mix(in srgb, #f6e08a ${Math.round(share * 100)}%, color-mix(in srgb, var(--need-hue) 85%, transparent))`;
}
// Mina muskler starts open the first time there is history, then remembers the
// user's last choice (Elin 2026-12-20).
function needPanelOpen() {
  try {
    return localStorage.getItem('min-traningsbok-need-open') !== '0';
  } catch (e) {
    return true;
  }
}
function rememberNeedPanel(panel) {
  try {
    localStorage.setItem('min-traningsbok-need-open', panel.open ? '1' : '0');
  } catch (e) {}
}

// Link from the reason in Mitt nästa pass down to the map (Elin 2026-12-20).
function hasTrainingHistory() {
  return Object.values(historyByProfile()).some(
    data => data.versions?.some(version => version.logs?.length) || data.exerciseActivity?.length
  );
}
function showNeedMap(justSaved) {
  const panel = document.querySelector('.need-panel');
  const stats = document.querySelector('.weekly-history');
  if (panel) panel.open = true;
  if (stats) stats.open = true;
  const target = (justSaved === true && stats) || panel;
  if (!target) return;
  // Right after a finished pass: land on the statistics with the map below,
  // and say that both now include it (Elin 2026-12-24).
  if (justSaved === true && !document.querySelector('.need-updated')) {
    const note = document.createElement('p');
    note.className = 'need-updated';
    note.textContent = '✓ Passet är registrerat. Statistiken och kartan visar nu även dagens träning.';
    // Above the heading, so it is the first thing seen (Elin 2026-12-27).
    target.insertAdjacentElement('beforebegin', note);
  }
  (document.querySelector('.need-updated') || target).scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

function muscleNeedMap(nextPass) {
  const started = Object.values(historyByProfile()).some(
    data =>
      data.versions?.some(version => version.logs?.length) || data.exerciseActivity?.length
  );
  if (!started) return '';
  const now = Date.now();
  const day = 86400000;
  const groupName = label => (label === 'Övre rygg' ? 'Rygg' : label.replace(/ \(.*\)$/, ''));
  const weights = trainingProfiles[profile].weights;
  const heaviest = Math.max(...Object.values(weights));
  // Colour = muscleNeeds() in suggestions.js, the same number the next-pass
  // suggestion uses: how far behind the target group's goal over four weeks,
  // lowered by how much the muscle was just worked (Elin 2026-12-19).
  const { need: groupNeed } = muscleNeeds(now);
  const regions = Object.entries(muscleRegions);
  const highlights = regions
    .map(([region, groups], index) => {
      const weight = Math.max(0, ...groups.map(label => weights[groupName(label)] || 0)) / heaviest;
      if (weight < 0.3) return '';
      const values = groups.map(groupName).filter(group => group in groupNeed).map(group => groupNeed[group]);
      if (!values.length) return '';
      const row = (index / (regions.length - 1)) * 100;
      return `<span class="muscle-region need" style="--mask-row:${row}%;background:${needColour(
        Math.max(...values)
      )}"></span>`;
    })
    .join('');
  const picture = artworkMarkup(muscleMapAsset + '.png', '', muscleMapAsset + '-mask.png');
  // "Fokus i Balance: ryggen, sätet och bålen blir röda först." (Elin 2026-12-19)
  const focus = Object.entries(weights)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([group]) => group.toLowerCase());
  // The target group's passes a week, which sets how fast the colours turn (Elin 2026-12-19).
  const perWeek = trainingProfiles[profile].weeklyPasses || 2;
  const goal = Number.isInteger(perWeek) ? String(perWeek) : `${Math.floor(perWeek)}–${Math.ceil(perWeek)}`;
  const focusLine = `Vald profil, ${trainingProfiles[profile].name}: Fokuserar på ${focus.slice(0, -1).join(', ')} och ${focus.at(-1)}. Utgår från ${goal} pass i veckan.`;
  let next = '';
  if (nextPass) {
    // The pass's own focus: the muscle groups most of its exercises train
    // (primary 1, secondary 0.3, weighted by sets), up to three (Elin 2026-12-19).
    const score = {};
    for (const id of latest(nextPass).ids) {
      const exercise = get(id);
      if (!exercise || exercise.category === 'mobility') continue;
      const sets = Math.sqrt(plannedExposure(nextPass, latest(nextPass), exercise) || 1);
      const primary = [...new Set(exercise.primary.map(groupName))];
      for (const group of primary) score[group] = (score[group] || 0) + sets;
      for (const group of new Set(exercise.secondary.map(groupName)))
        if (!primary.includes(group)) score[group] = (score[group] || 0) + 0.3 * sets;
    }
    const ranked = Object.entries(score)
      .filter(([group]) => groupNames[group])
      .sort((a, b) => b[1] - a[1]);
    const top = ranked[0]?.[1] || 0;
    const list = items =>
      items.length > 1 ? items.slice(0, -1).join(', ') + ' och ' + items.at(-1) : items[0] || '';
    // Full body: both upper-body and lower-body groups among the main ones.
    const upper = ['Rygg', 'Bröst', 'Axlar', 'Armar'];
    const lower = ['Säte', 'Framsida lår', 'Baksida lår', 'Ben', 'Vader'];
    const main = ranked.filter(([, value]) => value >= 1);
    const fullBody =
      main.some(([group]) => upper.includes(group)) &&
      main.some(([group]) => lower.includes(group)) &&
      main.length >= 4;
    let trains = [];
    if (fullBody) {
      const lead = ranked.filter(([, value]) => value >= top * 0.75).slice(0, 2);
      const rest = ranked[lead.length]?.[1] || 0;
      trains = [
        'hela kroppen' +
          (lead.length <= 2 && top >= 1.4 * rest
            ? ', mest ' + list(lead.map(([group]) => groupNames[group]))
            : '')
      ];
    } else {
      const parts = ranked
        .filter(([, value]) => value >= top * 0.6)
        .slice(0, 3)
        .map(([group]) => groupNames[group]);
      if (parts.length) trains = [list(parts)];
    }
    next = `<p class="need-next">Nästa pass: <button class="library-link" onclick="openPass(${latest(nextPass).id})">${esc(nextPass.name)}</button>${
      trains.length ? `, fokuserar på ${esc(trains[0])}` : ''
    }.</p>`;
  }
  return `<details class="need-panel" open><summary>Min muskelkarta</summary>
    <p class="need-focus">Kartan visar vilka muskelgrupper som kan prioriteras utifrån din träningsprofil och tidigare träning.</p>
    <div class="need-map"><div class="muscle-map" role="img" aria-label="Muskelkarta: starkare färg passar att träna härnäst" style="--mask-height:${regions.length * 100}%">${picture}${highlights}</div></div>
    <div class="need-legend" aria-hidden="true"><span>Kan vänta</span><i></i><span>Passar att träna härnäst</span></div>
    ${next}
    <details class="need-how"><summary>Så beräknas prioriteringen</summary>
      <p>${esc(focusLine)}</p>
      <p>Prioriteringen jämför din registrerade styrketräning de senaste fyra veckorna med profilens fokus. Det du tränat de senaste dagarna får lägre prioritet.</p>
    </details>
  </details>`;
}

function weeklyWorkoutHistory() {
  return `<details class="weekly-history" open><summary>Träningsstatistik</summary>
    <div class="stats-mode" role="group" aria-label="Visa per">
      <button id="stats-week" onclick="setStatsMode('week')" aria-pressed="${statsMode === 'week'}">Vecka</button>
      <button id="stats-month" onclick="setStatsMode('month')" aria-pressed="${statsMode === 'month'}">Månad</button>
      <button id="stats-year" onclick="setStatsMode('year')" aria-pressed="${statsMode === 'year'}">År</button>
    </div>
    <div id="workout-stats">${workoutStatsBody()}</div>
  </details>`;
}

function workoutStatsBody() {
  const stats = workoutStats();
  return `<div class="week-nav">
      <button onclick="changeWorkoutWeek(-1)" aria-label="${{ week: 'Föregående vecka', month: 'Föregående månad', year: 'Föregående år' }[statsMode]}" ${stats.canGoBack ? '' : 'disabled'}>‹</button>
      <small aria-live="polite">${esc(stats.label)}</small>
      <button onclick="changeWorkoutWeek(1)" aria-label="${{ week: 'Nästa vecka', month: 'Nästa månad', year: 'Nästa år' }[statsMode]}" ${statsOffset === 0 ? 'disabled' : ''}>›</button>
    </div>
    ${stats.chart}`;
}

function renderWorkoutStats() {
  document.getElementById('workout-stats').innerHTML = workoutStatsBody();
  document.getElementById('stats-week').setAttribute('aria-pressed', statsMode === 'week');
  document.getElementById('stats-month').setAttribute('aria-pressed', statsMode === 'month');
  document.getElementById('stats-year').setAttribute('aria-pressed', statsMode === 'year');
}

function setStatsMode(mode) {
  if (mode === statsMode) return;
  statsMode = mode;
  statsOffset = 0;
  renderWorkoutStats();
}

function changeWorkoutWeek(step) {
  if (step < 0 && !workoutStats().canGoBack) return;
  statsOffset = Math.min(0, statsOffset + step);
  renderWorkoutStats();
}

let manualEdit = null;

// Add (no arguments) or edit training done outside the app: date, minutes, comment.
function editManualActivity(profileName, index) {
  const entry =
    profileName === undefined ? null : historyByProfile()[profileName]?.manualActivity?.[index];
  manualEdit = entry ? { profileName, index } : null;
  document.getElementById('manual-editor-title').textContent = entry
    ? 'Redigera egen träning'
    : 'Registrera egen träning';
  document.getElementById('manual-date').value = activityDay(entry ? entry.at : Date.now());
  document.getElementById('manual-date').max = activityDay(Date.now());
  document.getElementById('manual-minutes').value = entry ? entry.minutes : '';
  document.getElementById('manual-note').value = entry?.note || '';
  document.getElementById('manual-delete').hidden = !entry;
  document.getElementById('manual-editor').showModal();
  // Do not open the date picker by itself: only when the date is tapped.
  if (document.activeElement?.type === 'date') document.activeElement.blur();
}

function writeManualActivity(change) {
  const bundle = historyByProfile();
  const name = manualEdit ? manualEdit.profileName : profile;
  const data = bundle[name];
  data.manualActivity = change([...(data.manualActivity || [])]);
  data.historyRevision = (data.historyRevision ?? 0) + 1;
  try {
    writeHistoryBundle(bundle);
    storage = true;
  } catch (e) {
    alert('Det gick inte att spara.');
    return;
  }
  document.getElementById('manual-editor').close();
  manualEdit = null;
  home();
}

function saveManualActivity(event) {
  event.preventDefault();
  const day = document.getElementById('manual-date').value;
  const minutes = Math.round(Number(document.getElementById('manual-minutes').value));
  if (!day || !(minutes > 0)) return;
  const old = manualEdit && historyByProfile()[manualEdit.profileName].manualActivity[manualEdit.index];
  const entry = {
    at: old ? moveToDay(old.at, day) : moveToDay(new Date().toISOString(), day),
    minutes: Math.min(minutes, 600),
    note: document.getElementById('manual-note').value.trim().slice(0, 200)
  };
  const index = manualEdit?.index;
  writeManualActivity(list => {
    if (index === undefined) list.push(entry);
    else list[index] = entry;
    return list;
  });
}

function deleteManualActivity() {
  if (!manualEdit || !confirm('Ta bort den här träningen?')) return;
  const index = manualEdit.index;
  writeManualActivity(list => list.filter((_, i) => i !== index));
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
    ...(log.withFriend === true ? { withFriend: true } : {}),
    session: (Array.isArray(log.session) ? log.session : []).map(cleanBackupEntry).filter(Boolean),
    ...(Array.isArray(log.extras) && log.extras.length
      ? {
          extras: log.extras.filter(
            extra =>
              extra &&
              recommendationBank.has(extra.id) &&
              Number.isFinite(Date.parse(extra.at)) &&
              ['warmup', 'cooldown'].includes(extra.kind) &&
              typeof extra.pass === 'string'
          )
        }
      : {})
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
  // Own exercises first, so their ids count as known below (step 8).
  const ownExercises = (Array.isArray(incoming?.ownExercises) ? incoming.ownExercises : [])
    .filter(own => own && typeof own.id === 'string' && /^X[0-9a-z]{4,14}$/.test(own.id))
    .map(own => ({
      id: own.id,
      name: String(own.name || 'Egen övning').slice(0, 40),
      category: ['strength', 'mobility', 'conditioning'].includes(own.category)
        ? own.category
        : 'strength',
      primary: (Array.isArray(own.primary) ? own.primary : [])
        .filter(item => ownExerciseMuscles.includes(item))
        .slice(0, 9),
      dose: String(own.dose || '').slice(0, 60),
      technique: String(own.technique || '').slice(0, 200),
      ...(typeof own.photo === 'string' &&
      own.photo.startsWith('data:image/') &&
      own.photo.length < 600000
        ? { photo: own.photo }
        : {}),
      ...(own.deleted ? { deleted: true } : {}),
      ...(own.created ? { created: String(own.created) } : {}),
      ...(own.updated ? { updated: String(own.updated) } : {})
    }));
  for (const own of ownExercises) registerOwnExercise(own, false);
  const next = structuredClone(singlePassVersions(current || { versions: [] }));
  for (const own of ownExercises)
    if (!(next.ownExercises || []).some(item => item.id === own.id))
      (next.ownExercises ??= []).push(own);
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
    if (typeof pass !== 'string' || !/^(?:[PU]\d{3}|O[0-9a-z]{4,14})$/.test(pass)) continue;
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
  const manual = new Map(
    (next.manualActivity || []).map(entry => [[entry.at, entry.minutes, entry.note].join('|'), entry])
  );
  for (const old of Array.isArray(incoming.manualActivity) ? incoming.manualActivity : []) {
    const minutes = Math.round(Number(old?.minutes));
    if (!old || Number.isNaN(Date.parse(old.at)) || !(minutes > 0)) continue;
    const entry = {
      at: new Date(old.at).toISOString(),
      minutes: Math.min(minutes, 600),
      note: typeof old.note === 'string' ? old.note.slice(0, 200) : ''
    };
    const identity = [entry.at, entry.minutes, entry.note].join('|');
    if (!manual.has(identity)) manual.set(identity, entry);
  }
  if (manual.size) next.manualActivity = [...manual.values()];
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
  // Own passes (step 8): add the ones not already here, by id.
  for (const own of Array.isArray(incoming.ownPasses) ? incoming.ownPasses : []) {
    if (
      !own ||
      typeof own.id !== 'string' ||
      !/^O[0-9a-z]{4,14}$/.test(own.id) ||
      (next.ownPasses || []).some(item => item.id === own.id)
    )
      continue;
    (next.ownPasses ??= []).push({
      id: own.id,
      name: String(own.name || 'Eget pass').slice(0, 40),
      place: ['Gym', 'Hemma', 'Utomhus'].includes(own.place) ? own.place : 'Gym',
      ids: (Array.isArray(own.ids) ? own.ids : []).filter(id => recommendationBank.has(id)),
      minutes: Math.min(240, Math.max(5, Math.round(Number(own.minutes) || 30))),
      ...(own.deleted ? { deleted: true } : {}),
      ...(own.created ? { created: String(own.created) } : {}),
      ...(own.updated ? { updated: String(own.updated) } : {})
    });
  }
  // Favourite passes: union, keeping the current order first.
  if (Array.isArray(incoming.favoritePasses)) {
    const ids = incoming.favoritePasses.filter(
      id => typeof id === 'string' && /^(?:[PU]\d{3}|O[0-9a-z]{4,14})$/.test(id)
    );
    if (ids.length) next.favoritePasses = [...new Set([...(next.favoritePasses || []), ...ids])];
  }
  // Thumbs: keep the newest opinion per exercise.
  for (const [id, value] of Object.entries(incoming.exerciseThumbs || {})) {
    if (
      !recommendationBank.has(id) ||
      !['up', 'down'].includes(value?.thumb) ||
      Number.isNaN(Date.parse(value.at))
    )
      continue;
    const mine = next.exerciseThumbs?.[id];
    if (!mine || Date.parse(mine.at) < Date.parse(value.at))
      (next.exerciseThumbs ??= {})[id] = { thumb: value.thumb, at: value.at };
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
    document.querySelector('.settings-panel').open = true;
    document.getElementById('history-import-status').textContent = 'Historiken har lagts till.';
  } catch (e) {
    input.value = '';
    document.querySelector('.settings-panel').open = true;
    document.getElementById('history-import-status').textContent =
      'Det gick inte att läsa in filen. Välj en säkerhetskopia från Min Träningsbok.';
  }
}

// "Radera historik och återställ app": the app starts over as on a new phone –
// history, weights, ticks and thumbs are removed, every pass gets the current
// version and hidden exercises are shown again. The profile choice and settings
// stay. A copy is kept first, so "Återställ från …" can undo it.
function clearHistory() {
  if (
    !confirm(
      'Radera all historik och återställ appen? Vikter, bockar och tummar raderas, alla pass får den senaste versionen och dolda övningar visas igen. Gäller alla träningsprofiler.'
    )
  )
    return;
  try {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);
      if (/^min-traningsbok(-[a-z-]+)?-v1$/.test(storageKey))
        data[storageKey] = localStorage.getItem(storageKey);
    }
    if (Object.keys(data).length) {
      const list = JSON.parse(localStorage.getItem(snapshotsKey) || '[]');
      list.unshift({ at: new Date().toISOString(), from: 'reset', data });
      localStorage.setItem(snapshotsKey, JSON.stringify(list.slice(0, 3)));
    }
    for (const storageKey of Object.keys(data)) localStorage.removeItem(storageKey);
    location.reload();
  } catch (e) {
    alert('Appen kunde inte återställas.');
  }
}

// Copies of the saved data taken before app updates (see state.js).
function savedSnapshots() {
  try {
    return JSON.parse(localStorage.getItem(snapshotsKey) || '[]');
  } catch (e) {
    return [];
  }
}
function snapshotRestore() {
  const list = savedSnapshots();
  if (!list.length) return '';
  // Only the latest copy is used (up to three are kept). It guards against a faulty
  // app update or a reset; it lives on this device, so it is not a backup.
  return `<p class="snapshot-restore"><small>Saknas pass efter en uppdatering? <button type="button" class="snapshot-link" onclick="restoreSnapshot(0)">Hämta tillbaka historiken</button></small></p>`;
}
function restoreSnapshot(index) {
  const item = savedSnapshots()[index];
  if (!item) return;
  const status = () => document.getElementById('history-import-status');
  try {
    const current = historyByProfile();
    const merged = {};
    for (const name of Object.keys(trainingProfiles)) {
      const raw = item.data[profileStorageKey(name)];
      const data = raw && JSON.parse(raw);
      if (Array.isArray(data?.versions)) merged[name] = mergeBackupProfile(current[name], data);
    }
    if (!Object.keys(merged).length) return;
    writeHistoryBundle(merged);
    initializeProgramUpdates();
    consolidateStoredPasses();
    home();
    document.querySelector('.settings-panel').open = true;
    status().textContent = 'Historiken från kopian har lagts tillbaka.';
  } catch (e) {
    document.querySelector('.settings-panel').open = true;
    status().textContent = 'Kopian kunde inte läsas in.';
  }
}

// Opening a pass from the history, also in another profile, and coming back
// to the history afterwards. Across profiles the page reloads, so the next
// step is kept in sessionStorage until main.js picks it up (resumeNavigation).
let historyReturn = null;
const navigationKey = 'min-traningsbok-nav';
function openHistoryPass(name, versionId) {
  if (name === profile) {
    historyReturn = { profile };
    openPass(versionId);
    return;
  }
  try {
    sessionStorage.setItem(navigationKey, JSON.stringify({ open: versionId, returnProfile: profile }));
  } catch (e) {}
  switchProfile(name);
}
function scrollToHistory() {
  const history = document.querySelector('.shared-history');
  if (!history) return;
  history.open = true;
  historyOpen = true;
  history.scrollIntoView({ block: 'start' });
}
// "← Min passbank" in a pass: back to the history if the pass was opened there.
function leavePass() {
  if (typeof confirmLeaveSwaps === 'function' && !confirmLeaveSwaps()) return;
  passSwaps = {};
  const back = historyReturn;
  historyReturn = null;
  if (back && back.profile !== profile) {
    try {
      sessionStorage.setItem(navigationKey, JSON.stringify({ history: true }));
    } catch (e) {}
    switchProfile(back.profile);
    return;
  }
  const y = back ? null : passbankReturnY;
  passbankReturnY = null;
  home();
  if (back) scrollToHistory();
  else if (y) [0, 60, 300].forEach(ms => setTimeout(() => window.scrollTo(0, y), ms));
  else window.scrollTo(0, 0);
}
// Back to the same place after leaving the app (Elin 2026-12-21): iPhone may
// reload the app when it has been in the background. The open pass (with
// today's swaps and "Fäll ut alla") and the scroll position are saved when the
// app goes to the background and restored on start, within four hours.
const resumeKey = 'min-traningsbok-resume';
// Nothing is saved until the start-up has restored the last place (main.js).
let resumeReady = false;
function saveResumePoint() {
  if (!resumeReady) return;
  try {
    const inPass = active && !ending && app.querySelector('.pass-main-heading, .swap-view');
    // The exercise library too (Elin 2026-12-21: it jumped out of the library).
    const search = !inPass && document.getElementById('library-search');
    const lib = search
      ? {
          q: search.value,
          chips: [...app.querySelectorAll('.library-chips input:checked')].map(box => box.closest('.library-chips').dataset.filter + '|' + box.value),
          open: [...app.querySelectorAll('details')].map(d => d.open),
          back: typeof libraryReturn !== 'undefined' ? libraryReturn : null
        }
      : null;
    localStorage.setItem(
      resumeKey,
      JSON.stringify({
        at: Date.now(),
        profile,
        pass: inPass ? active.id : null,
        library: lib,
        swaps: inPass && typeof passSwaps !== 'undefined' ? passSwaps : {},
        expandAll: inPass && typeof expandAll !== 'undefined' ? expandAll : false,
        y: app.querySelector('.swap-view') && typeof passScrollY !== 'undefined' ? passScrollY : window.scrollY
      })
    );
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveResumePoint();
});
window.addEventListener('pagehide', saveResumePoint);
// Also kept up to date while the app is used, in case iPhone stops the app
// without a last event (Elin 2026-12-21: it still jumped out of the pass).
let resumeSaveTimer = null;
window.addEventListener('scroll', () => {
  clearTimeout(resumeSaveTimer);
  resumeSaveTimer = setTimeout(saveResumePoint, 400);
}, { passive: true });
new MutationObserver(() => {
  clearTimeout(resumeSaveTimer);
  resumeSaveTimer = setTimeout(saveResumePoint, 400);
}).observe(app, { childList: true });
let resumeDone = false;
function resumeLastPlace() {
  if (resumeDone) return;
  resumeDone = true;
  let point = null;
  try {
    point = JSON.parse(localStorage.getItem(resumeKey) || 'null');
  } catch (e) {}
  if (!point || point.profile !== profile || Date.now() - point.at > 4 * 3600000) return;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (point.pass && db.versions.some(version => version.id === point.pass)) {
    openPass(point.pass);
    if (typeof expandAll !== 'undefined' && point.expandAll) expandAll = true;
    const swaps = point.swaps || {};
    if (Object.keys(swaps).length && typeof passSwaps !== 'undefined') {
      passSwaps = { ...swaps };
      session = session.map(entry =>
        swaps[entry.id] && get(swaps[entry.id]) ? { id: swaps[entry.id], done: false, skip: false } : entry
      );
    }
    render();
  } else if (point.library && typeof library === 'function') {
    const lib = point.library;
    library();
    libraryReturn = lib.back || null;
    const panels = [...app.querySelectorAll('details')];
    if (lib.open && panels.length === lib.open.length) panels.forEach((d, i) => (d.open = lib.open[i]));
    for (const chip of lib.chips || []) {
      const [filter, value] = chip.split('|');
      const box = [...app.querySelectorAll(`.library-chips[data-filter="${filter}"] input`)].find(b => b.value === value);
      if (box) box.checked = true;
    }
    const search = document.getElementById('library-search');
    if (search) search.value = lib.q || '';
    if (lib.q || (lib.chips || []).length) filterLibrary();
  }
  // Pictures load after the first paint, so try again until the page is long enough.
  const y = point.y || 0;
  for (const wait of [60, 300, 800, 1500])
    setTimeout(() => {
      if (Math.abs(window.scrollY - y) > 40) window.scrollTo(0, y);
    }, wait);
}

function resumeNavigation() {
  let next = null;
  try {
    next = JSON.parse(sessionStorage.getItem(navigationKey) || 'null');
    sessionStorage.removeItem(navigationKey);
  } catch (e) {}
  if (!next) return;
  if (next.open && db.versions.some(version => version.id === next.open)) {
    historyReturn = { profile: next.returnProfile };
    openPass(next.open);
  } else if (next.history) {
    // After a reload the browser may restore the old scroll position; scroll a moment later.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    setTimeout(scrollToHistory, 60);
  }
}

// A date in the edit dialogs can never be left empty: if iPhone's "Nollställ"
// clears it, the previous date (or today) comes back.
document.addEventListener('focusin', event => {
  if (event.target.matches?.('input[type="date"]')) event.target.dataset.lastDate = event.target.value;
});
document.addEventListener('input', event => {
  const field = event.target;
  if (!field.matches?.('input[type="date"]') || field.value) return;
  field.value = field.dataset.lastDate || activityDay(new Date());
});
document.addEventListener('change', event => {
  const field = event.target;
  if (field.matches?.('input[type="date"]') && field.value) field.dataset.lastDate = field.value;
});
