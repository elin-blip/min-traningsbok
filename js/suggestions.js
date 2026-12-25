const recommendationDay = 86400000;
const recommendationBank = sharedCatalogById;
const warmupIds = new Set(supportPasses.map(pass => pass.id));

function recommendationProfiles() {
  return Object.values(historyByProfile());
}

// registeredOnly (Mina muskler): leave out exercises ticked in a pass that was
// never registered, so the map shows what the history shows (Elin 2026-12-19).
function recommendationActivity(now, registeredOnly = false) {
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
      if (registeredOnly && entry.versionId != null) continue;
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
        for (const extra of log.extras || []) add(extra.id, extra.at, 0.25);
      }
    }
  }
  return [...distinct.values()];
}

// What each muscle group needs now, 0 (just worked) to 1 (furthest behind).
// Used both by the map in Mina muskler and by the next-pass suggestion, so
// they always agree (Elin 2026-12-19: "kartan ska visa det passen styrs av").
// Two parts:
// - behind: how far the group's share of the last four weeks' strength work is
//   below the profile's target share (0 on target, 1 nothing done);
// - rest: how rested it is: work fades over ten days at the target group's
//   pace; about three solid exercises leave it fully worked. A light exercise
//   only lowers the need a little.
// need = rest × (0.35 + 0.65 × behind) × (0.2 + 0.8 × importance), where
// importance is the group's weight relative to the profile's heaviest.
function muscleNeeds(now = Date.now()) {
  const target = trainingProfiles[profile].weights;
  const normalize = labels => [
    ...new Set(
      labels.flatMap(label => {
        if (label === 'Ben') return ['Framsida lår', 'Baksida lår', 'Vader'];
        if (label === 'Övre rygg') return ['Rygg'];
        return [label.replace(/ \(.*\)$/, '')];
      })
    )
  ];
  const fadePower = Math.min(4, Math.max(1, trainingProfiles[profile].weeklyPasses || 2));
  const volume = {};
  const work = {};
  let total = 0;
  const activity = recommendationActivity(now, true);
  for (const { id, time, effort, sets } of activity) {
    const exercise = recommendationBank.get(id) || get(id);
    if (!exercise) continue;
    const days = (now - time) / recommendationDay;
    const strength = ['strength', 'power'].includes(exercise.category);
    const kind = strength ? 1 : exercise.category === 'conditioning' ? 0.55 : exercise.category === 'cardio' ? 0.3 : 0.1;
    const primary = normalize(exercise.primary);
    const counted = primary.filter(group => group in target);
    if (strength && counted.length) {
      const amount = (effort * Math.sqrt(sets) * 0.5 ** (days / 10)) / counted.length;
      for (const group of counted) volume[group] = (volume[group] || 0) + amount;
      total += amount * counted.length;
    }
    const fade = Math.max(0, 1 - days / 10) ** fadePower;
    if (fade <= 0) continue;
    for (const group of new Set([...primary, ...normalize(exercise.secondary)]))
      work[group] = (work[group] || 0) + effort * Math.sqrt(sets) * fade * kind * (primary.includes(group) ? 1 : 0.4);
  }
  const weightSum = Object.values(target).reduce((sum, value) => sum + value, 0);
  const heaviest = Math.max(...Object.values(target));
  const need = {};
  for (const group of Object.keys(target)) {
    const goal = target[group] / weightSum;
    const share = total ? (volume[group] || 0) / total : 0;
    const behind = Math.max(0, Math.min(1, (goal - share) / goal));
    const rest = 1 - Math.min(1, (work[group] || 0) / 3);
    need[group] = rest * (0.35 + 0.65 * behind) * (0.2 + 0.8 * (target[group] / heaviest));
  }
  return { need, started: activity.length > 0, normalize };
}

function isBuildUpHome(pass) {
  return profile === 'male' && pass?.place?.includes('Hemma') && !pass.office;
}

function buildUpHomeExercise(exercise) {
  return Boolean(exercise) && (exercise.equipment_required || []).every(item =>
    ['Miniband', 'Matta', 'Vägg', 'Stol', 'Trappsteg', 'Handduk'].includes(item)
  );
}

