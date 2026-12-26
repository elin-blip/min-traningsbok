function profileStorageKey(name) {
  return name === 'female' ? 'min-traningsbok-v1' : 'min-traningsbok-' + name + '-v1';
}
// Safety net: the first time a new app version starts, a copy of every
// profile's saved data is kept (the 3 latest copies), before any migration
// runs. "Återställ" in Min data merges a copy back without removing anything.
const appVersion = (document.currentScript?.src.match(/[?&]v=([^&]+)/) || [])[1] || '';
const snapshotsKey = 'min-traningsbok-snapshots';
(function snapshotBeforeUpdate() {
  try {
    const last = localStorage.getItem('min-traningsbok-app-version');
    if (!appVersion || last === appVersion) return;
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);
      if (/^min-traningsbok(-[a-z-]+)?-v1$/.test(storageKey))
        data[storageKey] = localStorage.getItem(storageKey);
    }
    if (Object.keys(data).length) {
      const list = JSON.parse(localStorage.getItem(snapshotsKey) || '[]');
      list.unshift({ at: new Date().toISOString(), from: last || '', data });
      localStorage.setItem(snapshotsKey, JSON.stringify(list.slice(0, 3)));
    }
    localStorage.setItem('min-traningsbok-app-version', appVersion);
  } catch (e) {}
})();
function profileCanUsePass(pass) {
  if (pass.skipProfiles?.includes(profile)) return false;
  if (pass.own || pass.allProfiles) return true;
  if (profile === 'female') return !pass.maleOnly && !pass.profileOnly;
  if (profile === 'male') return Boolean(pass.maleOnly);
  return pass.profileOnly === profile;
}
let profile = 'female';
try {
  const savedProfile = localStorage.getItem('min-traningsbok-profile');
  if (Object.hasOwn(trainingProfiles, savedProfile)) profile = savedProfile;
} catch (e) {}
const isActiveLife = profile === activeLifeProfile;
const standardCatalog = [...standardBank, ...newExercises].map(revisedExercise);
const activeCatalog = activeLifeExercises.map(revisedExercise);
const bank = isActiveLife
  ? [
      ...activeCatalog,
      ...standardCatalog
        .filter(item => activeSharedNames[item.id])
        .map(item => ({
          ...item,
          name: activeSharedNames[item.id],
          illustration: null
        }))
    ]
  : standardCatalog;
