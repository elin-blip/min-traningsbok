function openFeedback(exerciseId, where) {
  const fromLibrary = where === 'library';
  const pass = fromLibrary ? null : passes.find(item => item.id === active?.pass);
  const exercise = exerciseId ? get(exerciseId) : null;
  const context = [
    exercise ? 'Övning: ' + exercise.name + ' (' + exercise.id + ')' : '',
    pass ? 'Pass: ' + pass.name + ' (' + pass.id + ')' : fromLibrary ? 'Biblioteket' : 'Allmänt önskemål'
  ]
    .filter(Boolean)
    .join(' · ');
  document.getElementById('feedback-context').textContent = context;
  document.getElementById('feedback-text').value = '';
  document.getElementById('feedback-status').textContent = '';
  document.getElementById('feedback-title').textContent = exercise
    ? 'Något konstigt med övningen?'
    : 'Skicka feedback';
  document.getElementById('feedback-text').placeholder = exercise
    ? 'Vad var konstigt? T.ex. bilden, texten eller dosen.'
    : '';
  document.getElementById('feedback-fields').hidden = false;
  const send = document.getElementById('feedback-send');
  send.hidden = false;
  send.disabled = false;
  document.getElementById('feedback-dialog').showModal();
}
function sendFeedback() {
  const field = document.getElementById('feedback-text');
  const text = field.value.trim();
  const status = document.getElementById('feedback-status');
  if (!text) {
    status.textContent = 'Skriv feedbacken först.';
    field.focus();
    return;
  }
  const returnUrl = new URL(location.href);
  returnUrl.hash = '';
  returnUrl.searchParams.set('feedback', 'skickad');
  const form = document.getElementById('feedback-delivery');
  form.elements._next.value = returnUrl.href;
  form.elements.Referens.value = document.getElementById('feedback-context').textContent;
  form.elements.Feedback.value = text;
  document.getElementById('feedback-send').disabled = true;
  status.textContent = 'Öppnar FormSubmit för att slutföra inskickningen…';
  form.submit();
}

function showFeedbackReceipt() {
  const url = new URL(location.href);
  if (url.searchParams.get('feedback') !== 'skickad') return;
  url.searchParams.delete('feedback');
  history.replaceState(history.state, '', url.href);
  document.getElementById('feedback-title').textContent = 'Tack för feedbacken';
  document.getElementById('feedback-fields').hidden = true;
  document.getElementById('feedback-send').hidden = true;
  document.getElementById('feedback-status').textContent = 'Meddelandet har skickats.';
  document.getElementById('feedback-dialog').showModal();
}

window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  const send = document.getElementById('feedback-send');
  if (send.disabled) {
    send.disabled = false;
    document.getElementById('feedback-status').textContent =
      'Texten finns kvar, försök gärna igen.';
  }
});