function homeBandLabel(pass) {
  return !noBandOn() && isBuildUpHome(pass) && latest(pass)?.ids.some(id =>
    get(id)?.equipment_required?.includes('Miniband')) ? ' · Miniband' : '';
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
  const recent = recommendationActivity(now, true);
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
    // Heavier strength work in Sculpt and Performance needs about three days
    // to recover; everything else about two.
    const recoveryDays = strength && ['sculpt', 'performance'].includes(profile) ? 3 : 2;
    const load = effort * dose * recoveryFactor * Math.max(0, 1 - age / recoveryDays);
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

  // ACSM: train every major muscle group at least twice a week. A major group
  // (weight 10+ in the profile) not trained for 5+ days pulls passes that
  // train it up: 0 points at 5 days, 6 at 7 days, 12 at 14 days or more.
  const lastTrained = {};
  for (const { id, time, effort } of recent) {
    const exercise = recommendationBank.get(id);
    if (effort !== 1 || !['strength', 'power'].includes(exercise.category)) continue;
    for (const group of normalize(exercise.primary))
      lastTrained[group] = Math.max(lastTrained[group] || 0, time);
  }
  const neglectBonus = group => {
    if (!recent.length || (target[group] || 0) < 10) return 0;
    // Never trained in the window: count from the first activity, so someone
    // who started this week is not told a group has been forgotten.
    const days = lastTrained[group]
      ? (now - lastTrained[group]) / recommendationDay
      : Math.min(28, (now - Math.min(...recent.map(entry => entry.time))) / recommendationDay);
    if (days < 5) return 0;
    if (days < 7) return 3 * (days - 5);
    return Math.min(12, 6 + (6 * (days - 7)) / 7);
  };

  // The same need as the map in Mina muskler (muscleNeeds above).
  const { need: groupNeed } = muscleNeeds(now);
  const mapNeed = group => groupNeed[group] || 0;
  // Above 0.35 counts for the pass, below against it (just trained or on target).
  const mapValue = group => (group in groupNeed ? groupNeed[group] - 0.35 : 0);
  // How uneven the map is among the profile's main groups: an uneven map
  // shrinks the full-body bonus so a focused pass for the red part can win.
  const heaviestTarget = Math.max(...Object.values(target));
  const mainNeed = Object.keys(target)
    .filter(group => target[group] >= heaviestTarget / 2)
    .map(mapNeed);
  const mapUneven = recent.length && mainNeed.length ? Math.max(...mainNeed) - Math.min(...mainNeed) : 0;

  const latestPasses = db.versions
    .filter(version => !warmupIds.has(version.pass))
    .flatMap(version =>
      version.logs
        .filter(log => log.session?.some(entry => entry.done && !entry.skip))
        .map(log => ({ pass: version.pass, time: Date.parse(log.at || log.date + 'T00:00:00') }))
    )
    .filter(log => Number.isFinite(log.time))
    .sort((a, b) => b.time - a.time)
    .slice(0, 6);
  // Count completed Build Up sessions, excluding warm-ups and office breaks.
  const buildSessions = latestPasses.filter(log =>
    passes.some(pass => pass.id === log.pass && pass.maleOnly && pass.focus !== 'recovery')
  ).length;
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
  // "Step 2" passes (Build Up's barbell pass) wait until a few passes are done.
  const loggedPasses = db.versions.reduce((sum, version) => sum + version.logs.length, 0);

  // How often this person trains: the target group's typical number of passes
  // a week at first, then more and more what they actually do (full weight
  // after three weeks of history).
  const trainingDays = new Set(recent.filter(entry => entry.effort === 1).map(entry => activityDay(entry.time)));
  const firstActivity = Math.min(now, ...recent.map(entry => entry.time));
  const historyWeeks = Math.min(3, (now - firstActivity) / (7 * recommendationDay));
  const actualPerWeek = historyWeeks >= 1 ? trainingDays.size / Math.max(historyWeeks, 1) : 0;
  const trust = historyWeeks / 3;
  const weeklyPasses =
    (trainingProfiles[profile].weeklyPasses || 2.5) * (1 - trust) + actualPerWeek * trust;
  const newUser = !recent.length && !db.versions.some(version => version.logs.length);
  const lastPass = latestPasses[0] && passes.find(pass => pass.id === latestPasses[0].pass);
  // Active Life: start in Mjuk gympa and open the next level after a few
  // registered passes. Thumbs do not affect the level: a thumb down means a dull or bad exercise, not too hard.
  // Anyone who has registered a pass in another profile has already started:
  // they get suggestions from all three levels straight away.
  const startedElsewhere = Object.entries(historyByProfile()).some(
    ([name, data]) => name !== profile && data.versions?.some(version => version.logs?.length)
  );
  const activeLifeLevel = (() => {
    if (!isActiveLife || startedElsewhere) return null;
    const logs = db.versions.flatMap(version => version.logs);
    if (logs.length >= 8) return 2;
    if (logs.length >= 3) return 1;
    return 0;
  })();
  const passMinutes = pass =>
    pass.minutes || Number(String(passDuration(pass, latest(pass))).match(/\d+/)?.[0]) || 30;

  function rank(pass) {
    const ids = latest(pass).ids;
    const balance =
      ids.reduce((sum, id) => {
        const exercise = get(id);
        const groups = normalize(exercise.primary);
        const benefit = groups.reduce((points, group) => {
          return points + neglectBonus(group);
        }, 0);
        const variety = exerciseTypes(exercise).reduce(
          (points, type) => points + (practiceGoals[type] || 0) / (1 + (practiceVolume[type] || 0)),
          0
        );
        return sum + benefit + variety - (exerciseRepeat.get(id) || 0);
      }, 0) / ids.length;
    // How much of the pass trains what the map shows as red: per strength
    // exercise, the need of its primary groups; averaged over the whole pass,
    // so a pass of mostly mobility gets little; green groups count against. About −25 to +30 points.
    const mapFit =
      recent.length
        ? (80 *
            ids.reduce((sum, id) => {
              const exercise = get(id);
              if (!exercise || !['strength', 'power'].includes(exercise.category)) return sum;
              const groups = normalize(exercise.primary).filter(group => group in target);
              return groups.length ? sum + groups.reduce((s, g) => s + mapValue(g), 0) / groups.length : sum;
            }, 0)) /
          ids.length
        : 0;
    // Fewer than three passes a week: full body. Three or more: split passes,
    // taking turns between upper and lower body.
    const often = Math.max(weeklyPasses, strengthDays) >= 3;
    const fullBody = pass.full ? (often ? 5 : 22 * (1 - Math.min(1, 1.2 * mapUneven))) : 0;
    const split = ['upper', 'lower'].includes(pass.focus) && often
      ? 10 + (lastPass?.focus && lastPass.focus !== pass.focus ? 12 : 0)
      : 0;
    // Build Up is for one or two passes a week: full body first.
    const buildUp = profile === 'male' && pass.full ? 8 : 0;
    // Balance: take turns between home and gym for variety.
    const placeTurn =
      profile === 'female' && lastPass?.place && pass.place && pass.place !== lastPass.place ? 8 : 0;
    // New user: start with a short, easy pass.
    const firstPass = newUser ? Math.max(0, 20 - passMinutes(pass) / 2) : 0;
    const level = isActiveLife ? activeLifeCategories.indexOf(pass.category) : -1;
    const activeLifeFit =
      level < 0 || activeLifeLevel === null
        ? 0
        : level === activeLifeLevel
          ? 15
          : level < activeLifeLevel
            ? 4
            : -20;
    // The restart pass only while it is not among the last three passes;
    // someone who trains every third week should not restart every time.
    const restartId = placeFilter === 'Hemma' ? 'P090' : 'P026';
    const restartDone = latestPasses.slice(0, 3).some(log => log.pass === restartId);
    const startingPreference = restarting
      ? pass.id === restartId && !restartDone
        ? 38
        : pass.full
          ? Math.max(0, 25 - pass.minutes / 4)
          : 0
      : 0;
    // Counted in passes, not days, so it works just as well for someone who
    // trains every other week: −25 for the latest pass, −15 and −8 for the two before.
    const recentIndex = latestPasses.findIndex(log => log.pass === pass.id);
    const recentPassPenalty = [25, 15, 8][recentIndex] || 0;
    // At home there are enough full-body sessions to vary the movements across weeks.
    const homeBuild = isBuildUpHome(pass) && placeFilter === 'Hemma';
    const rotationPenalty = homeBuild && !restarting ? [26, 23, 19, 16, 11, 6][recentIndex] || 0 : 0;
    const homeProgress = !homeBuild ? 0
      : pass.id === 'P095' && buildSessions === 1 ? 18
      : pass.stepTwo && buildSessions >= 4 && !restarting ? 6 : 0;
    // A pass done many times is probably liked (+1 per time, up to +4, kept
    // small so a few passes do not lock into a loop). Passes not tried yet get
    // +6 so the whole passbank comes up over time.
    const timesDone = db.versions
      .filter(version => version.pass === pass.id)
      .reduce((sum, version) => sum + version.logs.length, 0);
    const habitBias = timesDone ? Math.min(4, timesDone) : newUser ? 0 : 6;
    // Thumbs on the pass's exercises: liked exercises pull the pass up, disliked
    // ones push it down more (thumbs replaced the 1–5 pass rating).
    const ratingBias = habitBias + Math.max(
      -15,
      Math.min(
        10,
        (latest(pass)?.ids || []).reduce((sum, id) => {
          const thumb = db.exerciseThumbs?.[id]?.thumb;
          return sum + (thumb === 'up' ? 2 : thumb === 'down' ? -4 : 0);
        }, 0)
      )
    );
    return (
      balance +
      mapFit +
      fullBody +
      split +
      buildUp +
      placeTurn +
      firstPass +
      activeLifeFit +
      startingPreference +
      ratingBias -
      recentPassPenalty - rotationPenalty + homeProgress -
      (pass.stepTwo && (restarting || (isBuildUpHome(pass) ? buildSessions : loggedPasses) < 4) ? 30 : 0)
    );
  }

  // One short line on why the top pass is suggested, shown in the hero card
  // (roadmap step 1, Elin 2026-12-19). Taken from the same signals as rank().
  function reason(pass) {
    const minutes = passMinutes(pass);
    if (newUser) return isActiveLife ? 'Ett lugnt pass att börja med.' : `Ett kort pass att komma igång med, ${minutes} min.`;
    const lastAny = Math.max(0, ...recent.filter(entry => entry.effort === 1).map(entry => entry.time));
    if (now - lastAny >= 21 * recommendationDay && (pass.id === 'P026' || pass.full))
      return 'Vill du komma igång igen? Här är ett helkroppspass att börja med.';
    const resting = [
      ...new Set(latest(pass).ids.flatMap(id => normalize(get(id)?.primary || [])))
    ]
      .filter(group => neglectBonus(group) > 0)
      .map(group => ({
        group,
        days: lastTrained[group]
          ? (now - lastTrained[group]) / recommendationDay
          : Math.min(28, (now - firstActivity) / recommendationDay)
      }))
      .sort((a, b) => b.days - a.days || (target[b.group] || 0) - (target[a.group] || 0))
      .slice(0, 2);
    if (resting.length) {
      const names = resting.map(item => muscleWords[item.group] || item.group.toLowerCase());
      const label = names.join(' och ');
      // About what you did, not about the body (Elin 2026-12-20).
      // No day count: a number can feel like pressure (Elin 2026-12-20).
      return 'Du har inte tränat ' + label + ' på ett tag.';
    }
    // The red groups on the map that the pass trains (Elin 2026-12-19).
    const ready = [
      ...new Set(
        latest(pass).ids
          .filter(id => ['strength', 'power'].includes(get(id)?.category))
          .flatMap(id => normalize(get(id).primary))
      )
    ]
      .filter(group => mapNeed(group) >= 0.55)
      .sort((a, b) => mapNeed(b) - mapNeed(a))
      .slice(0, 2)
      .map(group => muscleWords[group] || group.toLowerCase());
    if (ready.length) {
      const label = ready.join(' och ');
      return label.charAt(0).toUpperCase() + label.slice(1) + ' har fått minst träning på sistone, sett till din profil.';
    }
    if (lastPass?.focus && ['upper', 'lower'].includes(pass.focus) && lastPass.focus !== pass.focus)
      return pass.focus === 'lower'
        ? 'Du har nyligen tränat överkroppen. I dag ligger fokus på benen.'
        : 'Du har nyligen tränat benen. I dag ligger fokus på överkroppen.';
    const placeWord = { Gym: 'på gym', Hemma: 'hemma' };
    if (profile === 'female' && placeWord[lastPass?.place] && placeWord[pass.place] && pass.place !== lastPass.place)
      return `Lite omväxling: förra passet var ${placeWord[lastPass.place]}, i dag blir det ${placeWord[pass.place]}.`;
    const liked = latest(pass).ids.filter(id => db.exerciseThumbs?.[id]?.thumb === 'up').length;
    if (liked >= 2) return `Med ${liked} övningar du har gett tumme upp.`;
    const timesDone = db.versions
      .filter(version => version.pass === pass.id)
      .reduce((sum, version) => sum + version.logs.length, 0);
    if (!timesDone) return 'Ett pass du inte har provat än. Kul med något nytt!';
    if (pass.full && weeklyPasses < 3) return 'Bra variation på sistone. I dag blir det helkropp.';
    return 'Det här passet tränar det som fått minst fokus på sistone.';
  }

  const eligible = matching().filter(pass =>
    !isBuildUpHome(pass) || latest(pass).ids.every(id => buildUpHomeExercise(get(id)))
  );
  const workouts = eligible.filter(pass => !pass.office);
  const sorted = (workouts.length ? workouts : eligible).sort((a, b) => rank(b) - rank(a)).slice(0, 3);
  try {
    nextPassReason = sorted[0] ? reason(sorted[0]) : '';
  } catch (e) {
    nextPassReason = '';
  }
  return sorted;
}
let nextPassReason = '';
// "den", "det" or "dem" for one or more muscle groups in a sentence.
function groupPronoun(names) {
  if (names.length > 1 || /(na|benen)$/.test(names[0])) return 'dem';
  return 'den';
}
// Muscle words for the next-pass reasons: what you trained, not how the body feels.
const muscleWords = {
  Rygg: 'ryggen',
  Säte: 'sätesmusklerna',
  Bål: 'bålen',
  Axlar: 'axlarna',
  'Framsida lår': 'lårens framsida',
  'Baksida lår': 'lårens baksida',
  Vader: 'vaderna',
  Armar: 'armarna',
  Bröst: 'bröstmusklerna',
  Ben: 'benen'
};
// Muscle groups as they read in a sentence ("Sätet har vilat i 6 dagar.").
const groupNames = {
  Rygg: 'ryggen',
  Säte: 'sätet',
  Bål: 'bålen',
  Axlar: 'axlarna',
  'Framsida lår': 'lårens framsida',
  'Baksida lår': 'lårens baksida',
  Vader: 'vaderna',
  Armar: 'armarna',
  Bröst: 'bröstet',
  Ben: 'benen'
};

