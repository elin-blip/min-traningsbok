function updateWarmupExercise() {
  if (db.warmupStepJacks) return;
  for (const version of db.versions) {
    if (version.pass !== 'U001' || !version.ids.includes('E043')) continue;
    version.ids = version.ids.includes('E046')
      ? version.ids.filter(id => id !== 'E043')
      : version.ids.map(id => (id === 'E043' ? 'E046' : id));
  }
  db.warmupStepJacks = true;
}

if (!isActiveLife) {
  if (hadSavedProgram) {
    migrate4();
    restoreMigratedArchive();
    organize41();
  } else {
    db.migrated4 = true;
    db.restoredArchive4 = true;
    db.organized41 = true;
  }
  updateWarmupExercise();
}
markOutdoorPasses();
initializeProgramUpdates();
consolidateStoredPasses();
applyReorderedPrograms();
if (typeof applyPerformanceUpdate === 'function') applyPerformanceUpdate();
if (typeof applyBuildUpUpdate === 'function') applyBuildUpUpdate();
if (typeof applySculptUpdate === 'function') applySculptUpdate();
// Guarded: a phone can briefly hold an older passes.js from its cache.
if (typeof foldRoutineTicks === 'function') foldRoutineTicks();
// Thumbs waiting for the weekly e-mail go out when the app is opened, too.
if (typeof sendThumbs === 'function') sendThumbs();
if (typeof reportVisit === 'function') setTimeout(reportVisit, 3000);
// A pass opened from the history in another profile, or the way back to it,
// once the shared archive has redrawn the passbank.
// Back to the last place at once: the shared archive can take long to load on a
// slow gym network, and the pass must not wait for it (Elin 2026-12-21).
if (typeof resumeLastPlace === 'function') {
  let hasNavigation = false;
  try {
    hasNavigation = Boolean(sessionStorage.getItem(navigationKey));
  } catch (e) {}
  if (!hasNavigation) resumeLastPlace();
  setTimeout(() => (resumeReady = true), 1600);
}
Promise.resolve(loadSharedArchive()).finally(() => {
  if (typeof resumeNavigation === 'function') resumeNavigation();
});
showFeedbackReceipt();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // The worker asks every open page whether it can update itself; pages that do
  // not answer (old versions) are reloaded by the worker (Elin 2026-12-25).
  navigator.serviceWorker.addEventListener('message', event => {
    if (event.data?.type === 'version-check') {
      event.ports[0]?.postMessage('ok');
      checkForNewVersion();
    }
  });
  // Ask for a new worker whenever the app comes back to the screen.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible')
      navigator.serviceWorker.getRegistration().then(reg => reg?.update()).catch(() => {});
  });
  window.addEventListener(
    'load',
    () => navigator.serviceWorker.register('./illustration-cache.js').catch(() => {}),
    { once: true }
  );
}

// Ask the browser to keep this app's storage (history) even when space runs low
// or storage would otherwise be cleared. Harmless where unsupported; asked on every
// launch since Safari may only grant it for the current session.
try {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
} catch (e) {}

// The app decides scroll positions itself (top of a pass, back to the history);
// the browser must not restore an old position after a reload.
try {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
} catch (e) {}

// New app version: when the app comes back to the screen it checks index.html
// for a newer ?v= and reloads, but only on the passbank, never in a pass
// (Elin 2026-12-15). A home-screen app otherwise keeps the old version until
// it is closed. The new URL carries the version so the browser cache is skipped.
const runningVersion = (document.querySelector('script[src*="?v="]')?.src.match(/[?&]v=([^&]+)/) ||
  [])[1];
let waitingVersion = null;
function showingPassbank() {
  return Boolean(document.getElementById('suggestions-title')) && !document.querySelector('dialog[open]');
}
function applyWaitingVersion() {
  if (!waitingVersion || !showingPassbank()) return;
  try {
    if (sessionStorage.getItem('min-traningsbok-reloaded-for') === waitingVersion) return;
    sessionStorage.setItem('min-traningsbok-reloaded-for', waitingVersion);
    // Remember where on the page the person was, to come back there (Elin 2026-12-23).
    sessionStorage.setItem('min-traningsbok-restore-y', String(Math.round(scrollY)));
  } catch (e) {}
  location.replace(location.pathname + '?u=' + encodeURIComponent(waitingVersion));
}
async function checkForNewVersion() {
  if (!runningVersion || document.visibilityState !== 'visible') return;
  try {
    const response = await fetch('index.html?check=' + Date.now(), { cache: 'no-store' });
    const latest = ((await response.text()).match(/\?v=([0-9A-Za-z._-]+)/) || [])[1];
    if (latest && latest !== runningVersion) {
      waitingVersion = latest;
      applyWaitingVersion();
    }
  } catch (e) {}
}
document.addEventListener('visibilitychange', checkForNewVersion);
// Leaving a pass for the passbank picks up a version found while training.
if (typeof home === 'function') {
  const showHome = home;
  home = function (...args) {
    const result = showHome.apply(this, args);
    setTimeout(applyWaitingVersion, 0);
    return result;
  };
}

// After an update reload, go back to the same place on the page.
(() => {
  let y = null;
  try {
    y = sessionStorage.getItem('min-traningsbok-restore-y');
    sessionStorage.removeItem('min-traningsbok-restore-y');
  } catch (e) {}
  if (!y) return;
  const target = Number(y) || 0;
  [0, 120, 400, 1000].forEach(ms => setTimeout(() => { if (showingPassbank()) scrollTo(0, target); }, ms));
})();
