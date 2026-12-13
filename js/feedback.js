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
  document.getElementById('feedback-title').textContent = 'Skicka feedback';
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
    status.textContent = 'Skriv din feedback först.';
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
  document.getElementById('feedback-title').textContent = 'Tack för din feedback';
  document.getElementById('feedback-fields').hidden = true;
  document.getElementById('feedback-send').hidden = true;
  document.getElementById('feedback-status').textContent = 'Ditt meddelande har skickats.';
  document.getElementById('feedback-dialog').showModal();
}

window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  const send = document.getElementById('feedback-send');
  if (send.disabled) {
    send.disabled = false;
    document.getElementById('feedback-status').textContent =
      'Din text finns kvar om du vill försöka igen.';
  }
});
