const shortPassMax = isActiveLife ? 20 : 30;
const longPassMin = isActiveLife ? 30 : 45;
const passTimeBands = {
  short: {
    name: 'Korta',
    label: 'Korta · högst ' + shortPassMax + ' min',
    min: 0,
    max: shortPassMax
  },
  medium: {
    name: 'Mellanlånga',
    label: 'Mellanlånga · ' + (shortPassMax + 1) + '–' + (longPassMin - 1) + ' min',
    min: shortPassMax + 1,
    max: longPassMin - 1
  },
  long: {
    name: 'Längre',
    label: 'Längre · ' + longPassMin + ' min eller mer',
    min: longPassMin,
    max: Infinity
  }
};
function matchesPassTime(pass) {
  const band = passTimeBands[timeFilter];
  const minutes = pass.minutes || 15;
  return !band || (minutes >= band.min && minutes <= band.max);
}
function chosenPassVersion(versions) {
  const recent = versions.reduce(
    (newest, version) => (!newest || version.id > newest.id ? version : newest),
    undefined
  );
  return versions.find(version => version.id === recent?.preservedDefault) || recent;
}

function latest(pass) {
  return chosenPassVersion(db.versions.filter(version => version.pass === pass.id));
}

function singlePassVersions(data, preferred = new Map()) {
  const groups = new Map();
  for (const version of data.versions) {
    const group = groups.get(version.pass) || [];
    group.push(version);
    groups.set(version.pass, group);
  }
  if (groups.size === data.versions.length) return data;

  const replacements = new Map();
  const versions = [...groups].map(([pass, group]) => {
    if (group.length === 1) return group[0];
    const current =
      group.find(version => version.id === preferred.get(pass)) || chosenPassVersion(group);
    const logs = group
      .slice()
      .sort((a, b) => a.id - b.id)
      .flatMap(version => version.logs);
    logs.sort((a, b) => Date.parse(a.at || a.date) - Date.parse(b.at || b.date));
    const { preservedDefault, ...kept } = current;
    // Remember the newest program revision seen in the group (a pass revised on
    // its own has "<base>/<date>"), so a kept personal version isn't offered it again.
    const revisions = group
      .map(version => version.programRevision)
      .filter(value => value && value.startsWith(programRevision))
      .sort();
    if (revisions.length) kept.appliedProgramRevision = revisions[revisions.length - 1];
    for (const version of group) replacements.set(version.id, kept);
    return { ...kept, logs };
  });
  const result = { ...data, versions };
  if (data.exerciseActivity) {
    result.exerciseActivity = data.exerciseActivity.map(entry => {
      const current = replacements.get(entry.versionId);
      return current
        ? { ...entry, versionId: current.ids.includes(entry.id) ? current.id : undefined }
        : entry;
    });
  }
  return result;
}

function consolidateStoredPasses() {
  const consolidated = {};
  for (const [name, data] of Object.entries(historyByProfile())) {
    const single = singlePassVersions(data);
    if (single !== data)
      consolidated[name] = { ...single, historyRevision: (data.historyRevision ?? 0) + 1 };
  }
  if (Object.keys(consolidated).length) {
    try {
      writeHistoryBundle(consolidated);
    } catch (e) {
      storage = false;
    }
  }
}

