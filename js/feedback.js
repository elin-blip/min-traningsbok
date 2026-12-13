function openFeedback(exerciseId) {
  const pass = passes.find(item => item.id === active?.pass);
  const exercise = exerciseId ? get(exerciseId) : null;
  const context = [
    exercise ? 'Övning: ' + exercise.name + ' (' + exercise.id + ')' : '',
    pass ? 'Pass: ' + pass.name + ' (' + pass.id + ')' : 'Allmänt önskemål'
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
const thumbsForm = {
  url: '',
  fields: { profile: '', pass: '', exercise: '', thumb: '' }
};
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
function exerciseThumbs(id, passId) {
  const current = db.exerciseThumbs?.[id]?.thumb;
  return `<span class="thumbs" data-id="${id}">${[
    ['up', '👍', 'Bra övning'],
    ['down', '👎', 'Inte min övning']
  ]
    .map(
      ([value, icon, label]) =>
        `<button type="button" class="thumb${current === value ? ' selected' : ''}" aria-pressed="${
          current === value
        }" aria-label="${label}" onclick="setThumb('${id}','${passId}','${value}')">${icon}</button>`
    )
    .join('')}<button type="button" class="thumb flag" aria-label="Något konstigt med övningen?" onclick="openFeedback('${id}')">?</button></span>`;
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
    ...(db.thumbsQueue || []).filter(item => item.id !== id),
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
}
// Called after a pass is saved. Without a Google Form the thumbs go as one
// e-mail per pass through the same FormSubmit address as the feedback.
function sendThumbs() {
  const queue = db.thumbsQueue || [];
  if (!queue.length || !shareThumbs()) return;
  if (!thumbsForm.url) {
    const action = document.getElementById('feedback-delivery')?.action || '';
    const ajax = action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
    if (!ajax.includes('/ajax/')) return;
    const lines = queue.map(
      item =>
        `${item.thumb === 'up' ? 'Upp' : 'Ner'} · ${get(item.id)?.name || item.id} · ${
          passes.find(pass => pass.id === item.pass)?.name || item.pass
        }`
    );
    const sent = [...queue];
    fetch(ajax, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: 'Min Träningsbok: tummar',
        _template: 'box',
        Referens: 'Tummar · ' + (trainingProfiles[profile]?.name || profile),
        Feedback: lines.join('\n')
      })
    })
      .then(response => {
        if (!response.ok) return;
        db.thumbsQueue = (db.thumbsQueue || []).filter(item => !sent.includes(item));
        persist();
      })
      .catch(() => {});
    return;
  }
  const { fields } = thumbsForm;
  for (const item of queue) {
    const body = new URLSearchParams({
      [fields.profile]: trainingProfiles[profile]?.name || profile,
      [fields.pass]: passes.find(pass => pass.id === item.pass)?.name || item.pass,
      [fields.exercise]: get(item.id)?.name || item.id,
      [fields.thumb]: item.thumb === 'up' ? 'Upp' : 'Ner'
    });
    fetch(thumbsForm.url, { method: 'POST', mode: 'no-cors', body }).catch(() => {});
  }
  db.thumbsQueue = [];
  persist();
}
