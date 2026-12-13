function stars(v) {
  return `<span class="stars">★★★★★<span style="width:${score(v) * 20}%">★★★★★</span></span> ${count(v) ? score(v).toFixed(1).replace('.', ',') + '/5' : 'Ej skattad'} (${count(v)})`;
}
function storageText() {
  return `<p>Historiken sparas bara här, i appen på hemskärmen eller i den här webbläsaren. På iPhone har appen och Safari varsin historik.</p>
    <p>Spara en säkerhetskopia ibland. När du läser in en kopia läggs nya pass till, och inget du redan har skrivs över.</p>`;
}
function aboutTrainingBook() {
  return `<details class="about-book">
    <summary>Om <b>Min Träningsbok</b></summary>
    <p>Jag heter Elin och har skapat Min Träningsbok för att göra träningen lite enklare och roligare.</p>
    <p>Appen är framtagen med hjälp av AI och utvecklas löpande. Fel kan förekomma, så anpassa gärna träningen efter dina egna förutsättningar.</p>
    <p>Din träningshistorik sparas på din enhet. Inget konto behövs.</p>
    <p>Saknar du en övning, har önskemål om ett specifikt träningspass eller idéer på förbättringar? Tipsa mig gärna!</p>
    <p>Träningsglädje framför prestation.</p>
    <p><a href="#feedback-dialog" onclick="event.preventDefault();openFeedback()">Skicka önskemål</a></p>
  </details>`;
}
function hasStandardPassExercises(pass, version) {
  return [...pass.ids].sort().join() === [...version.ids].sort().join();
}
function passDuration(pass, version) {
  return hasStandardPassExercises(pass, version)
    ? pass.duration || 'Ca 10–15 min'
    : 'Tid ej uppskattad';
}
// Warm-up and cool-down passes, shown as ordinary pass cards in their own section.
function supportPassSection() {
  // Follows the place filter, like the other passes.
  const routines = passes.filter(
    pass =>
      pass.routine &&
      latest(pass)?.ids.length &&
      (placeFilter === 'Alla' || (pass.place || 'Hemma / Gym').includes(placeFilter))
  );
  const used = new Set();
  return routines.length
    ? `<section class="passbank-list support-passes" aria-labelledby="support-passes-title">
      <h2 class="passbank-list-heading" id="support-passes-title">Uppvärmning & nedvarvning</h2>
      ${routines.map(pass => passbankCard(pass, supportPassImage(pass, used))).join('')}
    </section>`
    : '';
}
function passbankDisclosure(label, className, items, expanded = false) {
  return items.length
    ? `<details class="${className}" ${expanded ? 'open' : ''}>
    <summary class="passbank-tool-row">${esc(label)}<span class="passbank-chevron" aria-hidden="true"></span></summary>
    <ul>${items.map(pass => `<li>${suggestionButton(pass)}</li>`).join('')}</ul>
  </details>`
    : '';
}
// Warm-up and cool-down cards show the end position of one of the pass's own
// exercises, in the profile's original artwork. Each card gets a different exercise.
// Where the last (end position) figure sits in each warm-up illustration, as
// [left, right] fractions of the image width. Measured from the images.
const supportImageCrops = {
  '0598ae58b67fad413d9d.webp': [0.3837, 0.6446],
  '164a6b965dd7f0a80922.webp': [0.6083, 0.825],
  '2412829574fb0044bc1b.webp': [0.7424, 0.9946],
  '2ab49613e3324d79be3c.webp': [0.4891, 0.7815],
  '2fe7a688766b4539b4b8.webp': [0.6163, 0.9457],
  '309c529cb23ccb64ba61.webp': [0.622, 0.9751],
  '33627e4fde35dbea5093.webp': [0.6115, 0.7812],
  '4168822a8fab9ec78779.webp': [0.6891, 0.9522],
  '43b79dbd095761d9fe47.webp': [0.525, 0.8185],
  '49007755abaa8bdbeb78.webp': [0.5902, 0.9033],
  '4d2ba0788fd1aad72114.webp': [0.5913, 0.8391],
  '51a0366ee0f1c16a8045.webp': [0.5891, 0.837],
  '61b4db04005d47e51dff.webp': [0.3967, 0.6446],
  '6631dbc2b4bd0b5157eb.webp': [0.437, 0.9961],
  '6793a95978a04035b930.webp': [0.682, 0.9407],
  '6e41ed5fb3e311dda013.webp': [0.7413, 0.9957],
  '77544f89c9bc5df9a4b6.webp': [0.3848, 0.6467],
  '798e3fa392c4f65124cc.webp': [0.6065, 0.8761],
  '82ee756a30dbc8d027a4.jpg': [0.628, 0.936],
  '8741796e228e913a00d3.webp': [0.5348, 0.988],
  '9e94065cdefcdb1cbb16.webp': [0.5598, 0.9946],
  'a018f7f142ea7295a1d7.webp': [0.7511, 0.9554],
  'ab35798fdcb14bd33cf8.webp': [0.5229, 0.976],
  'aeec7a95ea13c49bc04d.webp': [0.5587, 0.9946],
  'c782654018a4745d1aaa.jpg': [0.5293, 0.9093],
  'cf8366060750110cd45f.webp': [0.6152, 0.9478],
  'e8d397dc9b4d63f338e9.webp': [0.438, 0.9946],
  'ef466a3e2cacedc57401.webp': [0.624, 0.8052],
  'ff0bc3f43e76720e16e2.webp': [0.4212, 0.6164]
};
const supportImagePreference = [
  'Psoas stretch',
  'Hip opener',
  'Reverse Lunge',
  'Chest Opener',
  'Bird Dog',
  'Squat to Calf Raise',
  'Prone Y–T–W Raise',
  'Step jacks',
  'Shoulder Rolls'
];
function supportPassImage(pass, used) {
  const exercises = latest(pass).ids.map(get).filter(Boolean);
  const rank = exercise => {
    const index = supportImagePreference.findIndex(name => exercise.name.startsWith(name));
    return index < 0 ? supportImagePreference.length : index;
  };
  const choice = exercises
    .filter(exercise => !used.has(exercise.id) && exerciseIllustration(exercise))
    .sort((a, b) => rank(a) - rank(b))[0];
  if (!choice) return '';
  used.add(choice.id);
  const markup = exerciseIllustration(choice);
  const [name, width, height] =
    Object.values(illustrationAssets).find(asset => markup.includes('"' + asset[0] + '"')) || [];
  const [left, right] = supportImageCrops[name] || [0, 1];
  const share = right - left;
  return `<div class="support-pass-image" style="aspect-ratio:${((share * width) / height).toFixed(3)}">${markup.replace(
    '<img ',
    `<img style="width:${(100 / share).toFixed(2)}%;margin-left:${((-100 * left) / share).toFixed(2)}%" `
  )}</div>`;
}
function passbankCard(pass, image) {
  const version = latest(pass);
  const completions = db.versions
    .filter(item => item.pass === pass.id)
    .reduce((total, item) => total + item.logs.length, 0);
  const rating = count(version)
    ? `<small class="pass-score"><span aria-hidden="true">★</span> ${score(version).toFixed(1).replace('.', ',')}/5</small>`
    : '';
  const heading = pass.category ? 'h4' : 'h3';
  const history = version.logs.length ? ` · Senast ${esc(version.logs.at(-1).date)}` : '';

  return `<article>
    <button class="compact-pass" onclick="openPass(${version.id})">
      <div class="info"><${heading}>${esc(pass.name)}</${heading}>${rating}
        <p class="muted">${esc(passDuration(pass, version))} · ${esc(pass.place || 'Hemma / gym')}${pass.equipment ? ' · ' + esc(pass.equipment) : ''}</p>
        ${completions ? `<p class="muted">${completions} ${completions === 1 ? 'genomförande' : 'genomföranden'}${history}</p>` : ''}
      </div>
      <div class="pass-map">${image || muscleMap(version.ids)}</div><span aria-hidden="true">›</span>
    </button>
  </article>`;
}

