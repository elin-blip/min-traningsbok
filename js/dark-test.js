// Dark theme test (Elin 2026-12-22): a switch in Min data. While it is on,
// only the pass Morgonsving (P100) is shown in graphite, as a trial.
const darkTestKey = 'min-traningsbok-dark-test';
const darkTestPass = 'P100';
const darkTestImages = new Map();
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
    const s = getComputedStyle(el);
    const bg = parse(s.backgroundColor);
    if (bg && bg.a > 0.05) {
      if (lum(bg) > 0.93 && sat(bg) < 0.08) el.style.backgroundColor = el.tagName === 'BUTTON' || el.tagName === 'ARTICLE' ? 'rgb(46,49,53)' : 'transparent';
      else if (lum(bg) > 0.6) el.style.backgroundColor = mix(bg, 0.28);
      else el.style.backgroundColor = mix(bg, 1.15);
    }
    if (s.backgroundImage && s.backgroundImage.includes('gradient')) el.style.backgroundImage = `linear-gradient(135deg, color-mix(in srgb, ${soft} 20%, rgb(${G})), color-mix(in srgb, ${soft} 32%, rgb(${G})))`;
    const c = parse(s.color);
    if (c) {
      if (lum(c) < 0.3 && sat(c) < 0.25) el.style.color = '#ECEAE6';
      else if (lum(c) < 0.62 && sat(c) < 0.15) el.style.color = '#A8A5A0';
      else if (sat(c) >= 0.25 && lum(c) < 0.55) el.style.color = soft;
    }
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      const b = parse(s['border' + side + 'Color']);
      if (b && parseFloat(s['border' + side + 'Width']) > 0 && lum(b) > 0.7 && sat(b) < 0.15) el.style['border' + side + 'Color'] = '#3B3E43';
    }
    if (s.boxShadow && s.boxShadow !== 'none') el.style.boxShadow = 'none';
    if (el.tagName === 'IMG' && !/hero-|profil|icons\//.test(el.src)) darkTestImage(el);
  }
}
// Exercise pictures and muscle maps: the white paper becomes transparent.
function darkTestImage(img) {
  if (img.dataset.dkImg) return;
  img.dataset.dkImg = '1';
  const run = () => {
    const src = img.currentSrc || img.src;
    if (!src || src.startsWith('data:') || !darkTestActive()) return;
    if (darkTestImages.has(src)) { img.src = darkTestImages.get(src); img.style.background = 'transparent'; return; }
    try {
      const w = img.naturalWidth, h = img.naturalHeight; if (!w || w > 2200) return;
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const x = cv.getContext('2d'); x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, w, h), p = d.data;
      const white = i => p[i] > 228 && p[i + 1] > 228 && p[i + 2] > 228;
      const seen = new Uint8Array(w * h), q = new Int32Array(w * h); let qh = 0, qt = 0;
      const add = k => { if (!seen[k] && white(k * 4)) { seen[k] = 1; q[qt++] = k; } };
      for (let i = 0; i < w; i++) { add(i); add((h - 1) * w + i); }
      for (let j = 0; j < h; j++) { add(j * w); add(j * w + w - 1); }
      while (qh < qt) { const k = q[qh++]; p[k * 4 + 3] = 0; const cx = k % w; if (cx > 0) add(k - 1); if (cx < w - 1) add(k + 1); if (k >= w) add(k - w); if (k < w * (h - 1)) add(k + w); }
      x.putImageData(d, 0, 0);
      const url = cv.toDataURL();
      darkTestImages.set(src, url);
      if (img.src === src && darkTestActive()) { img.src = url; img.style.mixBlendMode = 'normal'; img.style.background = 'transparent'; }
    } catch (e) {}
  };
  img.addEventListener('load', run);
  if (img.complete && img.naturalWidth) run();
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
