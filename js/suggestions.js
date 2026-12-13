const recommendationDay = 86400000;
const recommendationBank = sharedCatalogById;
const warmupIds = new Set(supportPasses.map(pass => pass.id));

function recommendationProfiles() {
  return Object.values(historyByProfile());
}

function recommendationActivity(now) {
  const since = now - 28 * recommendationDay;
  const distinct = new Map();
  function add(id, date, effort, sets = 1) {
    const time = Date.parse(date);
    if (!(time >= since && time <= now) || !recommendationBank.has(id)) return;
    const dayKey = id + '|' + activityDay(time);
    const previous = distinct.get(dayKey);
    if (
      !previous ||
      effort > previous.effort ||
      (effort === previous.effort && time > previous.time)
    ) {
      distinct.set(dayKey, { id, time, effort, sets: Math.min(8, Math.max(1, Number(sets) || 1)) });
    }
  }

  for (const source of recommendationProfiles()) {
    const warmupVersions = new Set(
      source.versions.filter(version => warmupIds.has(version.pass)).map(version => version.id)
    );
    for (const entry of source.exerciseActivity || []) {
      add(entry.id, entry.at, warmupVersions.has(entry.versionId) ? 0.25 : 1, entry.plannedSets);
    }
    for (const version of source.versions) {
      const effort = warmupVersions.has(version.id) ? 0.25 : 1;
      for (const log of version.logs) {
        const timestamp = log.at || log.date + 'T00:00:00';
        for (const entry of log.session || []) {
          if (entry.done && !entry.skip)
            add(entry.id, entry.at || timestamp, effort, entry.plannedSets);
        }
      }
    }
  }
  return [...distinct.values()];
}

function suggestedPasses() {
  const { weights: target, practice: practiceGoals } = trainingProfiles[profile];
  const normalize = labels => [
    ...new Set(
      labels.flatMap(label => {
        if (label === 'Ben') return ['Framsida lår', 'Baksida lår', 'Vader'];
        if (label === 'Övre rygg') return ['Rygg'];
        return [label.replace(/ \(.*\)$/, '')];
      })
    )
  ];
  const now = Date.now();
  const recent = recommendationActivity(now);
  const muscleVolume = {};
  const muscleLoad = {};
  const practiceVolume = {};
  const exerciseRepeat = new Map();
  let total = 0;

  for (const { id, time, effort, sets } of recent) {
    const exercise = recommendationBank.get(id);
    const primary = normalize(exercise.primary).filter(group => group in target);
    const age = (now - time) / recommendationDay;
    const strength = exercise.category === 'strength' || exercise.category === 'power';
    const dose = Math.sqrt(sets);
    const weight = effort * dose * 0.5 ** (age / 10);
    const recoveryFactor = strength
      ? 1
      : exercise.category === 'conditioning'
        ? 0.55
        : exercise.category === 'cardio'
          ? 0.3
          : 0.1;
    const load = effort * dose * recoveryFactor * Math.max(0, 1 - age / 2);
    const repeat = 18 * effort * Math.max(0, 1 - age / 3);
    exerciseRepeat.set(id, Math.max(exerciseRepeat.get(id) || 0, repeat));
    for (const type of exerciseTypes(exercise))
      practiceVolume[type] = (practiceVolume[type] || 0) + weight;
    for (const group of strength ? primary : []) {
      muscleVolume[group] = (muscleVolume[group] || 0) + weight / primary.length;
      total += weight / primary.length;
    }
    for (const group of normalize([...exercise.primary, ...exercise.secondary])) {
      const share = primary.includes(group) ? 1 : 0.4;
      muscleLoad[group] = (muscleLoad[group] || 0) + load * share;
    }
  }

  const latestPasses = db.versions
    .filter(version => !warmupIds.has(version.pass))
    .flatMap(version =>
      version.logs
        .filter(log => log.session?.some(entry => entry.done && !entry.skip))
        .map(log => ({ pass: version.pass, time: Date.parse(log.at || log.date + 'T00:00:00') }))
    )
    .filter(log => Number.isFinite(log.time))
    .sort((a, b) => b.time - a.time)
    .slice(0, 2);
  const strengthDays = new Set(
    recent
      .filter(
        entry =>
          entry.effort === 1 &&
          now - entry.time < 7 * recommendationDay &&
          ['strength', 'power'].includes(recommendationBank.get(entry.id).category)
      )
      .map(entry => activityDay(entry.time))
  ).size;
  const lastStrength = Math.max(
    0,
    ...recent
      .filter(
        entry =>
          entry.effort === 1 &&
          ['strength', 'power'].includes(recommendationBank.get(entry.id).category)
      )
      .map(entry => entry.time)
  );
  const restarting = now - lastStrength >= 21 * recommendationDay;

  function rank(pass) {
    const ids = latest(pass).ids;
    const balance =
      ids.reduce((sum, id) => {
        const exercise = get(id);
        const groups = normalize(exercise.primary);
        const benefit = groups.reduce((points, group) => {
          const deficit = Math.max(
            0,
            (target[group] || 0) - (total ? (100 * (muscleVolume[group] || 0)) / total : 0)
          );
          return points + deficit - 8 * Math.min(muscleLoad[group] || 0, 1.5);
        }, 0);
        const variety = exerciseTypes(exercise).reduce(
          (points, type) => points + (practiceGoals[type] || 0) / (1 + (practiceVolume[type] || 0)),
          0
        );
        return sum + benefit + variety - (exerciseRepeat.get(id) || 0);
      }, 0) / ids.length;
    const fullBody = pass.full ? (strengthDays <= 2 ? 22 : 5) : 0;
    const split = ['upper', 'lower'].includes(pass.focus) && strengthDays >= 3 ? 10 : 0;
    const startingPreference = restarting
      ? pass.id === 'P026'
        ? 38
        : pass.full
          ? Math.max(0, 25 - pass.minutes / 4)
          : 0
      : 0;
    const recentPassPenalty = latestPasses.some(log => log.pass === pass.id) ? 25 : 0;
    const ratings = db.versions
      .filter(version => version.pass === pass.id)
      .flatMap(version => version.logs.map(log => log.rating))
      .filter(Boolean);
    const ratingBias =
      (8 * ratings.reduce((sum, rating) => sum + rating - 3, 0)) / (ratings.length + 3);
    return balance + fullBody + split + startingPreference + ratingBias - recentPassPenalty;
  }

  const eligible = matching();
  const workouts = eligible.filter(pass => !pass.office);
  return (workouts.length ? workouts : eligible).sort((a, b) => rank(b) - rank(a)).slice(0, 3);
}