function initializeProgramUpdates() {
  const swaps = { E001: 'E020', E006: 'E021', E015: 'E022', E016: 'E023' };
  const additions = {
    P009: ['E012'],
    P010: ['E014'],
    P011: ['E008'],
    P012: ['E013'],
    P016: ['E002'],
    P022: ['E008'],
    P023: ['E010']
  };
  let nextId = Math.max(0, ...db.versions.map(version => version.id)) + 1;
  for (const pass of passes) {
    if (!pass.programRevision || !profileCanUsePass(pass)) continue;
    const versions = db.versions.filter(version => version.pass === pass.id);
    if (
      versions.some(
        version =>
          version.programRevision === pass.programRevision ||
          version.appliedProgramRevision === pass.programRevision
      )
    )
      continue;
    const previous = latest(pass);
    if (!previous) continue;
    if (previous.ids.join() === pass.ids.join()) {
      previous.programRevision = pass.programRevision;
      continue;
    }
    const before = pass.previousIds || [];
    const migrated = [...new Set(before.map(id => swaps[id] || id))];
    // A pass revised on its own: its order before the revision also counts as
    // unchanged, in any order (Elin 2026-12-24: hers wasn't picked up).
    const revisedFrom = pass.revisedFrom || [];
    const sameSet = ids =>
      revisedFrom.length > 0 &&
      ids.length === revisedFrom.length &&
      revisedFrom.every(id => ids.includes(id));
    const variants = [before, migrated, revisedFrom].flatMap(ids => [
      ids,
      [
        ...new Set([
          ...ids,
          ...(additions[pass.id] || []).filter(id => !(db.archived || []).includes(id))
        ])
      ]
    ]);
    const personal = !sameSet(previous.ids) && !variants.some(ids => ids.join() === previous.ids.join());
    const preset = {
      id: nextId++,
      pass: pass.id,
      ids: [...pass.ids],
      logs: [],
      programRevision: pass.programRevision
    };
    if (personal) preset.preservedDefault = previous.id;
    db.versions.push(preset);
  }
  persist();
}

function plannedDose(exercise, pass, version) {
  if (
    pass.doses?.[exercise.id] &&
    (pass.programRevision === undefined ||
      // Same program family: a version kept from before a pass's own revision
      // ("<base>/<date>") still gets the program's doses.
      String(version.programRevision || '').split('/')[0] === pass.programRevision.split('/')[0])
  ) {
    const dose = pass.doses[exercise.id];
    const group = pass.category;
    if (!pass.programRevision && group) {
      const rest =
        group === 'Mjuk gympa'
          ? 'vila 20–40 sek vid behov'
          : group === 'Aktiv hemmagympa'
            ? 'vila 20–30 sek'
            : 'vila 60–90 sek';
      const rounds =
        group === 'Mjuk gympa' ? '1–2 varv · ' : group === 'Aktiv hemmagympa' ? '3 varv · ' : '';
      return rounds + dose + ' · ' + rest;
    }
    return dose;
  }
  if (pass.routine) return exercise.dose || '1 lugnt varv';
  if (exercise.own && exercise.ownDose) return exercise.ownDose;
  // Exercises with their own dose shape, used when the pass has no dose for them.
  const ownDoses = { E018: '2 set × 5 varv · vila 60 sek' };
  if (ownDoses[exercise.id]) return ownDoses[exercise.id];
  const ranges = {
    strength: '2 set × 8–12 reps · vila 60–90 sek',
    mobility: '1–2 set × 20–30 sek · vila vid behov',
    cardio: '1 omgång × 3–5 min · jämnt tempo',
    balance: '2 set × 20–30 sek per sida · vila 30 sek',
    power: '2 set × 5–8 reps · vila 90 sek',
    conditioning: '2 sträckor × 15–25 m · vila 75 sek'
  };
  return ranges[exercise.category] || ranges.strength;
}
// "Utan band" (Elin 2026-12-25): one switch for miniband and long band. Band
// exercises that work without the band get a tag; the rest are hidden from the
// pass, and passes with fewer than three exercises left are hidden.
const bandOptionalExercises = new Set(['E025', 'E024', 'E026', 'E071', 'E077', 'E011']);
const noBandKey = 'min-traningsbok-noband';
let noBandSaved = false;
try {
  noBandSaved = localStorage.getItem(noBandKey) === '1';
} catch (e) {}
// Only shown and only in effect when Hemma is chosen (Elin 2026-12-25).
function noBandOn() {
  // Active Life trains at home, so its switch is always there (Elin 2026-12-25).
  return noBandSaved && (placeFilter === 'Hemma' || isActiveLife || noGearInFilter());
}
// Things most homes have count as no equipment (Elin 2026-12-25: foam roller is equipment too).
const householdItems = new Set(['Matta', 'Vägg', 'Stol', 'Handduk', 'Pall', 'Trappsteg']);
function usesBand(id) {
  return (get(id)?.equipment_required || []).some(item => !householdItems.has(item));
}
function needsBand(id) {
  return usesBand(id) && !bandOptionalExercises.has(id);
}
function bandAdapted(pass) {
  return noBandOn() && (latest(pass)?.ids || []).some(usesBand);
}
function fitsWithoutBand(pass) {
  if (!noBandOn()) return true;
  const ids = latest(pass)?.ids || [];
  return !ids.some(needsBand) || ids.filter(id => !needsBand(id)).length >= 3;
}
// Only passes that normally use equipment get the tag (Elin 2026-12-25).
function bandTag(pass) {
  return bandAdapted(pass) && fitsWithoutBand(pass) ? '<span class="noband-tag">Anpassning utan redskap</span>' : '';
}
function equipmentWithoutBand(text) {
  if (!noBandOn() || !text) return text;
  return text.split(', ').filter(item => householdItems.has(item)).join(', ');
}
function toggleNoBand() {
  noBandSaved = !noBandSaved;
  try {
    localStorage.setItem(noBandKey, noBandSaved ? '1' : '0');
  } catch (e) {}
  home();
  document.querySelector('.band-choice button')?.focus({ preventScroll: true });
}
// Sculpt and Performance are gym profiles: their switch sits inside Filter
// and applies whatever the place (Elin 2026-12-25).
function noGearInFilter() {
  return profile === 'sculpt' || profile === 'performance';
}
function bandChoice(inFilter = false) {
  if (noGearInFilter() !== inFilter) return '';
  if (!inFilter && placeFilter !== 'Hemma' && !isActiveLife) return '';
  return `<div class="band-choice"><button type="button" role="switch" aria-checked="${noBandOn()}" onclick="toggleNoBand()"><span>Utan redskap</span><span class="band-switch" aria-hidden="true"><span></span></span></button></div>`;
}
function matching() {
  return passes.filter(
    p =>
      !p.routine &&
      (p.own ? !p.hidden : p.id >= 'P008') &&
      profileCanUsePass(p) &&
      latest(p)?.ids.length &&
      (placeFilter === 'Alla' || (p.place || 'Hemma / Gym').includes(placeFilter)) &&
      matchesPassTime(p) &&
      fitsWithoutBand(p) &&
      (!categoryFilter || p.category === categoryFilter)
  );
}

