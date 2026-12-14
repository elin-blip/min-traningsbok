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
// A pass opened from the history in another profile, or the way back to it,
// once the shared archive has redrawn the passbank.
Promise.resolve(loadSharedArchive()).finally(() => {
  if (typeof resumeNavigation === 'function') resumeNavigation();
});
showFeedbackReceipt();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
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