// A warm-up to do before the suggested pass: one for the same place, preferring
// the profile's own warm-up over the shared one.
function recommendedWarmup(pass) {
  if (!pass) return null;
  const place = (pass.place || '').includes('Gym') ? 'Gym' : 'Hemma';
  const warmups = passes.filter(
    item =>
      item.routine === 'warmup' &&
      latest(item)?.ids.length &&
      (item.place || 'Hemma / Gym').includes(place)
  );
  return warmups.find(item => item.profiles) || warmups[0] || null;
}
// All warm-ups the profile has, the recommended one first, then same place.
function warmupOptions(pass) {
  const first = recommendedWarmup(pass);
  if (!first) return [];
  const place = (pass.place || '').includes('Gym') ? 'Gym' : 'Hemma';
  const others = passes.filter(
    item =>
      item.routine === 'warmup' &&
      item !== first &&
      latest(item)?.ids.length
  );
  const samePlace = item => ((item.place || 'Hemma / Gym').includes(place) ? 0 : 1);
  return [first, ...others.sort((a, b) => samePlace(a) - samePlace(b))];
}
function warmupTip(pass) {
  const warmup = recommendedWarmup(pass);
  if (!warmup) return '';
  const version = latest(warmup);
  return `<button class="warmup-tip" onclick="openPass(${version.id})">
    <span><small>Börja med uppvärmning</small>${esc(warmup.name)} · ${esc(listDuration(passDuration(warmup, version)))}</span>
    <span class="passbank-chevron" aria-hidden="true"></span>
  </button>`;
}
function suggestionButton(pass, featured = false) {
  const version = latest(pass);
  return `<button class="suggestion-pass ${featured ? 'suggestion-featured' : ''}" onclick="openPass(${version.id})">
    <span>${esc(pass.name)}<small>${esc(pass.place || 'Hemma / gym')} · ${esc(listDuration(passDuration(pass, version)))}</small></span>
    ${featured ? '<span class="suggestion-open">Öppna pass <span aria-hidden="true">›</span></span>' : '<span class="passbank-chevron" aria-hidden="true"></span>'}
  </button>`;
}

