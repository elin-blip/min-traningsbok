const standaloneDisplay = window.matchMedia('(display-mode: standalone)');
let installPrompt = null;
let installedThisVisit = false;

const installBannerKey = 'min-traningsbok-install-dismissed';

function isTrainingBookInstalled() {
  return standaloneDisplay.matches || navigator.standalone === true || installedThisVisit;
}
// Opened from the home screen: remember it, so the banner also stays hidden
// in the browser (where the browser shares storage with the app, e.g. Android).
if (isTrainingBookInstalled()) {
  try {
    localStorage.setItem(installBannerKey, '1');
  } catch (e) {}
}

function installBannerDismissed() {
  try {
    return localStorage.getItem(installBannerKey) === '1';
  } catch (e) {
    return false;
  }
}
function installBanner() {
  if (isTrainingBookInstalled() || installBannerDismissed()) return '';
  return `<aside id="install-banner" class="install-banner" aria-label="Lägg till på hemskärmen">
      <img src="icons/app-192.png" alt="" width="52" height="52">
      <div class="install-banner-text">
        <strong>Ha träningsboken som app</strong>
        <small>Öppna den direkt från hemskärmen.</small>
      </div>
      <button class="install-banner-add" onclick="installTrainingBook()">Lägg till</button>
      <button class="install-banner-close" onclick="dismissInstallBanner()" aria-label="Dölj">×</button>
    </aside>`;
}
function dismissInstallBanner() {
  try {
    localStorage.setItem(installBannerKey, '1');
  } catch (e) {}
  document.getElementById('install-banner')?.remove();
}
function updateInstallButton() {
  const installed = isTrainingBookInstalled();
  const button = document.getElementById('install-app');
  if (button) button.hidden = installed;
  if (installed) document.getElementById('install-banner')?.remove();
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  installedThisVisit = true;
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
  let instructions =
    'Öppna webbläsarens meny och välj Installera app eller Lägg till på hemskärmen om alternativet visas.';
  if (appleMobile) {
    instructions =
      'Öppna sidan i Safari. Tryck på Dela och välj Lägg till på hemskärmen. Låt Öppna som webbapp vara på om det valet visas. Tryck sedan på Lägg till.';
  } else if (/Android/i.test(agent)) {
    instructions = 'Öppna Chrome-menyn ⋮ och välj Lägg till på startskärmen eller Installera app.';
  } else if (
    /Macintosh/.test(agent) &&
    /Safari/.test(agent) &&
    !/(Chrome|Chromium|Edg)/.test(agent)
  ) {
    instructions = 'Välj Arkiv → Lägg till i Dock i Safari.';
  }
  document.getElementById('install-instructions').textContent = instructions;
  const dialog = document.getElementById('install-dialog');
  // No install event exists for this manual route (e.g. iPhone): once the
  // instructions have been shown, assume it is done and hide the banner.
  dialog.addEventListener('close', dismissInstallBanner, { once: true });
  dialog.showModal();
}