// Outdoors: exercises that need no mat, band or weights. A wall, a chair (a park
// bench works) or a step is fine. Floor exercises (lying, sitting, on all fours)
// are left out even when no mat is listed.
const outdoorEquipment = new Set(['Vägg', 'Stol', 'Trappsteg', 'Pall']);
const floorExercise =
  /fyrfota|ligg|på rygg|på mage|planka|plank|knästående|sidliggande|sitt stadigt|sitt med|sittande|på golvet/i;
function canDoOutdoors(exercise) {
  return (
    Boolean(exercise) &&
    (exercise.equipment_required || []).every(item => outdoorEquipment.has(item)) &&
    !floorExercise.test(exercise.technique || '')
  );
}
function markOutdoorPasses() {
  const all = [
    ...standardPasses,
    ...additionalPasses,
    ...supportPasses,
    ...activeLifePasses,
    morningSwing,
    bandPosture,
    wholeBodyStretch,
    ...Object.values(officeResets)
  ];
  for (const pass of new Set(all)) {
    const ids = pass.ids || [];
    if (!ids.length || (pass.place || '').includes('Utomhus')) continue;
    if (ids.every(id => canDoOutdoors(get(id))))
      pass.place = (pass.place ? pass.place + ' / ' : '') + 'Utomhus';
  }
}