// The × next to the filter summary resets every filter without opening the box.
function clearPassFilters(event) {
  event.preventDefault();
  event.stopPropagation();
  placeFilter = 'Alla';
  categoryFilter = '';
  timeFilter = '';
  passFiltersOpen = false;
  home();
}
function changePassFilter(control) {
  if (control.id === 'pass-place') placeFilter = control.value;
  else if (control.id === 'pass-category') categoryFilter = control.value;
  else timeFilter = control.value;
  passFiltersOpen = false;
  home();
  document.querySelector('.pass-filters summary').focus({ preventScroll: true, focusVisible: false });
}

// Filter markup is built with the suggestions but placed below the section.
let passFiltersHtml = '';
function passSuggestions(first) {
  // Offer the places this profile actually has passes for.
  const profilePasses = passes.filter(
    pass => pass.id >= 'P008' && profileCanUsePass(pass) && latest(pass)?.ids.length
  );
  const places = [
    'Alla',
    ...['Gym', 'Hemma', 'Utomhus'].filter(place =>
      profilePasses.some(pass => (pass.place || 'Hemma / Gym').includes(place))
    )
  ];
  const filters = [placeFilter === 'Alla' ? '' : placeFilter, passTimeBands[timeFilter]?.name]
    .filter(Boolean)
    .join(' · ');
  const activeFilters =
    Number(Boolean(categoryFilter)) + Number(Boolean(timeFilter)) + Number(placeFilter !== 'Alla');
  const filterSummary = isActiveLife
    ? activeFilters
      ? ' · ' + activeFilters + ' valda'
      : ''
    : filters
      ? ' · ' + filters
      : '';
  const placeSelect =
    places.length > 2
      ? `<div><label for="pass-place">Plats</label><select id="pass-place" onchange="changePassFilter(this)">
          ${places.map(place => `<option value="${place}" ${place === placeFilter ? 'selected' : ''}>${place === 'Alla' ? 'Alla platser' : place}</option>`).join('')}
        </select></div>`
      : '';
  passFiltersHtml = `
    <details class="pass-filters${activeFilters ? ' has-filters' : ''}" ${passFiltersOpen ? 'open' : ''} ontoggle="if(this.isConnected)passFiltersOpen=this.open">
      <summary><span>Filter${esc(filterSummary)}</span>${
        activeFilters
          ? '<button type="button" class="filter-clear" aria-label="Rensa alla filter" onclick="clearPassFilters(event)">×</button>'
          : ''
      }</summary>
      <div class="pass-filter-fields">
        ${
          isActiveLife
            ? `<div><label for="pass-category">Träningsform</label><select id="pass-category" onchange="changePassFilter(this)">
          <option value="">Alla träningsformer</option>
          ${activeLifeCategories.map(category => `<option value="${esc(category)}" ${category === categoryFilter ? 'selected' : ''}>${esc(category)}</option>`).join('')}
        </select></div>${placeSelect}`
            : placeSelect
        }
        <div><label for="pass-time">Tid</label><select id="pass-time" onchange="changePassFilter(this)">
          <option value="">Alla längder</option>
          ${Object.entries(passTimeBands)
            .map(
              ([id, band]) =>
                `<option value="${id}" ${id === timeFilter ? 'selected' : ''}>${band.label}</option>`
            )
            .join('')}
        </select></div>
      </div>
    </details>
`;
  return `<section class="pass-suggestions" aria-labelledby="suggestions-title">
    <h2 id="suggestions-title">Mitt nästa pass</h2>
    ${first ? suggestionButton(first, true) : '<p class="muted">Inga pass matchar mina filter.</p>'}
    <button class="manual-add" onclick="editManualActivity()">+ Lägg till egen träning</button>
  </section>`;
}
