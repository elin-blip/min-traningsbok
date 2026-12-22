// Dark theme test (Elin 2026-12-22): a switch in Min data. While it is on,
// only the pass Morgonsving (P100) is shown in graphite, as a trial.
const darkTestKey = 'min-traningsbok-dark-test';
const darkTestPass = 'P100';
function darkTestOn() {
  try { return localStorage.getItem(darkTestKey) === '1'; } catch (e) { return false; }
}
function setDarkTest(on) {
  try { on ? localStorage.setItem(darkTestKey, '1') : localStorage.removeItem(darkTestKey); } catch (e) {}
  document.querySelectorAll('.dark-test-switch button').forEach(b => b.classList.toggle('is-on', (b.dataset.dark === '1') === on));
  const link = document.querySelector('.dark-test-open');
  if (link) link.hidden = !on;
}
function darkTestSwitch() {
  const on = darkTestOn();
  return `<div class="dark-test"><span>Tema (test)</span><div class="dark-test-switch"><button type="button" data-dark="0" class="${on ? '' : 'is-on'}" onclick="setDarkTest(false)">Ljust</button><button type="button" data-dark="1" class="${on ? 'is-on' : ''}" onclick="setDarkTest(true)">Mörkt</button></div><button type="button" class="library-link dark-test-open" ${on ? '' : 'hidden'} onclick="openDarkTestPass()">Visa i testpasset Morgonsving ›</button></div>`;
}
function openDarkTestPass() {
  const version = [...db.versions].reverse().find(v => v.pass === darkTestPass);
  if (version) openPass(version.id);
}
function darkTestActive() {
  const app = document.getElementById('app');
  return darkTestOn() && typeof active !== 'undefined' && active && active.pass === darkTestPass && app && !app.querySelector('.passbank-footer-actions, .passbank-list');
}
function applyDarkTest() {
  const root = document.documentElement;
  if (!darkTestActive()) {
    if (root.classList.contains('dark-test-on')) { root.classList.remove('dark-test-on'); root.style.background = ''; document.body.style.background = ''; const app = document.getElementById('app'); if (app) { app.removeAttribute('style'); delete app.dataset.dk; } }
    return;
  }
  const G = [35, 37, 40];
  const parse = s => { const m = s && s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(',').map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = c => (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  const sat = c => { const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b); return mx ? (mx - mn) / mx : 0; };
  const mix = (c, t) => `rgb(${Math.round(G[0] + (c.r - G[0]) * t)},${Math.round(G[1] + (c.g - G[1]) * t)},${Math.round(G[2] + (c.b - G[2]) * t)})`;
  const soft = getComputedStyle(root).getPropertyValue('--profile-soft').trim() || '#9fd3b8';
  root.classList.add('dark-test-on');
  root.style.background = `rgb(${G})`;
  document.body.style.background = `rgb(${G})`;
  for (const el of document.querySelectorAll('#app, #app *')) {
    if (el.dataset.dk) continue;
    el.dataset.dk = '1';
    if (el.classList.contains('muscle-region')) continue;
    if (el.matches('button.primary')) continue;
    if (el.tagName === 'IMG') { if (!/hero-|profil|icons\//.test(el.src)) darkTestImage(el); continue; }
    const s = getComputedStyle(el);
    const bg = parse(s.backgroundColor);
    if (bg && bg.a > 0.05) {
      if (lum(bg) > 0.93 && sat(bg) < 0.08) el.style.setProperty('background-color', el.tagName === 'BUTTON' || el.tagName === 'ARTICLE' ? 'rgb(46,49,53)' : 'transparent', 'important');
      else if (lum(bg) > 0.6) el.style.setProperty('background-color', mix(bg, 0.28), 'important');
      else el.style.setProperty('background-color', mix(bg, 1.15), 'important');
    }
    if (s.backgroundImage && s.backgroundImage.includes('gradient')) el.style.backgroundImage = `linear-gradient(135deg, color-mix(in srgb, ${soft} 20%, rgb(${G})), color-mix(in srgb, ${soft} 32%, rgb(${G})))`;
    const c = parse(s.color);
    if (c) {
      if (lum(c) < 0.3 && sat(c) < 0.25) el.style.setProperty('color', '#ECEAE6', 'important');
      else if (lum(c) < 0.62 && sat(c) < 0.15) el.style.setProperty('color', '#A8A5A0', 'important');
      else if (sat(c) >= 0.25 && lum(c) < 0.55) el.style.setProperty('color', soft, 'important');
    }
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      const b = parse(s['border' + side + 'Color']);
      if (b && parseFloat(s['border' + side + 'Width']) > 0 && lum(b) > 0.7 && sat(b) < 0.15) el.style['border' + side + 'Color'] = '#3B3E43';
    }
    if (s.boxShadow && s.boxShadow !== 'none') el.style.boxShadow = 'none';
  }
}
// Exercise pictures and muscle maps: prepared versions without the white
// paper (soft edges, no halo) live in illustrationer/dark/.
const darkTestFiles = new Set(['026aa2d77fbac0f5947b','039d05c69101657e565f','076296aab71cabf0d623','0e403e1c7c4dcfe179be','158d70eb3c33b269037d','1816506bac40c0bfa9fe','27f74bde1aeb0491c518','367a47e1d4250f69ccc3','3ca7e33f5d47c17860e5','3fdc92654ab6b762f2a4','433ba3ef2543126c84c7','4c598d260eaaa5a87ef0','4e3e356f4ca47d63c448','54976d59a8ebe01e5188','574659cf6f61f184de39','57b22abead099fc79bfa','60149b9512214224d992','6f5a86b1830328659950','801b6216a4c93087a6d9','9864281fdbeee15d9d53','99995be27e5dec9bf3ca','a48ad3c14d670ed23ef7','a5dd3747915317bae699','be1477cb7a7ba49288cc','cfb02a76005bd7e2523a','d7f8053d3de551425197','dd9d943e57c1d0771d22','e80d6193d072e6ea01bf','f72c9398658eb21a705c']);
function darkTestImage(img) {
  if (img.dataset.dkImg) return;
  img.dataset.dkImg = '1';
  const run = () => {
    const src = img.getAttribute('src') || '';
    const m = src.match(/illustrationer\/bilder\/([0-9a-f]+)\.webp/);
    if (!m || !darkTestFiles.has(m[1]) || !darkTestActive()) return;
    img.src = 'illustrationer/dark/' + m[1] + '.webp?v=6';
    img.style.mixBlendMode = 'normal';
  };
  img.addEventListener('load', run);
  run();
}
let darkTestTimer = 0;
function scheduleDarkTest() {
  clearTimeout(darkTestTimer);
  darkTestTimer = setTimeout(applyDarkTest, 0);
}
document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  if (app) new MutationObserver(scheduleDarkTest).observe(app, { childList: true, subtree: true });
  scheduleDarkTest();
});