// Thumbs up/down per exercise. Saved on the device (db.exerciseThumbs, latest
// opinion per exercise) and queued (db.thumbsQueue) to be sent anonymously to
// Elin when a pass is registered: by e-mail through FormSubmit (like the
// feedback), or to a Google Form if one is filled in below (the URL ends in
// /formResponse and each field is its "entry.123…" name). Sharing is on by
// default and can be turned off in Min data.
// Elin's Google Form "Min Träningsbok tummar" (2026-12-15); each thumb becomes a row in
// the linked Google Sheet.
const thumbsForm = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSfEQs95jQjeJEO-OVdjffa2nj82LESLh7qlbJldrvECRus55Q/formResponse',
  fields: {
    profile: 'entry.940253172',
    pass: 'entry.1502763502',
    exercise: 'entry.1660541070',
    thumb: 'entry.1197103599',
    device: 'entry.1534598655'
  }
};
// Anonymous random code per device, so the sheet can tell devices apart (numbered there
// by first appearance). Elin's own device sends "Elin" instead.
const deviceKey = 'min-traningsbok-device';
function deviceCode() {
  if (isOwnerDevice()) return 'Elin';
  try {
    let code = localStorage.getItem(deviceKey);
    if (!code) {
      const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      code = Array.from({ length: 6 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
      localStorage.setItem(deviceKey, code);
    }
    return code;
  } catch (e) {
    return 'okänd';
  }
}
const shareThumbsKey = 'min-traningsbok-share-thumbs';
function shareThumbs() {
  try {
    return localStorage.getItem(shareThumbsKey) !== 'off';
  } catch (e) {
    return false;
  }
}
function setShareThumbs(on) {
  try {
    localStorage.setItem(shareThumbsKey, on ? 'on' : 'off');
  } catch (e) {}
}
// Thin line icons, like the ones in the Claude app.
const thumbIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.9 14 10h5.8a2 2 0 0 1 1.9 2.6l-2.3 8a2 2 0 0 1-1.9 1.4H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.8a2 2 0 0 0 1.8-1.1L12 2a3.1 3.1 0 0 1 3 3.9Z"/></svg>';
const flagIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>';
function exerciseThumbs(id, passId) {
  const current = db.exerciseThumbs?.[id]?.thumb;
  return `<span class="thumbs" data-id="${id}">${[
    ['up', thumbIcon, 'Bra övning'],
    ['down', `<span class="thumb-flip">${thumbIcon}</span>`, 'Inte min övning']
  ]
    .map(
      ([value, icon, label]) =>
        `<button type="button" class="thumb${current === value ? ' selected' : ''}" aria-pressed="${
          current === value
        }" aria-label="${label}" onclick="setThumb('${id}','${passId}','${value}')">${icon}</button>`
    )
    .join('')}<button type="button" class="thumb flag" aria-label="Något konstigt med övningen?" onclick="openFeedback('${id}'${passId === 'library' ? ",'library'" : ''})">${flagIcon}</button></span>`;
}
function setThumb(id, passId, value) {
  const thumbs = { ...(db.exerciseThumbs || {}) };
  const next = thumbs[id]?.thumb === value ? null : value;
  const at = new Date().toISOString();
  if (next) thumbs[id] = { thumb: next, at };
  else delete thumbs[id];
  const previous = { thumbs: db.exerciseThumbs, queue: db.thumbsQueue };
  db.exerciseThumbs = thumbs;
  db.thumbsQueue = [
    ...(db.thumbsQueue || []).filter(item => item.id !== id || item.thumb === 'swap'),
    ...(next ? [{ id, thumb: next, at, pass: passId }] : [])
  ].slice(-200);
  if (!persist()) {
    db.exerciseThumbs = previous.thumbs;
    db.thumbsQueue = previous.queue;
    return;
  }
  document.querySelectorAll(`.thumbs[data-id="${id}"] .thumb`).forEach(button => {
    const on = button.getAttribute('onclick').includes(`'${next}'`);
    button.classList.toggle('selected', Boolean(next) && on);
    button.setAttribute('aria-pressed', String(Boolean(next) && on));
  });
  // Send to the sheet a few seconds after the last tap (Elin 2026-12-16: rows
  // used to wait until the app was opened again or a pass was registered).
  clearTimeout(thumbsSendTimer);
  if (thumbsForm.url) thumbsSendTimer = setTimeout(sendThumbs, 4000);
}
let thumbsSendTimer = null;
// Leaving the app sends what is still waiting.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && thumbsForm.url) sendThumbs();
});
// Thumbs are collected on the device and sent at most once a week, as one
// e-mail through the same FormSubmit address as the feedback. Elin's own
// device is marked (five quick taps on "Min data", see markOwnerDevice) so her
// thumbs arrive under a separate heading. If a Google Form is filled in above,
// each thumb is sent there as a row instead.
const thumbsSentKey = 'min-traningsbok-thumbs-sent';
const ownerKey = 'min-traningsbok-owner';
function isOwnerDevice() {
  try {
    return localStorage.getItem(ownerKey) === 'elin';
  } catch (e) {
    return false;
  }
}
let ownerTaps = [];
function markOwnerDevice() {
  const now = Date.now();
  ownerTaps = [...ownerTaps.filter(time => now - time < 3000), now];
  if (ownerTaps.length < 5) return;
  ownerTaps = [];
  const owner = isOwnerDevice();
  if (!confirm(owner ? 'Ta bort markeringen att detta är Elins enhet?' : 'Markera den här enheten som Elins? Dina tummar skickas då under en egen rubrik.')) return;
  try {
    if (owner) localStorage.removeItem(ownerKey);
    else localStorage.setItem(ownerKey, 'elin');
  } catch (e) {}
}
function sendThumbs() {
  const queue = db.thumbsQueue || [];
  if (!queue.length || !shareThumbs()) return;
  if (!thumbsForm.url) {
    let lastSent = 0;
    try {
      lastSent = Number(localStorage.getItem(thumbsSentKey)) || 0;
    } catch (e) {}
    if (Date.now() - lastSent < 7 * 24 * 3600 * 1000) return;
    const action = document.getElementById('feedback-delivery')?.action || '';
    const ajax = action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
    if (!ajax.includes('/ajax/')) return;
    const line = item =>
      `${get(item.id)?.name || item.id} (${item.pass === 'library' ? 'Biblioteket' : passes.find(pass => pass.id === item.pass)?.name || item.pass})`;
    const group = (value, title) => {
      const items = queue.filter(item => item.thumb === value);
      return items.length ? `${title} (${items.length}):\n${items.map(line).join('\n')}` : '';
    };
    const sent = [...queue];
    const owner = isOwnerDevice();
    fetch(ajax, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: owner ? 'Min Träningsbok: Elins egna tummar' : 'Min Träningsbok: veckans tummar',
        _template: 'box',
        Referens: (owner ? 'Elins egna tummar · ' : 'Tummar från en användare · ') +
          (trainingProfiles[profile]?.name || profile),
        Feedback: [group('up', 'Tumme upp'), group('down', 'Tumme ner')].filter(Boolean).join('\n\n')
      })
    })
      .then(response => {
        if (!response.ok) return;
        db.thumbsQueue = (db.thumbsQueue || []).filter(item => !sent.includes(item));
        persist();
        try {
          localStorage.setItem(thumbsSentKey, String(Date.now()));
        } catch (e) {}
      })
      .catch(() => {});
    return;
  }
  const { fields } = thumbsForm;
  for (const item of queue) {
    const body = new URLSearchParams({
      [fields.profile]: trainingProfiles[profile]?.name || profile,
      [fields.device]: deviceCode(),
      [fields.pass]: item.pass === 'library' ? 'Biblioteket' : passes.find(pass => pass.id === item.pass)?.name || item.pass,
      [fields.exercise]:
        item.thumb === 'swap'
          ? `${get(item.from)?.name || item.from} → ${get(item.id)?.name || item.id}`
          : get(item.id)?.name || item.id,
      [fields.thumb]: item.thumb === 'swap' ? 'Utbytt' : item.thumb === 'up' ? 'Upp' : 'Ner'
    });
    fetch(thumbsForm.url, { method: 'POST', mode: 'no-cors', body, keepalive: true }).catch(() => {});
  }
  db.thumbsQueue = [];
  persist();
}

// Registered passes (Elin 2026-12-26): one row per pass in her Google Form
// "Min Träningsbok pass", with skipped exercises in the same row. Anonymous
// (device code only) and under the same switch as the thumbs.
const passForm = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSdytN7C9DawphkhGgLPXV1Y7y9a8FBrFMykjfn_GaWxPXgG7w/formResponse',
  fields: {
    device: 'entry.1660541070',
    profile: 'entry.940253172',
    pass: 'entry.1502763502',
    minutes: 'entry.1197103599',
    place: 'entry.1534598655',
    noGear: 'entry.2108128077',
    skipped: 'entry.1943057764'
  }
};
function reportPass(pass, log) {
  if (!shareThumbs() || !pass || !log) return;
  try {
    const seconds =
      (typeof estimatedLogSeconds === 'function' ? estimatedLogSeconds(pass.id, log) : 0) +
      (typeof routineExtraSeconds === 'function'
        ? (log.extras || []).reduce((sum, extra) => sum + routineExtraSeconds(extra), 0)
        : 0);
    const skipped = (log.session || [])
      .filter(entry => entry.skip && !entry.noBand)
      .map(entry => (get(entry.id) ? exerciseTitle(get(entry.id)).title : entry.id));
    const { fields } = passForm;
    const body = new URLSearchParams({
      [fields.device]: deviceCode(),
      [fields.profile]: trainingProfiles[profile]?.name || profile,
      [fields.pass]: pass.name || pass.id,
      [fields.minutes]: String(Math.round(seconds / 60)),
      [fields.place]: placeFilter || 'Alla',
      [fields.noGear]: typeof noBandOn === 'function' && noBandOn() ? 'Ja' : 'Nej',
      // Never empty, in case a question is set as required in the form.
      [fields.skipped]: skipped.join(', ') || '–'
    });
    fetch(passForm.url, { method: 'POST', mode: 'no-cors', body, keepalive: true }).catch(() => {});
  } catch (e) {}
}

// One anonymous row per device and day when the app is opened, so unique
// visitors can be counted, also those who never register a pass (Elin 2026-12-30).
// Same switch as thumbs and passes. Google Form "Min Träningsbok besök".
const visitForm = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSesdmcYTBzALdbvQdSFccZznlBpMMMvshYAqpjd-CIfKcOWbA/formResponse',
  fields: {
    device: 'entry.1660541070',
    profile: 'entry.940253172',
    address: 'entry.1502763502',
    homeScreen: 'entry.1534598655'
  }
};
function reportVisit() {
  if (!visitForm.url || !shareThumbs()) return;
  const today = new Date().toISOString().slice(0, 10);
  try {
    if (localStorage.getItem('min-traningsbok-visit-sent') === today) return;
    localStorage.setItem('min-traningsbok-visit-sent', today);
  } catch (e) {
    return;
  }
  const standalone =
    navigator.standalone || window.matchMedia?.('(display-mode: standalone)').matches;
  const { fields } = visitForm;
  const body = new URLSearchParams({
    [fields.device]: deviceCode(),
    [fields.profile]: trainingProfiles[profile]?.name || profile,
    [fields.address]: location.hostname.replace(/^www\./, ''),
    [fields.homeScreen]: standalone ? 'Ja' : 'Nej'
  });
  fetch(visitForm.url, { method: 'POST', mode: 'no-cors', body, keepalive: true }).catch(() => {});
}

// A swap kept in a pass ("Behåll i passet") becomes a row in the same sheet:
// Övning "Gammal → Ny", Tumme "Utbytt" (Elin 2026-12-23).
function queueSwapReport(from, id, passId) {
  db.thumbsQueue = [...(db.thumbsQueue || []), { id, from, thumb: 'swap', at: new Date().toISOString(), pass: passId }].slice(-200);
  persist();
  sendThumbs();
}