const key = profileStorageKey(profile);
document.documentElement.dataset.profile = profile;
// True until someone picks a profile for the first time (Elin 2026-12-21: new users
// choose a profile on an open list instead of landing in Balance).
let profileChosen = true;
try {
  profileChosen = Boolean(localStorage.getItem('min-traningsbok-profile'));
} catch (e) {}
function switchProfile(value) {
  if (value === profile && profileChosen) return;
  try {
    localStorage.setItem('min-traningsbok-profile', value);
    location.reload();
  } catch (e) {
    alert('Profilvalet kunde inte sparas.');
  }
}
let db = { versions: isActiveLife ? [] : [{ id: 1, ids: ['E001', 'E002', 'E003'], logs: [] }] };
let storage = true,
  hadSavedProgram = false;
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    db = JSON.parse(raw);
    hadSavedProgram = true;
  }
  localStorage.setItem(key, JSON.stringify(db));
} catch (e) {
  storage = false;
}
const standardPasses = [
  { id: 'P001', name: 'Ben, balans & spänst', ids: ['E001', 'E002', 'E003'], duration: 'Ca 12 min' },
  { id: 'P002', name: 'Höftrörlighet & sätesstyrka', ids: ['E004', 'E005'], equipment: 'Vägg', duration: 'Ca 8 min' },
  { id: 'P003', name: 'Skidstyrka & höftkontroll', ids: ['E006', 'E007', 'E008', 'E009'], duration: 'Ca 15 min' },
  {
    id: 'P004',
    name: 'Bålkontroll & bäckenstabilitet',
    ids: ['E010', 'E011'],
    equipment: 'Foam roller, kloss',
    duration: 'Ca 8 min'
  },
  {
    id: 'P005',
    name: 'Axlar & stående bålstyrka',
    ids: ['E012', 'E013'],
    equipment: 'Hantlar',
    duration: 'Ca 8 min'
  },
  {
    id: 'P006',
    name: 'Bålstyrka med hantlar',
    ids: ['E014', 'E015', 'E016'],
    equipment: 'Hantel',
    duration: '8 min · 3 varv'
  },
  {
    id: 'P007',
    name: 'Stretch – bröst, axlar & övre rygg',
    ids: ['E017', 'E018', 'E019'],
    equipment: 'Vägg',
    duration: 'Ca 4–6 min'
  },
  {
    id: 'P008',
    name: 'Posture & Glutes',
    minutes: 50,
    place: 'Gym',
    full: true,
    duration: 'Ca 50 min',
    ids: ['E030', 'E031', 'E032', 'E033', 'E034', 'E029', 'E039'],
    equipment: 'Gymutrustning'
  },
  {
    id: 'P009',
    name: 'Strength & Shape',
    minutes: 50,
    place: 'Gym',
    full: true,
    duration: 'Ca 50 min',
    ids: ['E035', 'E036', 'E020', 'E037', 'E034', 'E038', 'E022', 'E012'],
    equipment: 'Gymutrustning'
  },
  {
    id: 'P010',
    name: 'Full Body Gym Strength',
    minutes: 45,
    place: 'Gym',
    full: true,
    duration: 'Ca 45 min',
    ids: ['E032', 'E030', 'E031', 'E034', 'E041', 'E023', 'E014'],
    equipment: 'Gymutrustning'
  },
  {
    id: 'P011',
    name: 'Running & Ski Strength',
    minutes: 50,
    place: 'Gym',
    full: true,
    duration: 'Ca 50 min',
    ids: ['E036', 'E020', 'E029', 'E035', 'E034', 'E039', 'E008'],
    equipment: 'Gymutrustning'
  },
  {
    id: 'P012',
    name: 'Core & Upper Body',
    minutes: 50,
    place: 'Gym',
    full: true,
    duration: 'Ca 50 min',
    ids: ['E030', 'E032', 'E033', 'E034', 'E040', 'E022', 'E038', 'E013'],
    equipment: 'Gymutrustning'
  },
  {
    id: 'P013',
    name: 'Full Body Express',
    minutes: 30,
    place: 'Gym',
    full: true,
    duration: 'Ca 30 min',
    ids: ['E032', 'E035', 'E034', 'E031', 'E023'],
    equipment: 'Gymutrustning'
  },
  {
    id: 'P014',
    name: 'Full Body Strength',
    minutes: 35,
    place: 'Hemma',
    full: true,
    duration: 'Ca 35 min',
    ids: ['E028', 'E025', 'E027', 'E018', 'E024', 'E029', 'E022'],
    equipment: 'Stol, Miniband'
  },
  {
    id: 'P015',
    name: 'Pilates Inspired',
    minutes: 30,
    place: 'Hemma',
    full: true,
    duration: 'Ca 30 min',
    ids: ['E005', 'E024', 'E018', 'E027', 'E023', 'E011', 'E029'],
    equipment: 'Miniband, Kloss, Vägg'
  },
  {
    id: 'P016',
    name: 'Strength & Balance',
    minutes: 35,
    place: 'Hemma',
    full: true,
    duration: 'Ca 35 min',
    ids: ['E020', 'E003', 'E027', 'E018', 'E029', 'E023', 'E002'],
    equipment: ''
  },
  {
    id: 'P017',
    name: 'Full Body Flow',
    minutes: 25,
    place: 'Hemma',
    full: true,
    duration: 'Ca 25 min',
    ids: ['E021', 'E005', 'E027', 'E018', 'E022'],
    equipment: 'Vägg'
  },
  {
    id: 'P018',
    name: 'Home Strength Express',
    minutes: 15,
    place: 'Hemma',
    full: true,
    duration: 'Ca 15 min',
    ids: ['E028', 'E025', 'E027', 'E018', 'E022'],
    equipment: 'Stol, Miniband'
  },
  {
    id: 'P019',
    name: 'Slow & Controlled',
    minutes: 35,
    place: 'Hemma',
    full: true,
    duration: 'Ca 35 min',
    ids: ['E020', 'E025', 'E003', 'E027', 'E026', 'E029', 'E023'],
    equipment: 'Miniband'
  },
  {
    id: 'P020',
    name: 'Glutes & Core',
    minutes: 20,
    place: 'Hemma',
    full: false,
    duration: 'Ca 20 min',
    ids: ['E024', 'E025', 'E022', 'E023'],
    equipment: 'Miniband'
  },
  {
    id: 'P021',
    name: 'Posture & Shoulders',
    minutes: 15,
    place: 'Hemma',
    full: false,
    duration: 'Ca 15 min',
    ids: ['E026', 'E018', 'E017'],
    equipment: 'Miniband'
  },
  {
    id: 'P022',
    name: 'Running & Ski Balance',
    minutes: 15,
    place: 'Hemma',
    full: false,
    duration: 'Ca 15 min',
    ids: ['E024', 'E009', 'E003', 'E029', 'E008'],
    equipment: 'Miniband'
  },
  {
    id: 'P023',
    name: 'Core & Control',
    minutes: 15,
    place: 'Hemma',
    full: false,
    duration: 'Ca 15 min',
    ids: ['E022', 'E023', 'E011', 'E010'],
    equipment: 'Kloss, Foam roller'
  },
  {
    id: 'P024',
    name: 'Mobility & Recovery',
    minutes: 15,
    place: 'Hemma',
    full: false,
    duration: 'Ca 15 min',
    ids: ['E004', 'E007', 'E042', 'E017'],
    equipment: 'Foam roller'
  },
  {
    id: 'P025',
    name: 'Office Reset',
    office: true,
    minutes: 5,
    place: 'Hemma',
    full: false,
    duration: 'Ca 5 min',
    ids: ['E019', 'E017', 'E028'],
    equipment: 'Stol'
  },
  {
    id: 'P026',
    name: 'Full Body – Restart',
    minutes: 35,
    place: 'Gym',
    full: true,
    duration: 'Ca 35 min',
    ids: ['E032', 'E030', 'E034', 'E040', 'E022'],
    equipment: 'Gymutrustning',
    maleOnly: true
  },
  {
    id: 'P027',
    name: 'Chest & Back',
    minutes: 50,
    place: 'Gym',
    full: true,
    duration: 'Ca 50 min',
    ids: ['E032', 'E034', 'E030', 'E035', 'E038', 'E039'],
    equipment: 'Gymutrustning',
    maleOnly: true
  },
  {
    id: 'P028',
    name: 'Shoulders & Arms',
    minutes: 45,
    place: 'Gym',
    full: true,
    duration: 'Ca 45 min',
    ids: ['E036', 'E034', 'E030', 'E037', 'E041', 'E038', 'E023'],
    equipment: 'Gymutrustning',
    maleOnly: true
  },
  {
    id: 'P029',
    name: 'Ski Strength',
    minutes: 45,
    place: 'Gym',
    full: true,
    duration: 'Ca 45 min',
    ids: ['E032', 'E036', 'E029', 'E035', 'E034', 'E039'],
    equipment: 'Gymutrustning',
    maleOnly: true
  },
  {
    id: 'P030',
    name: 'Full Body – Strength',
    minutes: 50,
    place: 'Gym',
    full: true,
    duration: 'Ca 50 min',
    ids: ['E032', 'E030', 'E034', 'E040', 'E037', 'E041', 'E022'],
    equipment: 'Gymutrustning',
    maleOnly: true
  },
  {
    id: 'P031',
    name: 'Full Body – Express',
    minutes: 30,
    place: 'Gym',
    full: true,
    duration: 'Ca 30 min',
    ids: ['E032', 'E035', 'E034', 'E036', 'E023'],
    equipment: 'Gymutrustning',
    maleOnly: true
  },
  {
    id: 'P032',
    name: 'Glutes & Hamstrings',
    minutes: 50,
    place: 'Gym',
    full: false,
    duration: 'Ca 50 min',
    ids: ['E031', 'E036', 'E040', 'E020', 'E029', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P033',
    name: 'Legs & Glutes',
    minutes: 50,
    place: 'Gym',
    full: false,
    duration: 'Ca 50 min',
    ids: ['E032', 'E031', 'E020', 'E040', 'E029', 'E024'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P034',
    name: 'Upper Body Sculpt',
    minutes: 45,
    place: 'Gym',
    full: false,
    duration: 'Ca 45 min',
    ids: ['E030', 'E034', 'E035', 'E037', 'E038', 'E041'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P035',
    name: 'Back & Shoulders',
    minutes: 45,
    place: 'Gym',
    full: false,
    duration: 'Ca 45 min',
    ids: ['E035', 'E030', 'E033', 'E037', 'E034', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P036',
    name: 'Full Body Strength',
    minutes: 60,
    place: 'Gym',
    full: true,
    duration: 'Ca 60 min',
    ids: ['E032', 'E036', 'E034', 'E030', 'E031', 'E037', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P037',
    name: 'Glute Focus',
    minutes: 35,
    place: 'Gym',
    full: false,
    duration: 'Ca 35 min',
    ids: ['E031', 'E020', 'E024', 'E036'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P038',
    name: 'Core & Upper Body',
    minutes: 40,
    place: 'Gym',
    full: false,
    duration: 'Ca 40 min',
    ids: ['E030', 'E034', 'E037', 'E039', 'E022', 'E023'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P039',
    name: 'Athletic Lower Body',
    minutes: 45,
    place: 'Gym',
    full: false,
    duration: 'Ca 45 min',
    ids: ['E020', 'E032', 'E036', 'E029', 'E008', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P040',
    name: 'Full Body Express',
    minutes: 30,
    place: 'Gym',
    full: true,
    duration: 'Ca 30 min',
    ids: ['E032', 'E030', 'E034', 'E036', 'E022'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P041',
    name: 'Arms & Shoulders',
    minutes: 35,
    place: 'Gym',
    full: false,
    duration: 'Ca 35 min',
    ids: ['E037', 'E033', 'E041', 'E038', 'E034'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P042',
    name: 'Strength & Conditioning',
    minutes: 50,
    place: 'Gym',
    full: true,
    duration: 'Ca 50 min',
    ids: ['E032', 'E030', 'E034', 'E036', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: true,
    mobility: false
  },
  {
    id: 'P043',
    name: 'Mobility & Core',
    minutes: 20,
    place: 'Hemma / Gym',
    full: false,
    duration: 'Ca 20 min',
    ids: ['E042', 'E004', 'E017', 'E022', 'E023'],
    equipment: 'Gymutrustning',
    profileOnly: 'sculpt',
    conditioning: false,
    mobility: true
  },
  {
    id: 'P044',
    name: 'Push Strength',
    minutes: 50,
    place: 'Gym',
    full: false,
    duration: 'Ca 50 min',
    ids: ['E034', 'E037', 'E038', 'E027', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P045',
    name: 'Pull Strength',
    minutes: 50,
    place: 'Gym',
    full: false,
    duration: 'Ca 50 min',
    ids: ['E035', 'E030', 'E033', 'E041', 'E023'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P046',
    name: 'Lower Body Strength',
    minutes: 50,
    place: 'Gym',
    full: false,
    duration: 'Ca 50 min',
    ids: ['E032', 'E036', 'E040', 'E020', 'E029', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P047',
    name: 'Chest & Back',
    minutes: 50,
    place: 'Gym',
    full: false,
    duration: 'Ca 50 min',
    ids: ['E034', 'E030', 'E035', 'E027', 'E033', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P048',
    name: 'Shoulders & Arms',
    minutes: 45,
    place: 'Gym',
    full: false,
    duration: 'Ca 45 min',
    ids: ['E037', 'E033', 'E041', 'E038', 'E034', 'E035'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P049',
    name: 'Full Body Strength',
    minutes: 60,
    place: 'Gym',
    full: true,
    duration: 'Ca 60 min',
    ids: ['E032', 'E036', 'E034', 'E030', 'E035', 'E037', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P050',
    name: 'Athletic Performance',
    minutes: 45,
    place: 'Gym',
    full: true,
    duration: 'Ca 45 min',
    ids: ['E020', 'E032', 'E036', 'E029', 'E030', 'E034', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P051',
    name: 'Posterior Chain',
    minutes: 45,
    place: 'Gym',
    full: false,
    duration: 'Ca 45 min',
    ids: ['E036', 'E031', 'E040', 'E030', 'E029', 'E023'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P052',
    name: 'Full Body Express',
    minutes: 30,
    place: 'Gym',
    full: true,
    duration: 'Ca 30 min',
    ids: ['E032', 'E035', 'E034', 'E036', 'E022'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P053',
    name: 'Upper Body Hypertrophy',
    minutes: 50,
    place: 'Gym',
    full: false,
    duration: 'Ca 50 min',
    ids: ['E034', 'E030', 'E035', 'E037', 'E041', 'E038'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: false
  },
  {
    id: 'P054',
    name: 'Strength & Conditioning',
    minutes: 50,
    place: 'Gym',
    full: true,
    duration: 'Ca 50 min',
    ids: ['E032', 'E036', 'E030', 'E034', 'E039'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: true,
    mobility: false
  },
  {
    id: 'P055',
    name: 'Mobility & Core',
    minutes: 20,
    place: 'Hemma / Gym',
    full: false,
    duration: 'Ca 20 min',
    ids: ['E042', 'E004', 'E017', 'E022', 'E023'],
    equipment: 'Gymutrustning',
    profileOnly: 'performance',
    conditioning: false,
    mobility: true
  }
];
const passes = isActiveLife ? [...activeLifePasses] : standardPasses;
// Pass names in Swedish everywhere; the English original stays as englishName.
for (const pass of [
  ...passes,
  ...(typeof additionalPasses !== 'undefined' ? additionalPasses : []),
  ...Object.values(typeof officeResets !== 'undefined' ? officeResets : {})
]) {
  const swedish = pass && swedishPassNames[pass.id];
  if (swedish && pass.name !== swedish) {
    pass.englishName = pass.englishName || pass.name;
    pass.name = swedish;
  }
}
if (isActiveLife) passes.push(...supportPasses.filter(pass => pass.profiles?.includes(profile)));
passes.push({
  ...morningSwing,
  office: true,
  allProfiles: true,
  minutes: 3,
  duration: 'Ca 3 min',
  place: 'Hemma / Gym',
  ids: Object.keys(morningSwing.doses)
});
passes.push({
  ...wholeBodyStretch,
  office: true,
  allProfiles: true,
  // Too advanced for Active Life (Elin 2026-12-26).
  skipProfiles: ['active-life'],
  minutes: 8,
  duration: 'Ca 8 min',
  place: 'Hemma / Gym',
  ids: Object.keys(wholeBodyStretch.doses)
});
passes.push({
  ...bandPosture,
  office: true,
  allProfiles: true,
  minutes: 7,
  duration: 'Ca 7 min',
  place: 'Hemma / Gym',
  ids: Object.keys(bandPosture.doses)
});
if (!isActiveLife) {
  passes.push(
    ...supportPasses.filter(
      pass => (!pass.profiles || pass.profiles.includes(profile)) && !pass.waitsForImages
    )
  );
  const office = officeResets[profile];
  passes.push({
    ...office,
    office: true,
    minutes: 5,
    duration: 'Ca 5 min',
    place: 'Hemma',
    ids: Object.keys(office.doses)
  });
}
passes.push(...additionalPasses.filter(pass => profileCanUsePass(pass) && !pass.waitsForImages));
// Own passes (roadmap step 8, own-passes.js): db.ownPasses as pass objects. A
// deleted own pass that has been done stays (hidden) so its history still opens.
function ownPassObject(own) {
  return {
    id: own.id,
    name: own.name,
    place: own.place || 'Gym',
    ids: [...(own.ids || [])],
    own: true,
    hidden: Boolean(own.deleted),
    minutes: own.minutes || 30,
    duration: 'Ca ' + (own.minutes || 30) + ' min'
  };
}
// Own passes and own exercises are shared by Balance, Build Up, Sculpt and
// Performance (Elin 2026-12-19), not Active Life. The shared copy lives in
// localStorage 'min-traningsbok-own-v1'; each of the four profiles also keeps a
// mirror in its db, so backups carry them. At start-up all copies are merged by
// id, the most recently changed (`updated`) entry winning; deletions are kept as
// `deleted` entries so an older mirror cannot bring them back.
const ownSharedKey = 'min-traningsbok-own-v1';
const ownSharedProfiles = ['female', 'male', 'sculpt', 'performance'];
function ownStamp(item) {
  return Date.parse(item?.updated || item?.created || 0) || 0;
}
function mergeOwnLists(...lists) {
  const byId = new Map();
  for (const item of lists.flat()) {
    if (!item?.id) continue;
    const known = byId.get(item.id);
    if (!known || ownStamp(item) > ownStamp(known)) byId.set(item.id, item);
  }
  return [...byId.values()];
}
function loadOwnShared() {
  const sources = [];
  try {
    sources.push(JSON.parse(localStorage.getItem(ownSharedKey) || '{}'));
  } catch (e) {}
  for (const name of ownSharedProfiles) {
    if (name === profile) {
      sources.push(db);
      continue;
    }
    try {
      sources.push(JSON.parse(localStorage.getItem(profileStorageKey(name)) || '{}'));
    } catch (e) {}
  }
  const shared = {
    ownPasses: mergeOwnLists(...sources.map(item => (Array.isArray(item?.ownPasses) ? item.ownPasses : []))),
    ownExercises: mergeOwnLists(
      ...sources.map(item => (Array.isArray(item?.ownExercises) ? item.ownExercises : []))
    )
  };
  try {
    localStorage.setItem(ownSharedKey, JSON.stringify(shared));
  } catch (e) {}
  return shared;
}
function saveOwnShared() {
  if (isActiveLife) return;
  try {
    localStorage.setItem(
      ownSharedKey,
      JSON.stringify({ ownPasses: db.ownPasses || [], ownExercises: db.ownExercises || [] })
    );
  } catch (e) {}
}
const ownShared = loadOwnShared();
if (!isActiveLife) {
  if (ownShared.ownPasses.length) db.ownPasses = ownShared.ownPasses;
  if (ownShared.ownExercises.length) db.ownExercises = ownShared.ownExercises;
  for (const own of Array.isArray(db.ownPasses) ? db.ownPasses : []) {
    if (own?.id && Array.isArray(own.ids)) passes.push(ownPassObject(own));
  }
}
const catalogById = new Map(bank.map(exercise => [exercise.id, exercise]));
const sharedCatalogById = new Map(
  [...standardCatalog, ...activeCatalog].map(exercise => [exercise.id, exercise])
);
// Own exercises (roadmap step 8, round 2, own-passes.js): db.ownExercises as
// exercises in the profile's bank, so passes, the library, swaps, weights,
// thumbs, the history and the muscle maps can use them like any other.
const ownExerciseEquipment = [
  'Hantlar',
  'Kettlebell',
  'Skivstång',
  'Kabelmaskin',
  'Gymmaskin',
  'Bänk',
  'Miniband',
  'Gummiband',
  'Foam roller',
  'Matta',
  'Stol',
  'Vägg'
];
const ownExerciseCategories = { strength: 'Styrka', mobility: 'Rörlighet', conditioning: 'Kondition' };
function ownExerciseObject(own) {
  const category = Object.hasOwn(ownExerciseCategories, own.category) ? own.category : 'strength';
  // Chosen in the form (Elin 2026-12-25); the weight unit follows the equipment.
  const equipment = Array.isArray(own.equipment) ? own.equipment.filter(item => ownExerciseEquipment.includes(item)) : [];
  const weight = equipment.includes('Skivstång')
    ? 'barbell'
    : equipment.includes('Hantlar')
      ? 'dumbbell'
      : equipment.includes('Kettlebell')
        ? 'kettlebell'
        : equipment.some(item => item === 'Gymmaskin' || item === 'Kabelmaskin')
          ? 'machine'
          : 'load';
  return {
    id: own.id,
    name: own.name,
    own: true,
    photo: own.photo || '',
    ownDose: own.dose || '',
    category,
    primary: Array.isArray(own.primary) && own.primary.length ? [...own.primary] : ['Bål'],
    secondary: [],
    technique: own.technique || '',
    equipment_required: equipment,
    ...(category === 'strength' ? { weight } : {})
  };
}
function registerOwnExercise(own, inBank = true) {
  const exercise = ownExerciseObject(own);
  sharedCatalogById.set(exercise.id, exercise);
  if (!inBank) return exercise;
  catalogById.set(exercise.id, exercise);
  const index = bank.findIndex(item => item.id === exercise.id);
  if (own.deleted) {
    if (index >= 0) bank.splice(index, 1);
  } else if (index >= 0) bank[index] = exercise;
  else bank.push(exercise);
  return exercise;
}
for (const own of isActiveLife ? ownShared.ownExercises : db.ownExercises || []) {
  if (own?.id) registerOwnExercise(own, !isActiveLife);
}
for (const pass of passes) {
  const program = revisedPrograms[pass.id];
  if (!program || !profileCanUsePass(pass)) continue;
  const previousIds = pass.ids;
  Object.assign(
    pass,
    defineProgram(pass, program, id => catalogById.get(id)),
    { previousIds }
  );
}
db.versions.forEach(v => {
  if (!v.pass) v.pass = 'P001';
});
for (const p of passes) {
  if (!db.versions.some(v => v.pass === p.id))
    db.versions.push({
      id: Math.max(0, ...db.versions.map(v => v.id)) + 1,
      pass: p.id,
      ids: [...p.ids],
      logs: [],
      programRevision: p.programRevision
    });
}
// An office pass whose exercise list grew: an unchanged saved version follows.
for (const p of passes) {
  if (!p.office || !p.previousIds) continue;
  const olds = Array.isArray(p.previousIds[0]) ? p.previousIds : [p.previousIds];
  for (const version of db.versions)
    if (version.pass === p.id && olds.some(ids => ids.join() === version.ids.join())) version.ids = [...p.ids];
}
// An own pass changed in another profile: this profile's version follows it.
for (const p of passes) {
  if (!p.own) continue;
  for (const version of db.versions)
    if (version.pass === p.id && version.ids.join() !== p.ids.join()) version.ids = [...p.ids];
}
let active = null,
  session = [],
  rating = 0,
  ending = false;
const app = document.getElementById('app');
const esc = s =>
  String(s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const get = id =>
  catalogById.get(id) ||
  (sharedCatalogById.has(id) ? { ...sharedCatalogById.get(id), illustration: null } : null);
const score = v => {
  let r = v.logs.filter(l => l.rating);
  return r.length ? r.reduce((a, l) => a + l.rating, 0) / r.length : 0;
};
const count = v => v.logs.filter(l => l.rating).length;
const ranked = id =>
  db.versions
    .filter(v => !id || v.pass === id)
    .sort(
      (a, b) =>
        score(b) - score(a) ||
        count(b) - count(a) ||
        (b.logs.at(-1)?.date || '').localeCompare(a.logs.at(-1)?.date || '')
    );
function persist() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if ((saved?.historyRevision ?? 0) !== (db.historyRevision ?? 0)) {
      location.reload();
      return false;
    }
    localStorage.setItem(key, JSON.stringify(db));
    return true;
  } catch (e) {
    storage = false;
    return false;
  }
}
window.addEventListener('storage', event => {
  if (event.storageArea !== localStorage || event.key !== key || !event.newValue) return;
  try {
    const saved = JSON.parse(event.newValue);
    if ((saved?.historyRevision ?? 0) !== (db.historyRevision ?? 0)) location.reload();
  } catch (e) {}
});
function migrate4() {
  if (db.migrated4) return;
  const swaps = { E001: 'E020', E006: 'E021', E015: 'E022', E016: 'E023' };
  for (const p of passes) {
    const v = db.versions.filter(x => x.pass === p.id).sort((a, b) => b.id - a.id)[0];
    if (v && !v.programRevision && v.ids.some(id => swaps[id]))
      db.versions.push({
        id: Math.max(...db.versions.map(x => x.id)) + 1,
        pass: p.id,
        ids: [...new Set(v.ids.map(id => swaps[id] || id))],
        logs: []
      });
  }
  // These exercises used to be hidden here. They are part of today's passes,
  // so they are no longer hidden (see restoreMigratedArchive).
  db.migrated4 = true;
  db.restoredArchive4 = true;
  persist();
}
// Undo the hiding that older versions of migrate4 did. Only when all four are
// hidden, which means the migration did it rather than the user.
function restoreMigratedArchive() {
  if (db.restoredArchive4) return;
  const migrated = ['E001', 'E006', 'E015', 'E016'];
  if (migrated.every(id => (db.archived || []).includes(id)))
    db.archived = db.archived.filter(id => !migrated.includes(id));
  db.restoredArchive4 = true;
}
function organize41() {
  if (db.organized41) return;
  const additions = {
    P009: ['E012'],
    P010: ['E014'],
    P011: ['E008'],
    P012: ['E013'],
    P016: ['E002'],
    P022: ['E008'],
    P023: ['E010']
  };
  for (const p of passes) {
    if (!additions[p.id]) continue;
    const v = latest(p);
    if (v.programRevision) continue;
    const ids = [
      ...new Set([...v.ids, ...additions[p.id].filter(id => !(db.archived || []).includes(id))])
    ];
    if (ids.join() !== v.ids.join())
      db.versions.push({
        id: Math.max(...db.versions.map(x => x.id)) + 1,
        pass: p.id,
        ids,
        logs: []
      });
  }
  db.organized41 = true;
  persist();
}
let sharedArchived = [];
function applySharedArchive() {
  for (const pass of passes) {
    const version = latest(pass);
    if (version) version.ids = version.ids.filter(id => !sharedArchived.includes(id));
  }
  persist();
}
async function loadSharedArchive() {
  try {
    const response = await fetch('shared-archive.json', { cache: 'no-store' });
    if (!response.ok) throw Error();
    const data = await response.json();
    if (!Array.isArray(data.archived)) throw Error();
    sharedArchived = data.archived.filter(id => get(id));
    try {
      localStorage.setItem('min-traningsbok-shared-archive', JSON.stringify(sharedArchived));
    } catch (e) {}
  } catch (e) {
    try {
      sharedArchived = JSON.parse(localStorage.getItem('min-traningsbok-shared-archive') || '[]');
    } catch (e) {}
  }
  applySharedArchive();
  // Only redraw the passbank if it is still showing, so an open pass is not replaced.
  if (!document.getElementById('app').firstElementChild || document.querySelector('.passbank-header')) home();
}
// A device preference per profile, separate from the training history.
const trainingPlaceKey = 'min-traningsbok-place-' + profile;
// Only Balance and Build Up have the place choice (Elin 2026-12-20).
const placeChoiceProfiles = ['female', 'male'];
function preferredPlace() {
  if (!placeChoiceProfiles.includes(profile)) return 'Alla';
  try {
    const saved = localStorage.getItem(trainingPlaceKey);
    if (['Hemma', 'Gym'].includes(saved)) return saved;
  } catch (e) {}
  return 'Alla';
}
let placeFilter = preferredPlace(),
  timeFilter = '',
  passFiltersOpen = false,
  categoryFilter = '';
