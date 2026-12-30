// 2026-12-26 (Elin): the app moves to mintraningsbok.se. Saved data belongs to a
// web address, so it cannot follow by itself. On the old address:
// - nothing saved → straight on to the new address;
// - training saved → a move card: "Flytta min träning" copies everything, and
//   "Hämta min träning" under Min data in the new app pastes it in.
// Nothing shows until the new address answers, so this is inert before that.
const newHome = 'https://mintraningsbok.se/';
const onOldHome = location.hostname === 'elin-blip.github.io';
const movePrefix = 'MINTRANINGSBOK-FLYTT:';
const moveSkip =
  /^min-traningsbok-(app-version|installed|install-top-closed|install-dismissed|resume|snapshots|need-open|build-notice-dismissed|visit-sent)$/;
const profileDataKey = /^min-traningsbok(-[a-z-]+)?-v1$/;

function moveKeys() {
  const keys = {};
  for (let i = 0; i < localStorage.length; i++) {
    const storageKey = localStorage.key(i);
    if (storageKey?.startsWith('min-traningsbok') && !moveSkip.test(storageKey))
      keys[storageKey] = localStorage.getItem(storageKey);
  }
  return keys;
}

function hasSavedTraining() {
  try {
    return Object.values(historyByProfile()).some(
      data =>
        data?.versions?.some(version => version.logs?.length) ||
        data?.ownPasses?.length ||
        data?.ownExercises?.length ||
        data?.manualActivity?.length
    );
  } catch (e) {
    return false;
  }
}

// The new address counts as ready when its app icon loads over https.
function newHomeReady() {
  return new Promise(resolve => {
    const image = new Image();
    const timer = setTimeout(() => resolve(false), 8000);
    image.onload = () => {
      clearTimeout(timer);
      resolve(true);
    };
    image.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    image.src = newHome + 'icons/app-192.png?ready=' + Date.now();
  });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    let done = false;
    try {
      done = document.execCommand('copy');
    } catch (err) {}
    area.remove();
    return done;
  }
}

async function copyMove() {
  const text = movePrefix + JSON.stringify({ v: 1, at: new Date().toISOString(), keys: moveKeys() });
  const done = await copyText(text);
  const card = document.querySelector('.move-card');
  if (!card) return;
  card.querySelector('.move-start').hidden = true;
  card.querySelector('.move-steps').hidden = false;
  card.querySelector('.move-status').textContent = done
    ? 'Din träning är kopierad.'
    : 'Det gick inte att kopiera. Försök igen.';
}

function closeMoveCard() {
  document.querySelector('.move-card')?.remove();
  try {
    sessionStorage.setItem('min-traningsbok-move-later', '1');
  } catch (e) {}
}

function showMoveCard() {
  if (document.querySelector('.move-card')) return;
  const card = document.createElement('div');
  card.className = 'move-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', 'Appen har flyttat');
  card.innerHTML = `<div class="move-box">
    <h2>Appen har flyttat</h2>
    <p>Min Träningsbok finns nu på <b>mintraningsbok.se</b>. Ta med din träning, så finns allt kvar där.</p>
    <div class="move-start">
      <button class="move-main" onclick="copyMove()">Flytta min träning</button>
      <button class="move-later" onclick="closeMoveCard()">Senare</button>
    </div>
    <div class="move-steps" hidden>
      <p class="move-status" role="status"></p>
      <button class="move-main" onclick="window.open(newHome, '_blank')">Öppna mintraningsbok.se</button>
      <ol>
        <li>Lägg till appen på hemskärmen.</li>
        <li>Öppna nya appen, gå till <b>Min data</b> längst ner och tryck <b>Hämta min träning</b>.</li>
        <li>Ta bort den gamla appen från hemskärmen.</li>
      </ol>
      <button class="move-later" onclick="copyMove()">Kopiera igen</button>
      <button class="move-later" onclick="closeMoveCard()">Stäng</button>
    </div>
  </div>`;
  document.body.appendChild(card);
}

