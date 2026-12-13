function stars(v) {
  return `<span class="stars">★★★★★<span style="width:${score(v) * 20}%">★★★★★</span></span> ${count(v) ? score(v).toFixed(1).replace('.', ',') + '/5' : 'Ej skattad'} (${count(v)})`;
}
function storageInfo() {
  return `<details class="about-book storage-info">
    <summary>Så sparas din historik</summary>
    <p>Historiken sparas bara på den här enheten, i den här webbläsaren. På iPhone är appen på hemskärmen skild från Safari.</p>
    <p>Spara en säkerhetskopia då och då. Läser du in en läggs passen till, utan att något skrivs över.</p>
  </details>`;
}
function aboutTrainingBook() {
  return `<details class="about-book">
    <summary>Om Min Träningsbok</summary>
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
  const routines = passes.filter(pass => pass.routine && latest(pass)?.ids.length);
  return routines.length
    ? `<section class="passbank-list support-passes" aria-labelledby="support-passes-title">
      <h2 class="passbank-list-heading" id="support-passes-title">Uppvärmning & nedvarvning</h2>
      ${routines.map(pass => passbankCard(pass, supportPassImage())).join('')}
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
// A calm stretching figure for warm-up and cool-down cards, in each profile's own
// figure but always in the same soft mint colours.
function supportPassImage() {
  const figure = { male: 'male', sculpt: 'sculpt', performance: 'performance' }[profile] || 'female';
  return `<img class="support-pass-image" src="illustrationer/bilder/stretch-${figure}.webp" alt="" width="76" height="72" loading="lazy">`;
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
      ${sharedHistory()}
      ${weeklyWorkoutHistory()}
      ${aboutTrainingBook()}
      <details class="settings-panel"><summary>Inställningar</summary>
        <div class="passbank-footer-actions">
        <button onclick="backup()">Spara säkerhetskopia</button>
        <button onclick="document.getElementById('history-import').click()">Läs in säkerhetskopia</button>
        <input id="history-import" type="file" accept=".json,application/json" onchange="importHistory(this)" hidden>
        <button onclick="clearHistory()" ${Object.values(historyByProfile()).some(data => data.versions.some(v => v.logs.length) || (data.exerciseActivity || []).length || (data.manualActivity || []).length || Object.keys(data.libraryTested || {}).length) ? '' : 'disabled'}>Radera träningshistorik</button>
      </div>
      <small id="history-import-status" role="status"></small>
      </details>
      <button id="install-app" class="library-link" onclick="installTrainingBook()" ${isTrainingBookInstalled() ? 'hidden' : ''}><img src="icons/app-192.png" alt="" width="24" height="24">Lägg till på hemskärmen</button>
      <button id="share-app" class="library-link" onclick="shareTrainingBook()"><svg class="share-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M8 10H6v11h12V10h-2"/></svg>Dela appen med en vän</button>
      <small id="share-status" role="status"></small>
      ${storage ? storageInfo() : '<p><small>Lagring fungerar inte i den här webbläsaren, så historiken kan inte sparas.</small></p>'}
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
  button.hidden = window.scrollY < 300 || (onPassbank && !name);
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
