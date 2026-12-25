const standaloneDisplay = window.matchMedia('(display-mode: standalone)');
let installPrompt = null;
let installedThisVisit = false;

// Installed (opened from the home screen) is remembered on the device. Closing the
// banner in the browser only hides it until the page is opened or reloaded again.
const installedKey = 'min-traningsbok-installed';
let installBannerClosed = false;

function isTrainingBookInstalled() {
  return standaloneDisplay.matches || navigator.standalone === true || installedThisVisit;
}
function rememberInstalled() {
  try {
    localStorage.setItem(installedKey, '1');
  } catch (e) {}
}
// Opened from the home screen: remember it, so the banner also stays hidden
// in the browser where it shares storage with the app (e.g. Android).
if (isTrainingBookInstalled()) rememberInstalled();
try {
  localStorage.removeItem('min-traningsbok-install-dismissed');
} catch (e) {}

function installBannerDismissed() {
  if (installBannerClosed) return true;
  try {
    return localStorage.getItem(installedKey) === '1';
  } catch (e) {
    return false;
  }
}
// The banner explains the step directly, per device, with no button (Elin 2026-12-16).
function installDevice() {
  const agent = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(agent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
    return 'apple';
  if (/Android/i.test(agent)) return 'android';
  return 'computer';
}
// Shown in the summary after a registered pass (roadmap step 4, Elin 2026-12-19),
// no longer on the passbank.
// Also at the top of the passbank when opened in the browser (Elin 2026-12-23):
// baby blue, and closing it hides it on this device for two weeks.
const installTopKey = 'min-traningsbok-install-top-closed';
function installTopBanner() {
  if (isTrainingBookInstalled() || installBannerDismissed()) return '';
  try {
    if (Date.now() - Number(localStorage.getItem(installTopKey) || 0) < 14 * 24 * 3600 * 1000) return '';
  } catch (e) {}
  return installBanner(true);
}
function closeInstallTop() {
  try {
    localStorage.setItem(installTopKey, String(Date.now()));
  } catch (e) {}
  document.getElementById('install-top')?.remove();
}
function installBanner(top = false) {
  if (isTrainingBookInstalled() || installBannerDismissed()) return '';
  const device = installDevice();
  const shareIcon =
    '<svg class="share-icon" viewBox="0 0 24 24" aria-label="Dela"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M8 10H6v11h12V10h-2"/></svg>';
  const text =
    device === 'apple'
      ? `Tryck på ${shareIcon} <b>Dela</b> och välj <b>Lägg till på hemskärmen</b>.`
      : device === 'android'
        ? 'Tryck på <b>⋮</b> och välj <b>Installera app</b> eller <b>Lägg till på startskärmen</b>.'
        : 'Skanna koden med telefonen och lägg appen på hemskärmen.';
  const picture =
    device === 'computer'
      ? '<img class="install-qr" src="bilder/qr-app.png?v=1" alt="QR-kod till Min Träningsbok" width="76" height="76">'
      : '<img src="icons/app-192.png?v=3" alt="" width="52" height="52">';
  return `<aside id="${top ? 'install-top' : 'install-banner'}" class="install-banner${top ? ' install-top' : ''}" aria-label="Lägg till på hemskärmen">
      ${picture}
      <div class="install-banner-text">
        <strong>${device === 'computer' ? 'Bäst i mobilen' : 'Spara appen på hemskärmen'}</strong>
        <small>${text}</small>
      </div>
      <button class="install-banner-close" onclick="${top ? 'closeInstallTop()' : 'dismissInstallBanner()'}" aria-label="Dölj">×</button>
    </aside>`;
}
function dismissInstallBanner() {
  installBannerClosed = true;
  document.getElementById('install-banner')?.remove();
}
function updateInstallButton() {
  const installed = isTrainingBookInstalled();
  const button = document.getElementById('install-app');
  if (button) button.hidden = installed;
  if (installed) {
    document.getElementById('install-banner')?.remove();
    document.getElementById('install-top')?.remove();
  }
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  installedThisVisit = true;
  rememberInstalled();
  dismissInstallBanner();
  updateInstallButton();
});
standaloneDisplay.addEventListener?.('change', updateInstallButton);

async function installTrainingBook() {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    try {
      await prompt.prompt();
      if ((await prompt.userChoice).outcome === 'accepted') {
        installedThisVisit = true;
        updateInstallButton();
      }
      return;
    } catch (e) {}
  }

  const agent = navigator.userAgent;
  const appleMobile =
    /iPhone|iPad|iPod/.test(agent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Share icon as drawn by iOS: a square with an arrow pointing up.
  const shareIcon =
    '<svg class="share-icon" viewBox="0 0 24 24" aria-label="Dela"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M8 10H6v11h12V10h-2"/></svg>';
  let instructions =
    '<ol><li>Öppna webbläsarens meny.</li><li>Välj <b>Installera app</b> eller <b>Lägg till på hemskärmen</b>.</li></ol>';
  if (appleMobile) {
    // Safari, Chrome and Edge on iPhone can all do this from the share menu.
    const otherBrowser = /FxiOS|OPiOS|DuckDuckGo/.test(agent);
    instructions = `<ol><li>Tryck på ${shareIcon} <b>Dela</b>.</li><li>Välj <b>Lägg till på hemskärmen</b>.</li></ol>${
      otherBrowser ? '<small>Syns inte valet? Öppna sidan i Safari eller Chrome.</small>' : ''
    }`;
  } else if (/Android/i.test(agent)) {
    instructions =
      '<ol><li>Tryck på menyn <b>⋮</b>.</li><li>Välj <b>Lägg till på startskärmen</b> eller <b>Installera app</b>.</li></ol>';
  } else if (
    /Macintosh/.test(agent) &&
    /Safari/.test(agent) &&
    !/(Chrome|Chromium|Edg)/.test(agent)
  ) {
    instructions = '<ol><li>Välj <b>Arkiv</b> i menyraden.</li><li>Välj <b>Lägg till i Dock</b>.</li></ol>';
  }
  document.getElementById('install-instructions').innerHTML = instructions;
  const dialog = document.getElementById('install-dialog');
  // No install event exists for this manual route (e.g. iPhone): once the
  // instructions have been shown, assume it is done and hide the banner.
  dialog.addEventListener('close', dismissInstallBanner, { once: true });
  dialog.showModal();
}

async function copyTrainingBookLink() {
  const url = new URL('./', location.href).href;
  const status = document.getElementById('share-status');
  try {
    await navigator.clipboard.writeText(url);
    if (status) status.textContent = 'Länken är kopierad.';
  } catch (e) {
    prompt('Kopiera länken:', url);
  }
}
// Share the app: the phone's own share menu where available, otherwise copy the link.
async function shareTrainingBook() {
  const url = new URL('./', location.href).href;
  const status = document.getElementById('share-status');
  if (navigator.share) {
    try {
      // Text and link go to the share menu (for SMS); "Kopiera länk" copies only
      // the address (Elin 2026-12-25).
      await navigator.share({
        title: 'Min Träningsbok',
        text: 'Jag vill tipsa om Min Träningsbok! En gratis träningsapp som föreslår ditt nästa pass för enkel och rolig träning. Ingen inloggning behövs.',
        url
      });
    } catch (e) {}
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    if (status) status.textContent = 'Länken är kopierad. Klistra in den i ett meddelande.';
  } catch (e) {
    prompt('Kopiera länken och skicka till en vän:', url);
  }
}
