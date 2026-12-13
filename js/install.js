const standaloneDisplay = window.matchMedia('(display-mode: standalone)');
let installPrompt = null;
let installedThisVisit = false;

function isTrainingBookInstalled() {
  return standaloneDisplay.matches || navigator.standalone === true || installedThisVisit;
}
function updateInstallButton() {
  const button = document.getElementById('install-app');
  if (button) button.hidden = isTrainingBookInstalled();
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  installedThisVisit = true;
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
  document.getElementById('install-dialog').showModal();
}