function home(showSupportPasses = false) {
  active = null;
  const [suggestion, ...alternatives] = suggestedPasses();
  const eligible = matching();
  const workouts = eligible
    .filter(pass => !pass.office)
    .map(pass => ({
      pass,
      rating: score(ranked(pass.id)[0]),
      minutes: hasStandardPassExercises(pass, latest(pass)) ? pass.minutes || 0 : 0
    }))
    .sort((a, b) => b.rating - a.rating || b.minutes - a.minutes)
    .map(item => item.pass);
  const office = eligible.filter(pass => pass.office);
  app.innerHTML = `
    <header class="passbank-header">
      <div><small>MIN TRÄNINGSBOK</small><h1>Passbank</h1></div>
      <div class="profile-select">
        <label for="profile">Träningsprofil</label>
        <select id="profile" onchange="switchProfile(this.value)">
          ${Object.entries(trainingProfiles)
            .map(
              ([id, item]) =>
                `<option value="${id}" ${id === profile ? 'selected' : ''}>${esc(item.name)}</option>`
            )
            .join('')}
        </select>
      </div>
    </header>
    ${installBanner()}
    ${passSuggestions(suggestion)}
    <nav class="passbank-tools" aria-label="Träningsverktyg">
      ${passbankDisclosure('Fler passförslag', 'other-suggestions', alternatives)}
      <button class="passbank-tool-row" onclick="library()">Övningsbibliotek<span class="passbank-chevron" aria-hidden="true"></span></button>
    </nav>
    ${supportPassSection()}
    <section class="passbank-list" aria-labelledby="passbank-list-title">
      <h2 class="passbank-list-heading" id="passbank-list-title">Träningspass</h2>
      ${
        isActiveLife
          ? activeLifeCategories
              .map(category => {
                const cards = workouts
                  .filter(pass => pass.category === category)
                  .map(pass => passbankCard(pass))
                  .join('');
                return cards
                  ? `<section class="passbank-group"><h3>${esc(category)}</h3>${cards}</section>`
                  : '';
              })
              .join('')
          : workouts.map(pass => passbankCard(pass)).join('')
      }
    </section>
    ${
      office.length
        ? `<section class="passbank-list office-resets" aria-labelledby="office-resets-title">
      <h2 id="office-resets-title">Kontorspaus</h2>
      ${office.map(pass => passbankCard(pass)).join('')}
    </section>`
        : ''
    }
    <footer>
      ${weeklyWorkoutHistory()}
      ${sharedHistory()}
      ${aboutTrainingBook()}
      <details class="settings-panel about-book"><summary>Din data</summary>
        ${storage ? storageText() : '<p>Lagring fungerar inte i den här webbläsaren, så historiken kan inte sparas.</p>'}
        <div class="passbank-footer-actions">
        <button class="backup-button" onclick="backup()">Spara säkerhetskopia</button>
        <button onclick="document.getElementById('history-import').click()">Läs in säkerhetskopia</button>
        <input id="history-import" type="file" accept=".json,application/json" onchange="importHistory(this)" hidden>
        <button onclick="clearHistory()" ${Object.values(historyByProfile()).some(data => data.versions.some(v => v.logs.length) || (data.exerciseActivity || []).length || (data.manualActivity || []).length || Object.keys(data.libraryTested || {}).length) ? '' : 'disabled'}>Radera träningshistorik</button>
      </div>
      <small id="history-import-status" role="status"></small>
      </details>
      <button id="install-app" class="library-link" onclick="installTrainingBook()" ${isTrainingBookInstalled() ? 'hidden' : ''}><img src="icons/app-192.png" alt="" width="24" height="24">Lägg till på hemskärmen</button>
      <button id="share-app" class="library-link" onclick="shareTrainingBook()"><svg class="share-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M8 10H6v11h12V10h-2"/></svg>Dela appen med en vän</button>
      <small id="share-status" role="status"></small>
    </footer>`;
}

// Floating shortcut once you have scrolled down a page: "← Passbank" on other
// pages, and the suggested pass on the Passbank itself.
function updatePassbankShortcut() {
  const button = document.getElementById('passbank-shortcut');
  if (!button) return;
  const onPassbank = Boolean(app.querySelector('.passbank-header'));
  const suggestion = app.querySelector('.suggestion-featured');
  const name = suggestion?.querySelector('span')?.firstChild?.textContent.trim();
  // Hidden down among the history and statistics, where it would cover text.
  const footer = onPassbank && app.querySelector('footer');
  const inFooter = footer && footer.getBoundingClientRect().top < window.innerHeight * 0.7;
  button.hidden = window.scrollY < 300 || (onPassbank && (!name || inFooter));
  button.textContent = onPassbank ? 'Gå till passförslag ›' : '← Passbank';
}
function usePassbankShortcut() {
  const suggestion = app.querySelector('.passbank-header') && app.querySelector('.suggestion-featured');
  if (suggestion) suggestion.click();
  else home();
  window.scrollTo(0, 0);
}
window.addEventListener('scroll', updatePassbankShortcut, { passive: true });
new MutationObserver(updatePassbankShortcut).observe(app, { childList: true });