// 2026-12: exercises reordered (same equipment together, heaviest first).
// Saved passes still in an earlier default order get the new order; passes the
// user has rearranged themselves are left alone.
const previousDefaultOrders = {
  P008: [["E030", "E080", "E032", "E033", "E109", "E029", "E037"], ["E080", "E109", "E030", "E032", "E033", "E029", "E037"]],
  P009: [["E036", "E035", "E109", "E020", "E037", "E033", "E022"], ["E036", "E109", "E020", "E035", "E037", "E033", "E022"]],
  P010: [["E032", "E094", "E034", "E031", "E041", "E040", "E023"], ["E094", "E031", "E032", "E034", "E041", "E040", "E023"]],
  P011: [["E084", "E036", "E035", "E109", "E029", "E094", "E039"], ["E084", "E036", "E109", "E094", "E035", "E029", "E039"]],
  P012: [["E094", "E091", "E033", "E092", "E108", "E039", "E022"]],
  P013: [["E032", "E035", "E034", "E031", "E023"]],
  P014: [["E028", "E025", "E027", "E110", "E029", "E022"]],
  P015: [["E005", "E011", "E018", "E023", "E024", "E042"], ["E005", "E024", "E018", "E011", "E023", "E042"]],
  P016: [["E020", "E003", "E027", "E026", "E029"]],
  P018: [["E028", "E025", "E027", "E110"]],
  P019: [["E020", "E025", "E027", "E026", "E023", "E029"], ["E020", "E025", "E027", "E026", "E029", "E023"]],
  P021: [["E026", "E110", "E018", "E027", "E017"]],
  P022: [["E024", "E009", "E003", "E029", "E008"]],
  P023: [["E022", "E023", "E011", "E010", "E105"]],
  P026: [["E032", "E030", "E034", "E040", "E022"], ["E032", "E034", "E030", "E040", "E022"]],
  P027: [["E032", "E091", "E030", "E035", "E038", "E105"]],
  P028: [["E036", "E032", "E094", "E108", "E099", "E038"], ["E036", "E094", "E032", "E108", "E099", "E038"]],
  P029: [["E084", "E036", "E035", "E034", "E029", "E039"]],
  P030: [["E032", "E030", "E109", "E040", "E037", "E041", "E023"], ["E109", "E032", "E030", "E040", "E037", "E041", "E023"]],
  P031: [["E032", "E035", "E034", "E036", "E023"]],
  P033: [["E084", "E032", "E086", "E089", "E029", "E024"]],
  P034: [["E091", "E094", "E100", "E038", "E099", "E103", "E035"], ["E091", "E094", "E035", "E100", "E038", "E099", "E103"]],
  P035: [["E095", "E035", "E092", "E033", "E037", "E034", "E039"], ["E095", "E092", "E035", "E034", "E033", "E037", "E039"]],
  P036: [["E083", "E090", "E030", "E031", "E037", "E102"]],
  P037: [["E080", "E088", "E087", "E089", "E081", "E040"]],
  P038: [["E034", "E097", "E092", "E104", "E094", "E033", "E037", "E022"], ["E092", "E094", "E034", "E097", "E033", "E037", "E104", "E022"]],
  P039: [["E036", "E081", "E088", "E029", "E101", "E032"], ["E036", "E081", "E088", "E032", "E029", "E101"]],
  P041: [["E092", "E100", "E099", "E038", "E033", "E030", "E109"], ["E092", "E109", "E030", "E100", "E033", "E099", "E038"]],
  P044: [["E090", "E093", "E091", "E038", "E100", "E101", "E039"]],
  P045: [["E096", "E095", "E094", "E033", "E099", "E101", "E035", "E105"], ["E095", "E096", "E094", "E035", "E033", "E099", "E101", "E105"]],
  P047: [["E090", "E035", "E091", "E094", "E098", "E092", "E038"], ["E090", "E091", "E094", "E092", "E035", "E098", "E038"]],
  P048: [["E092", "E037", "E099", "E038", "E103", "E033", "E109", "E039"]],
  P049: [["E085", "E090", "E094", "E081", "E097", "E092", "E102"], ["E085", "E090", "E094", "E081", "E092", "E097", "E102"]],
  P050: [["E083", "E088", "E034", "E096", "E101", "E104", "E107"], ["E083", "E088", "E096", "E034", "E101", "E107", "E104"]],
  P051: [["E082", "E080", "E040", "E089", "E032", "E029", "E102"]],
  P053: [["E091", "E094", "E097", "E100", "E098", "E099", "E092", "E038"], ["E091", "E094", "E092", "E097", "E100", "E038", "E098", "E099"]],
  P073: [["E032", "E034", "E030", "E036", "E022"]],
  P076: [["E068", "E069", "E088", "E053", "E070"], ["E068", "E069", "E070", "E088", "E053"]]
};
// 2026-12-14: Performance got more free weights and explosive exercises.
// Saved passes still in the previous default order get the new exercises.
const performanceUpdateOrders = {
  P044: ["E090", "E093", "E091", "E101", "E038", "E100", "E039"],
  P046: ["E083", "E082", "E032", "E040", "E029", "E105"],
  P047: ["E090", "E091", "E094", "E092", "E098", "E035", "E038"],
  P049: ["E085", "E090", "E094", "E081", "E092", "E102", "E097"],
  P050: ["E083", "E088", "E101", "E096", "E104", "E034", "E107"],
  P051: ["E082", "E080", "E032", "E040", "E089", "E029", "E102"],
  P053: ["E091", "E094", "E092", "E098", "E099", "E097", "E100", "E038"],
  P054: ["E106", "E093", "E086", "E094", "E107", "E045"]
};
function applyPerformanceUpdate() {
  if (db.performanceUpdate2026) return;
  for (const version of db.versions) {
    const earlier = performanceUpdateOrders[version.pass];
    const pass = passes.find(item => item.id === version.pass);
    if (pass && earlier && earlier.join() === (version.ids || []).join()) version.ids = [...pass.ids];
  }
  db.performanceUpdate2026 = true;
  persist();
}
// 2026-12-14: Build Up got more free weights (returning lifters, about 2 passes a week).
const buildUpUpdateOrders = {
  P027: ["E091", "E032", "E030", "E035", "E038", "E105"],
  P028: ["E036", "E094", "E099", "E032", "E108", "E038"],
  P029: ["E084", "E036", "E035", "E039", "E034", "E029"],
  P031: ["E036", "E032", "E034", "E035", "E023"],
  P073: ["E036", "E032", "E034", "E030", "E022", "E044"]
};
function applyBuildUpUpdate() {
  if (db.buildUpUpdate2026) return;
  for (const version of db.versions) {
    const earlier = buildUpUpdateOrders[version.pass];
    const pass = passes.find(item => item.id === version.pass);
    if (pass && earlier && earlier.join() === (version.ids || []).join()) version.ids = [...pass.ids];
  }
  db.buildUpUpdate2026 = true;
  persist();
}
// 2026-12-14: Sculpt got less overlap between its glute passes and new exercises.
const sculptUpdateOrders = {
  P032: ["E080", "E082", "E081", "E040", "E087", "E105"],
  P035: ["E095", "E092", "E035", "E033", "E037", "E039", "E034"],
  P037: ["E080", "E088", "E081", "E087", "E089", "E040"],
  P039: ["E036", "E081", "E088", "E101", "E032", "E029"],
  P041: ["E092", "E109", "E099", "E038", "E030", "E100", "E033"]
};
function applySculptUpdate() {
  if (db.sculptUpdate2026) return;
  for (const version of db.versions) {
    const earlier = sculptUpdateOrders[version.pass];
    const pass = passes.find(item => item.id === version.pass);
    if (pass && earlier && earlier.join() === (version.ids || []).join()) version.ids = [...pass.ids];
  }
  db.sculptUpdate2026 = true;
  persist();
}
function applyReorderedPrograms() {
  if (db.reorderedPrograms2026b) return;
  for (const version of db.versions) {
    const earlier = previousDefaultOrders[version.pass] || [];
    const pass = passes.find(item => item.id === version.pass);
    if (pass && earlier.some(order => order.join() === version.ids.join())) version.ids = [...pass.ids];
  }
  db.reorderedPrograms2026b = true;
  persist();
}

// One-time: warm-up and cool-down exercises ticked before this change are
// moved into the pass registered later the same day, like new ones are.
function foldRoutineTicks() {
  if (db.foldedRoutineTicks1) return;
  const routineVersions = new Map(
    db.versions
      .map(version => [version, supportPasses.find(pass => pass.id === version.pass)])
      .filter(([, pass]) => pass?.routine)
      .map(([version, pass]) => [version.id, { kind: pass.routine, pass: pass.id }])
  );
  const logs = db.versions
    .filter(version => !routineVersions.has(version.id))
    .flatMap(version => version.logs)
    .filter(log => log.at)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const keep = [];
  for (const entry of db.exerciseActivity || []) {
    const routine = routineVersions.get(entry.versionId);
    const log =
      routine &&
      logs.find(
        item => item.date === activityDay(entry.at) && Date.parse(item.at) >= Date.parse(entry.at)
      );
    if (log) (log.extras = log.extras || []).push({ id: entry.id, at: entry.at, ...routine });
    else keep.push(entry);
  }
  if (db.exerciseActivity) db.exerciseActivity = keep;
  db.foldedRoutineTicks1 = true;
  persist();
}