async function checkMove() {
  if (!onOldHome) return;
  try {
    if (sessionStorage.getItem('min-traningsbok-move-later')) return;
  } catch (e) {}
  if (!(await newHomeReady())) return;
  if (hasSavedTraining()) showMoveCard();
  else location.replace(newHome + '?flyttad=1');
}

// New address: "Hämta min träning" under Min data.
function moveImportButton() {
  if (onOldHome) return '';
  return `<button onclick="fetchMove()">Hämta min träning</button>`;
}

function moveStatus(text) {
  document.querySelector('.settings-panel').open = true;
  const status = document.getElementById('history-import-status');
  if (status) status.textContent = text;
}

async function fetchMove() {
  let text = '';
  try {
    text = await navigator.clipboard.readText();
  } catch (e) {}
  if (!text.startsWith(movePrefix))
    text = prompt('Klistra in din träning från den gamla appen:') || '';
  if (!text.trim()) return;
  let keys;
  try {
    if (!text.startsWith(movePrefix)) throw Error('Fel innehåll');
    keys = JSON.parse(text.slice(movePrefix.length)).keys;
    if (!keys || typeof keys !== 'object') throw Error('Fel innehåll');
  } catch (e) {
    moveStatus(
      'Det gick inte att hämta träningen. Tryck Flytta min träning i den gamla appen och försök igen.'
    );
    return;
  }
  if (!confirm('Lägga in träningen från den gamla appen? Det som redan finns här finns kvar.')) return;
  try {
    const empty = !hasSavedTraining();
    const merged = {};
    for (const [storageKey, raw] of Object.entries(keys)) {
      if (!storageKey.startsWith('min-traningsbok') || typeof raw !== 'string') continue;
      if (empty) {
        localStorage.setItem(storageKey, raw);
        continue;
      }
      const name = Object.keys(trainingProfiles).find(p => profileStorageKey(p) === storageKey);
      if (name && profileDataKey.test(storageKey)) {
        merged[name] = mergeBackupProfile(historyByProfile()[name], JSON.parse(raw));
      } else if (localStorage.getItem(storageKey) === null) {
        localStorage.setItem(storageKey, raw);
      }
    }
    if (Object.keys(merged).length) writeHistoryBundle(merged);
    try {
      sessionStorage.setItem('min-traningsbok-moved', '1');
    } catch (e) {}
    location.reload();
  } catch (e) {
    moveStatus('Det gick inte att lägga in träningen. Försök igen.');
  }
}

// After a move or an automatic redirect: a short note on the new address.
function moveNotice() {
  let moved = false;
  try {
    moved = sessionStorage.getItem('min-traningsbok-moved') === '1';
    sessionStorage.removeItem('min-traningsbok-moved');
  } catch (e) {}
  const redirected = new URLSearchParams(location.search).has('flyttad');
  if (redirected) history.replaceState(null, '', location.pathname + location.hash);
  if (moved) {
    moveStatus('Din träning är hämtad. Du kan ta bort den gamla appen från hemskärmen.');
    document.getElementById('history-import-status')?.scrollIntoView({ block: 'center' });
    return;
  }
  const standalone =
    navigator.standalone || window.matchMedia?.('(display-mode: standalone)').matches;
  if (!redirected || standalone) return;
  const note = document.createElement('div');
  note.className = 'move-card move-note';
  note.innerHTML = `<div class="move-box"><h2>Appen har flyttat hit</h2>
    <p>Lägg till appen på hemskärmen igen från den här adressen och ta bort den gamla.</p>
    <button class="move-main" onclick="this.closest('.move-card').remove()">Okej</button></div>`;
  document.body.appendChild(note);
}

window.addEventListener('load', () =>
  setTimeout(() => {
    moveNotice();
    checkMove();
  }, 1200)
);
