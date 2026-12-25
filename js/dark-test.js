// Dark mode (Elin 2026-12-23): a switch in Min data turns the whole app graphite.
// Light surfaces and text are recoloured as they appear; exercise pictures and
// muscle maps use prepared versions from illustrationer/dark/ (tools/dark_all.py).
const darkTestKey = 'min-traningsbok-dark-test';
const darkTestPass = 'P100';
function darkTestOn() {
  // Dark is the default from 2026-12-23 (Elin); '0' means the person chose light.
  try { return localStorage.getItem(darkTestKey) !== '0'; } catch (e) { return true; }
}
function setDarkTest(on) {
  try { localStorage.setItem(darkTestKey, on ? '1' : '0'); } catch (e) {}
  document.querySelectorAll('.dark-test-switch button').forEach(b => b.classList.toggle('is-on', (b.dataset.dark === '1') === on));
  // Turning it off needs a fresh page, since colours were set element by element.
  if (on) applyDarkTest(); else location.reload();
}
function darkTestSwitch() {
  const on = darkTestOn();
  return `<div class=\"dark-test\"><span>Tema</span><div class="dark-test-switch"><button type="button" data-dark="0" class="${on ? '' : 'is-on'}" onclick="setDarkTest(false)">Ljust</button><button type="button" data-dark="1" class="${on ? 'is-on' : ''}" onclick="setDarkTest(true)">Mörkt</button></div></div>`;
}
function openDarkTestPass() {
  const version = [...db.versions].reverse().find(v => v.pass === darkTestPass);
  if (version) openPass(version.id);
}
function darkTestActive() {
  return darkTestOn();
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
  // Which view is showing, as classes (iOS Safari does not always update :has()).
  root.classList.toggle('dk-passbank', !!document.querySelector('#app .passbank-list'));
  root.classList.toggle('dk-swap', !!document.querySelector('#app .swap-view'));
  root.style.background = `rgb(${G})`;
  document.body.style.background = `rgb(${G})`;
  for (const el of document.querySelectorAll('body, body *')) {
    if (/^(SCRIPT|STYLE|META|LINK|svg|path)$/.test(el.tagName)) continue;
    if (el.dataset.dk) continue;
    el.dataset.dk = '1';
    if (el.classList.contains('muscle-region')) continue;
    if (el.matches('button.primary, .swap-bar, .swap-bar *, .install-top, .install-top *, .thumb, .thumb *, .record-kind, .training-place button, .band-choice, .band-choice *, .noband-tag, .stats-mode button, .week-day-bar span, .week-day-bar span i, .library-today, .library-tested, .weight-entry button, .need-updated')) continue;
    if (el.matches('.library-card')) { el.dataset.dk = '1'; }
    if (el.tagName === 'IMG') { if (!/hero-|profil|icons\//.test(el.src)) darkTestImage(el); continue; }
    const s = getComputedStyle(el);
    const bg = parse(s.backgroundColor);
    // Dialogs keep a solid surface (set in CSS); everything else that was white
    // becomes see-through, so no light boxes show around cards and texts.
    if (bg && bg.a > 0.05 && el.tagName !== 'DIALOG' && !el.matches('.pass-warmup, .swap-same, .swap-others, .library-card')) {
      if (lum(bg) > 0.93 && sat(bg) < 0.08)
        // menus and pop-ups lying over the page need a solid surface
        el.style.setProperty('background-color', /^(absolute|fixed)$/.test(s.position) && el.offsetHeight > 40 ? '#2e3135' : 'transparent', 'important');
      else if (lum(bg) > 0.6 && sat(bg) >= 0.1 && el.offsetWidth * el.offsetHeight < 25000)
        // small tinted things (chosen chip, bars, tags): full profile colour
        el.style.setProperty('background-color', 'color-mix(in srgb, var(--profile-muscle) 75%, rgb(35,37,40))', 'important');
      else if (lum(bg) > 0.6) el.style.setProperty('background-color', mix(bg, 0.28), 'important');
      else el.style.setProperty('background-color', mix(bg, 1.15), 'important');
    }
    // Large light gradients (cards) turn graphite; thin ones such as the
    // priority scale keep their colours.
    if (s.backgroundImage && s.backgroundImage.includes('gradient') && el.offsetHeight >= 30)
      el.style.backgroundImage = `linear-gradient(135deg, color-mix(in srgb, ${soft} 20%, rgb(${G})), color-mix(in srgb, ${soft} 32%, rgb(${G})))`;
    const c = parse(s.color);
    if (c) {
      if (el.closest('.breath-tip')) el.style.setProperty('color', '#86ADA6', 'important');
      else if (lum(c) < 0.3 && sat(c) < 0.25) el.style.setProperty('color', '#ECEAE6', 'important');
      else if (lum(c) < 0.62 && sat(c) < 0.15) el.style.setProperty('color', '#A8A5A0', 'important');
      else if (sat(c) >= 0.25 && lum(c) < 0.55)
        // profile colour only on things you press; helper texts turn quiet grey
        el.style.setProperty('color', /^(BUTTON|SUMMARY|A)$/.test(el.tagName) ? soft : '#B5B2AD', 'important');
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
function darkTestImage(img) {
  if (img.dataset.dkImg) return;
  img.dataset.dkImg = '1';
  const run = () => {
    const src = img.getAttribute('src') || '';
    const m = src.match(/illustrationer\/bilder\/([^/?]+\.webp)/);
    if (!m || !darkTestActive()) return;
    img.addEventListener('error', () => { img.src = src; }, { once: true });
    img.src = 'illustrationer/dark/' + m[1] + '?v=15';
    img.style.mixBlendMode = 'normal';
  };
  img.addEventListener('load', run);
  run();
}
let darkTestTimer = 0;
function scheduleDarkTest() {
  if (darkTestOn()) applyDarkTest();
}
document.addEventListener('DOMContentLoaded', () => {
  new MutationObserver(scheduleDarkTest).observe(document.body, { childList: true, subtree: true });
  scheduleDarkTest();
});

// Paint the page graphite at once, before the app renders, so no white shows.
if (darkTestOn()) {
  document.documentElement.classList.add('dark-test-on');
  document.documentElement.style.background = 'rgb(35,37,40)';
  const theme = document.querySelector('meta[name="theme-color"]');
  if (theme) theme.setAttribute('content', '#232528');
}