// A warm-up or cool-down for a pass: one for the same place, preferring the
// profile's own over the shared one. Falls back to any of that kind.
function recommendedRoutine(pass, kind = 'warmup') {
  if (!pass) return null;
  // A pass can name its own warm-up (P086 uses U012, Elin 2026-12-19).
  const own = kind === 'warmup' && pass.warmupRoutine && passes.find(item => item.id === pass.warmupRoutine);
  if (own && latest(own)?.ids.length) return own;
  const place = (pass.place || '').includes('Gym') ? 'Gym' : 'Hemma';
  const all = passes.filter(item => item.routine === kind && latest(item)?.ids.length);
  const same = all.filter(item => (item.place || 'Hemma / Gym').includes(place));
  return same.find(item => item.profiles) || same[0] || all.find(item => item.profiles) || all[0] || null;
}
function recommendedWarmup(pass) {
  return recommendedRoutine(pass, 'warmup');
}
// All of the profile's warm-ups (or cool-downs), the recommended one first, then same place.
function routineOptions(pass, kind = 'warmup') {
  const first = recommendedRoutine(pass, kind);
  if (!first) return [];
  const place = (pass.place || '').includes('Gym') ? 'Gym' : 'Hemma';
  const others = passes.filter(
    item => item.routine === kind && item !== first && latest(item)?.ids.length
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
    <span>${esc(pass.name)}<small>${esc(pass.place || 'Hemma / gym')} · ${esc(listDuration(passDuration(pass, version)))}${homeBandLabel(pass)}</small></span>
    ${featured ? '<span class="suggestion-open">Öppna pass <span aria-hidden="true">›</span></span>' : '<span class="passbank-chevron" aria-hidden="true"></span>'}
  </button>`;
}

// "Mitt nästa pass" as the page's hero (roadmap step 1, Elin 2026-12-19): the
// profile's photo, the pass name and time, one line on why, and a start button.
// The photos in bilder/hero-<profile>.webp are cut from the first group picture
// (valkommen.webp); the profile picker uses bilder/profil-<profile>.webp from the
// second group picture (Elin 2026-12-19).
const heroPhotoVersion = 8;
// Several photos per profile, a new one per registered training, so the hero is not the same
// every time (Elin 2026-12-20). Tapping the photo shows the next one. Cut from
// the newer pictures with the same person (bench, lunge, phone, group pictures).
const heroPhotoCount = { female: 6, male: 4, sculpt: 4, performance: 4, 'active-life': 6 };
let heroPhotoOffset = 0;
function heroPhotoSrc() {
  const count = heroPhotoCount[profile] || 1;
  // A new photo each time a pass or own training is registered (Elin 2026-12-20).
  const registered =
    (db.versions || []).reduce((sum, version) => sum + (version.logs?.length || 0), 0) +
    (db.manualActivity?.length || 0);
  const n = (((registered + heroPhotoOffset) % count) + count) % count;
  return n ? `bilder/hero-${profile}-${n + 1}.webp?v=16` : `bilder/hero-${profile}.webp?v=${profile === 'performance' ? 5 : profile === 'male' ? 3 : 1}`;
}
function nextHeroPhoto(img) {
  heroPhotoOffset++;
  img.src = heroPhotoSrc();
}
function nextPassHero(pass) {
  const version = latest(pass);
  const why = nextPassReason
    ? `<p class="next-hero-why"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg><span>${esc(nextPassReason.replace(/\.$/, ""))}${hasTrainingHistory() ? '<button type="button" class="why-link" onclick="showNeedMap()">Se Min muskelkarta ›</button>' : ''}</span></p>`
    : '';
  return `<article class="next-hero">
    <img class="next-hero-photo" src="${heroPhotoSrc()}" alt="" aria-hidden="true" onclick="nextHeroPhoto(this)">
    <div class="next-hero-text">
      <h2 id="suggestions-title" class="next-hero-label">Mitt nästa pass</h2>
      <h3 class="next-hero-name">${esc(pass.name)}${bandTag(pass)}</h3>
      <p class="next-hero-meta">${esc(pass.place || 'Hemma / gym')} · ${esc(listDuration(passDuration(pass, version)))}${homeBandLabel(pass)}</p>
      ${why}
      <button class="next-hero-start suggestion-featured" data-name="${esc(pass.name)}" onclick="openPass(${version.id})">Starta passet <span aria-hidden="true">›</span></button>
    </div>
  </article>`;
}

// The × next to the filter summary resets every filter without opening the box.
function clearPassFilters(event) {
  event.preventDefault();
  event.stopPropagation();
  placeFilter = hasTrainingPlaceChoice() ? preferredPlace() : 'Alla';
  categoryFilter = '';
  timeFilter = '';
  if (noGearInFilter() && noBandSaved) {
    noBandSaved = false;
    try {
      localStorage.setItem(noBandKey, '0');
    } catch (e) {}
  }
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
    pass =>
      (pass.own ? !pass.hidden : pass.id >= 'P008') &&
      profileCanUsePass(pass) &&
      latest(pass)?.ids.length
  );
  const places = [
    'Alla',
    ...['Gym', 'Hemma', 'Utomhus'].filter(place =>
      profilePasses.some(pass => (pass.place || 'Hemma / Gym').includes(place))
    )
  ];
  const activeFilters =
    Number(Boolean(categoryFilter)) + Number(Boolean(timeFilter)) + Number(placeFilter !== (hasTrainingPlaceChoice() ? preferredPlace() : 'Alla')) + Number(noGearInFilter() && noBandSaved);
  const placeSelect =
    places.length > 2
      ? `<div><label for="pass-place">${hasTrainingPlaceChoice() ? 'Plats för tillfället' : 'Plats'}</label><select id="pass-place" onchange="changePassFilter(this)">
          ${places.map(place => `<option value="${place}" ${place === placeFilter ? 'selected' : ''}>${place === 'Alla' ? 'Alla platser' : place}</option>`).join('')}
        </select></div>`
      : '';
  passFiltersHtml = `
    <details class="pass-filters${activeFilters ? ' has-filters' : ''}" ${passFiltersOpen ? 'open' : ''} ontoggle="if(this.isConnected)passFiltersOpen=this.open">
      <summary><span>${activeFilters ? activeFilters + (activeFilters === 1 ? ' filter valt' : ' filter valda') : 'Filter'}</span>${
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
        ${bandChoice(true)}
      </div>
    </details>
`;
  return `<section class="pass-suggestions${first ? ' has-hero' : ''}" aria-labelledby="suggestions-title">
    ${first ? '' : '<h2 id="suggestions-title">Mitt nästa pass</h2>'}
    ${first ? nextPassHero(first) : '<p class="muted">Inga pass matchar mina filter.</p>'}
  </section>`;
}
