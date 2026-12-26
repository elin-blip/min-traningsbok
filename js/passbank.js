function stars(v) {
  return `<span class="stars">★★★★★<span style="width:${score(v) * 20}%">★★★★★</span></span> ${count(v) ? score(v).toFixed(1).replace('.', ',') + '/5' : 'Ej skattad'} (${count(v)})`;
}
function storageText() {
  return `<p>Historiken sparas bara här, i appen på hemskärmen eller i den här webbläsaren. På iPhone har appen och Safari varsin historik.</p>
    <p>Spara en säkerhetskopia ibland. När en kopia läses in läggs nya pass till, och inget som redan finns skrivs över.</p>`;
}
function aboutTrainingBook() {
  return `<details class="about-book">
    <summary>Om Min Träningsbok</summary>
    <p>Hej! Jag heter Elin och skapade Min Träningsbok för att samla favoritövningar, få variation i träningen och slippa fundera på vad jag ska träna nästa gång.</p>
    <p>Nu hoppas jag att fler får glädje av den.</p>
    <p>Appen är gratis, kräver inget konto och sparar din träningshistorik på din egen enhet. För att göra appen bättre delas anonym användningsdata, som tummar och vilka pass som görs. Det kan du stänga av under Min data.</p>
    <p>Den är utvecklad med hjälp av AI och förbättras löpande. Fel kan förekomma, så anpassa träningen efter egna förutsättningar.</p>
    <p>Saknar du något eller har idéer på förbättringar? Tipsa mig gärna!</p>
    <p>/Elin</p>
    <p><a href="#feedback-dialog" onclick="event.preventDefault();openFeedback()">Kontakta mig</a></p>
    <figure class="about-photos">
      <div class="about-photos-row">
        <img class="about-portrait" src="bilder/om-elin.webp" width="480" height="640"
          loading="lazy" alt="Elin i träningskläder">
      </div>
      <figcaption>För enkel och rolig träning!</figcaption>
    </figure>
  </details>`;
}
// Temporary notice while the app is being built. Set to false to remove it.
const showBuildNotice = false;
const buildNoticeKey = 'min-traningsbok-build-notice-dismissed';
function buildNotice() {
  let dismissed = false;
  try {
    dismissed = localStorage.getItem(buildNoticeKey) === '1';
  } catch (e) {}
  if (!showBuildNotice || dismissed) return '';
  return `<aside class="build-notice" id="build-notice">
      <p><strong>Appen byggs fortfarande.</strong> Saknar du ett pass eller något annat? <a href="#feedback-dialog" onclick="event.preventDefault();openFeedback()">Tipsa gärna!</a> /Elin</p>
      <button class="build-notice-close" onclick="dismissBuildNotice()" aria-label="Dölj">×</button>
    </aside>`;
}
function dismissBuildNotice() {
  try {
    localStorage.setItem(buildNoticeKey, '1');
  } catch (e) {}
  document.getElementById('build-notice')?.remove();
}
function hasStandardPassExercises(pass, version) {
  return [...pass.ids].sort().join() === [...version.ids].sort().join();
}
// Overview lists show the time without "Ca".
function listDuration(text) {
  return text.replace(/^Ca /, '');
}
// Every pass shows a time (Elin 2026-12-20). A pass with changed exercises, or
// an own pass, is estimated from the time each exercise takes in the passes.
function passDuration(pass, version) {
  if (version && hasStandardPassExercises(pass, version) && /\d/.test(pass.duration || '')) return pass.duration;
  return estimatedPassDuration(pass, version);
}
function estimatedPassDuration(pass, version) {
  const ids = version?.ids || pass.ids || [];
  const model = typeof passTimeModel === 'function' ? passTimeModel(pass.id) : null;
  const seconds =
    (model?.base || 0) +
    ids.reduce(
      (sum, id) =>
        sum +
        (model?.each?.[id] ??
          (typeof estimatedExerciseSeconds === 'function' ? estimatedExerciseSeconds({ id }, []) : 180)),
      0
    );
  return 'Ca ' + Math.max(5, Math.round(seconds / 300) * 5) + ' min';
}
// Warm-up and cool-down passes, shown as ordinary pass cards in their own section.
// Not shown on the passbank any more: warm-ups and cool-downs live inside each pass.
// Kept in case the section comes back.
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
// Intensity on one shared scale, shown in the profile list as five dots.
// Profile list: own dropdown so the dots can be in each profile's colour.
// Dots show "Intensitet" on one shared scale (level 0–5 in half steps).
function profileAverage(item) {
  return item.level || 0;
}
function profileDots(item) {
  const average = profileAverage(item);
  return `<span class="profile-dots" aria-label="Intensitet ${String(average).replace('.', ',')} av 5">${[1, 2, 3, 4, 5]
    .map(n => {
      const fill = Math.round(Math.max(0, Math.min(1, average - (n - 1))) * 100);
      return `<span class="level-dot" style="--fill:${fill}%"></span>`;
    })
    .join('')}</span>`;
}
// Profiles as picture cards (roadmap step 2, Elin 2026-12-19): photo, name,
// demand dots and the short guide line, in the profile's own colours. Used in
// the profile menu and, for new users, under the welcome picture.
function profileOrder() {
  return Object.entries(trainingProfiles).sort(
    ([idA, a], [idB, b]) =>
      Number(idA === activeLifeProfile) - Number(idB === activeLifeProfile) ||
      profileAverage(a) - profileAverage(b)
  );
}
function profileCard([id, item], inMenu) {
  return `<li><button type="button" ${inMenu ? 'role="option"' : ''} class="profile-option profile-card" data-p="${id}" aria-selected="${
    id === profile
  }" onclick="${inMenu ? 'closeProfileMenu();' : ''}switchProfile('${id}')"><span class="profile-card-photo" style="background-image:url('bilder/hero-${id}.webp?v=${heroPhotoVersion}')" aria-hidden="true"></span><span class="profile-card-text"><span class="profile-card-top"><span class="profile-option-name">${esc(item.name)}</span>${profileDots(item)}</span>${
    item.guide ? `<small class="profile-guide">${esc(item.guide)}</small>` : ''
  }</span></button></li>`;
}
function profileMenu() {
  return profileOrder()
    .map(entry => profileCard(entry, true))
    .join('');
}
function toggleProfileMenu(event) {
  event?.stopPropagation();
  const menu = document.getElementById('profile-menu');
  if (!menu.hidden) {
    closeProfileMenu();
    return;
  }
  menu.hidden = false;
  document.getElementById('profile').setAttribute('aria-expanded', 'true');
  document.addEventListener('click', closeProfileMenu, { once: true });
  document.addEventListener('keydown', profileMenuKey);
  menu.querySelector('[aria-selected="true"]')?.focus();
}
function profileMenuKey(event) {
  if (event.key === 'Escape') {
    closeProfileMenu();
    document.getElementById('profile')?.focus();
  }
}
function closeProfileMenu() {
  const menu = document.getElementById('profile-menu');
  if (menu) menu.hidden = true;
  document.getElementById('profile')?.setAttribute('aria-expanded', 'false');
  document.removeEventListener('click', closeProfileMenu);
  document.removeEventListener('keydown', profileMenuKey);
}

function passbankDisclosure(label, className, items, expanded = false) {
  return items.length
    ? `<details class="${className}" ${expanded ? 'open' : ''}>
    <summary class="passbank-tool-row"><span>${esc(label)}</span><span class="tool-end"><span class="tool-count">${items.length}</span></span></summary>
    <ul>${items.map(pass => `<li>${suggestionButton(pass)}</li>`).join('')}</ul>
  </details>`
    : '';
}
// Warm-up and cool-down cards show the end position of one of the pass's own
// exercises, in the profile's original artwork. Each card gets a different exercise.
// Where the last (end position) figure sits in each exercise illustration, as
// [left, right] fractions of the image width. Measured from the images.
const supportImageCrops = {
  '014620efc0b482970e86.webp': [0.568, 0.916],
  '0157b630908cf42de9bf.webp': [0.502, 0.996],
  '0293271d87c8d1ee34fc.webp': [0.536, 0.992],
  '0391e14ca47e604b24e5.webp': [0.42, 0.999],
  '05001ee0d5f0ff67fae9.jpg': [0.56, 0.876],
  '0598ae58b67fad413d9d.webp': [0.384, 0.645],
  '06c379f14a6282bff5a6.webp': [0.566, 0.902],
  '078cbb9f258fec2e6f33.webp': [0.538, 0.873],
  '0aec8597320fc0631934.webp': [0.595, 0.816],
  '0b1a578fbdb4a280045c.jpg': [0.774, 0.931],
  '0b311f3fd3445c04c2d3.webp': [0.571, 0.883],
  '0d0b5387d6bde254dd77.webp': [0.617, 0.77],
  '0e1236d9cb3ded6014b9.webp': [0.477, 0.884],
  '0e128b14e26adef9c548.webp': [0.549, 0.995],
  '0ea038c471b210ea8289.webp': [0.508, 0.995],
  '0fc284c9c54194dccb74.webp': [0.52, 0.996],
  '0fe7093dc51df5ac7eac.webp': [0.654, 0.784],
  '109da1530b4cd3b8f166.webp': [0.612, 0.764],
  '119edeb92ba6d2bcc42c.webp': [0.583, 0.823],
  '12928eb97a761919323f.jpg': [0.486, 0.894],
  '12f12d412764bd902025.webp': [0.447, 0.995],
  '1300ec203664b236a4c3.webp': [0.463, 0.83],
  '13f0aa0fccc1dccf03e4.webp': [0.54, 0.904],
  '164a6b965dd7f0a80922.webp': [0.608, 0.825],
  '180ee7afc9811b506cdf.webp': [0.597, 0.829],
  '1b01f245ee7def75bcaa.webp': [0.56, 0.866],
  '1b5165c37e79a933c025.webp': [0.535, 0.87],
  '1bef81f93612d5da661d.webp': [0.55, 0.954],
  'e57be49521b536264a1f.webp': [0.634, 0.862],
  '1c70fb6fae8223673ce8.webp': [0.824, 0.986],
  '1c754396b046fb75c9ee.jpg': [0.407, 0.896],
  '1e553cb583fe1331b0fd.webp': [0.456, 0.809],
  '1e83e235d8c5d6db010c.webp': [0.621, 0.82],
  '1fb3563e8b22ee07d572.webp': [0.528, 0.838],
  '20ec5e86b669e4a0cb7b.webp': [0.537, 0.995],
  '211ef0044a194a3a0b94.webp': [0.609, 0.825],
  '23303bfa5240e2b44986.webp': [0.518, 0.991],
  '23f9b66bc4046d7e1580.webp': [0.63, 0.835],
  '2412829574fb0044bc1b.webp': [0.742, 0.995],
  '27f74bde1aeb0491c518.webp': [0.557, 0.943],
  '28afb8719fa9caa29f8e.webp': [0.588, 0.734],
  '29194d0a8a231b23d20f.webp': [0.592, 0.85],
  '291d3d12a8baf94bba06.webp': [0.572, 0.997],
  '2a828b4dc85be1e8f436.webp': [0.546, 0.83],
  '2ab49613e3324d79be3c.webp': [0.489, 0.782],
  '2ac277171572ec5d709a.webp': [0.278, 0.984],
  '2c8c5d7ff814fe110b3d.webp': [0.52, 0.996],
  '2f47a9e59df8bcf787f4.webp': [0.588, 0.893],
  '2fe7a688766b4539b4b8.webp': [0.616, 0.946],
  '309c529cb23ccb64ba61.webp': [0.622, 0.975],
  '30f23777df6b9d19da93.webp': [0.581, 0.995],
  '318bf526680bc2b7a5e2.webp': [0.599, 0.786],
  'dc78a6f5757475d5e239.webp': [0.624, 0.982],
  '33627e4fde35dbea5093.webp': [0.611, 0.781],
  '33bb4ad327eaa5f45d87.webp': [0.603, 0.913],
  '36aba56dbabf6060b7a3.webp': [0.54, 0.827],
  '38f726a840ccf0e0cd91.webp': [0.526, 0.996],
  '39cb46a43013b792ace2.webp': [0.71, 0.99],
  '3a6ead20c077b162c71b.webp': [0.565, 0.826],
  '3b946035b7e7134a1e91.webp': [0.525, 0.995],
  '3d6f0045faaec9a64a5e.webp': [0.632, 0.851],
  'f45c8827e9c69d1d0bd1.webp': [0.772, 0.993],
  '40eebd5830275fe9c023.webp': [0.514, 0.996],
  '4168822a8fab9ec78779.webp': [0.689, 0.952],
  '42738d45a4ab2b1e2414.webp': [0.524, 0.991],
  '433ba3ef2543126c84c7.webp': [0.028, 0.443],
  '43b79dbd095761d9fe47.webp': [0.525, 0.818],
  '46355e2c1a4e51fc0fa8.webp': [0.647, 0.774],
  '47ec975e06abeeef05c6.webp': [0.582, 0.983],
  'ae03fba1d1e02853bb01.webp': [0.632, 0.992],
  '4b608a11f8fd9adb873a.webp': [0.584, 0.997],
  '4c33f24a665cf0bacb3b.webp': [0.608, 0.885],
  'a71fc342488974c102a0.webp': [0.632, 0.989],
  '4d2ba0788fd1aad72114.webp': [0.591, 0.839],
  '4dbcaa3a9c68c735695f.webp': [0.587, 0.992],
  '5143b46f2ddb9dd54496.webp': [0.522, 0.996],
  '51a0366ee0f1c16a8045.webp': [0.589, 0.837],
  '51b26d856eccf3850b0c.webp': [0.547, 0.898],
  '525afb5e679c200380d7.webp': [0.609, 0.807],
  '5417ebf15d4c6c8a6bc1.webp': [0.533, 0.996],
  '55e4e387714607996492.webp': [0.55, 0.983],
  '5623f86c649f794a0607.webp': [0.532, 0.996],
  '56372c1a625a4b8c5632.webp': [0.524, 0.996],
  '592590ad06cc6bb61f7d.webp': [0.619, 0.984],
  '59be905a60fc8bfaffb3.webp': [0.547, 0.716],
  '5e7a1c0323177c47ef8c.webp': [0.648, 0.991],
  '5f9d5451a3c1802a585e.webp': [0.473, 0.994],
  '61b4db04005d47e51dff.webp': [0.397, 0.645],
  '6426f11623604b2c97ff.webp': [0.574, 0.996],
  '65323ed745c58180ba31.webp': [0.509, 0.879],
  '659697f4c6a563923d9b.webp': [0.584, 0.796],
  '6631dbc2b4bd0b5157eb.webp': [0.437, 0.996],
  '6793a95978a04035b930.webp': [0.682, 0.941],
  '68f66cb305e79008ec7e.webp': [0.618, 0.994],
  '69e7afac5d177094d569.webp': [0.307, 0.685],
  '69ebbfe4c2e1ce11552d.webp': [0.605, 0.82],
  '6a07b6cada44d9a80df1.webp': [0.806, 0.986],
  '6b95ef19e71bc91e1118.webp': [0.404, 0.992],
  '6ca1d21166313bd4916f.webp': [0.234, 0.36],
  '6ccac5517046f791d698.webp': [0.554, 0.878],
  '6d1149ba09166311ee27.webp': [0.576, 0.767],
  '6d248a4dea8f65d994d2.webp': [0.571, 0.939],
  '6e41ed5fb3e311dda013.webp': [0.741, 0.996],
  '717a7094e041126b8ca1.webp': [0.296, 0.662],
  '719cc22fe840d2a4caa4.webp': [0.63, 0.795],
  '7224ad5fa140d376eea2.webp': [0.605, 0.825],
  '74c042d7e0c2e33eebed.webp': [0.507, 0.993],
  '74eb724b21ab7b0f2379.webp': [0.505, 0.767],
  '750df5ec8598e5fb207a.webp': [0.329, 0.992],
  '7652b675eb6f95146d47.webp': [0.437, 0.996],
  '77544f89c9bc5df9a4b6.webp': [0.385, 0.647],
  '78bc04b7689488aae772.webp': [0.543, 0.995],
  '78ea02f3dabff89ad01b.webp': [0.55, 0.995],
  '798e3fa392c4f65124cc.webp': [0.607, 0.876],
  '79c8bac0eca18d4f6b42.webp': [0.756, 0.912],
  '7c44c6569e9416c55c0e.webp': [0.647, 0.874],
  '81bcb0489f1fdd63ea4c.webp': [0.518, 0.995],
  '82ee756a30dbc8d027a4.jpg': [0.628, 0.936],
  '849032f6ce7161e73404.webp': [0.523, 0.996],
  '84d47adeb2f648049865.webp': [0.622, 0.934],
  '873df6d2c5268d23948c.webp': [0.366, 0.995],
  '8741796e228e913a00d3.webp': [0.535, 0.988],
  '8772c9c82474ad00d22c.webp': [0.566, 0.994],
  '87afc13a703be0c5aeb5.webp': [0.469, 0.997],
  '7d36c11a8c7062c44cd5.webp': [0.699, 0.99],
  '885a4bc61cdd3b2a8eeb.webp': [0.571, 0.937],
  '8961d993f42ce035b621.webp': [0.52, 0.977],
  '89ede238e8a4d88521d2.webp': [0.601, 0.833],
  '8e7fe6474f6317ea6efc.jpg': [0.444, 0.832],
  '8fd56f16e8e029119afb.webp': [0.588, 0.957],
  '90d6f19ed0b159d77368.webp': [0.476, 0.884],
  '910a3316f57c87ab8489.webp': [0.603, 0.86],
  '91d194bfbdd3594a0fb9.webp': [0.53, 0.928],
  'ded78ad73322c74138ad.webp': [0.565, 0.956],
  '93dfed9306c816e8ea01.webp': [0.712, 0.852],
  '93e21920b75f92ad7fc6.webp': [0.54, 0.901],
  '94115ced8b8399cb1d2f.webp': [0.778, 0.903],
  '941dd4cf593bee0690c5.webp': [0.532, 0.972],
  '94b43e865e63288c2ac8.webp': [0.614, 0.815],
  '94ec1df65835b34c1a3b.webp': [0.797, 0.989],
  '97de1a511c4436e497aa.jpg': [0.619, 0.813],
  '984f8a31a7e96bb5f995.webp': [0.627, 0.787],
  '9864281fdbeee15d9d53.webp': [0.566, 0.94],
  '98f2779f8a3cd0ea3842.webp': [0.545, 0.972],
  '9a1ee6bbdac6f9e857aa.jpg': [0.557, 0.824],
  '9b8537ed41c641228b0c.webp': [0.502, 0.995],
  '9c1655e18189fe7ad734.webp': [0.54, 0.966],
  '608e0fb9344bd3c8f1ce.webp': [0.626, 0.982],
  '9e45ffd39a24bb446bf0.webp': [0.614, 0.766],
  '9e94065cdefcdb1cbb16.webp': [0.56, 0.995],
  'efcb29f6e55e341d868c.webp': [0.774, 0.993],
  'a05eab10e8fda9f56ea7.webp': [0.524, 0.997],
  'a500d16046894724cab9.webp': [0.602, 0.834],
  'a60cbe21989ea33a4599.webp': [0.135, 0.861],
  'a76b243289d0734ad9b4.webp': [0.521, 0.978],
  'ab35798fdcb14bd33cf8.webp': [0.523, 0.976],
  'ac1fb716613d2f4d0698.webp': [0.432, 0.995],
  'ae448189907d17b4a146.webp': [0.77, 0.901],
  'ae6df96618b88d078c38.webp': [0.622, 0.811],
  'aeec7a95ea13c49bc04d.webp': [0.559, 0.995],
  'b03a5347bc4fce4d9d7c.webp': [0.669, 0.991],
  'b0b7a970bafa1d60142a.webp': [0.572, 0.989],
  'b1d368cb2f574e998c71.webp': [0.459, 0.89],
  'b218a3413eb1854a0107.webp': [0.59, 0.994],
  'b5e827b6f35965657d39.webp': [0.765, 0.924],
  'b66fde8f700e649f6e80.webp': [0.532, 1.0],
  'b6da1247262775bad716.webp': [0.598, 0.758],
  'b7a562e98ea99341c4ea.webp': [0.565, 0.827],
  '9d13bfe480b1d708e607.webp': [0.598, 0.993],
  'b8f261b15abf2f5eef5e.webp': [0.596, 0.825],
  'b907473c105f0e5de907.webp': [0.162, 0.382],
  'bd7d210cae126dc79220.webp': [0.528, 0.979],
  'be1477cb7a7ba49288cc.webp': [0.528, 0.969],
  'bed160c5d432c68901df.webp': [0.605, 0.809],
  'bee2d033ba3f734fd61a.webp': [0.176, 0.405],
  'c156d5a4487e09084840.webp': [0.507, 0.877],
  'c3615a647c357fd01158.webp': [0.687, 0.995],
  'c40f261b85fde8122bf8.webp': [0.523, 0.996],
  'c72d597ef57366c51883.webp': [0.566, 0.904],
  'c782654018a4745d1aaa.jpg': [0.529, 0.909],
  'c9621caaf3f2b6d2aa70.webp': [0.548, 0.991],
  'c975c9ef7742bd558888.webp': [0.537, 0.992],
  'cc1193618ba378875d4c.webp': [0.608, 0.758],
  'cc4bb026a9aa90b0f7c7.webp': [0.592, 0.746],
  'ccfe1b50d1fb9b866b46.webp': [0.588, 0.81],
  'cf6669ce2b25ec53e7d5.webp': [0.514, 0.996],
  'cf8366060750110cd45f.webp': [0.615, 0.948],
  'd00b140f6b4f0b371b0f.webp': [0.492, 1.0],
  'd05c7c6c720b670aa3d4.webp': [0.132, 0.862],
  'd106120851e933056e78.webp': [0.513, 0.995],
  'd3b3d692a1bad212b584.webp': [0.616, 0.77],
  'd669bacda7187472fe78.webp': [0.788, 0.94],
  'd74086f5fb47d720aae3.webp': [0.712, 0.995],
  'd8b0253186f73dcb3b53.webp': [0.558, 0.936],
  'd8e54bb3968d0f531281.webp': [0.405, 0.992],
  '3558e9d0285b58be34e4.webp': [0.493, 0.993],
  'db9caa5add61d33344e7.webp': [0.543, 0.996],
  'dc1b0cdae58bb9b56fed.webp': [0.628, 0.817],
  'ddb5b0c98b6114187fe0.webp': [0.492, 0.996],
  'de2f21e73ec89640b502.webp': [0.548, 0.996],
  'dfecde96f163928157a0.webp': [0.541, 0.813],
  'e174b237ed3e730fd7be.webp': [0.541, 0.996],
  'e1bd660e4dae9483e3e3.webp': [0.526, 0.837],
  'e2143a7f0f20a262448b.webp': [0.544, 0.995],
  'e251fc1f9727736309e3.webp': [0.547, 0.996],
  'e35f777de3702a147023.webp': [0.817, 0.974],
  'e40a1bf661fd68fdc806.webp': [0.56, 0.745],
  'e4f0320aa0c0915dc59c.webp': [0.482, 0.99],
  'e5f53ecfe51b4d16573c.webp': [0.612, 0.811],
  'e7d116bed35462cf8373.webp': [0.714, 0.855],
  'e8740e1de896b8cd7ceb.webp': [0.614, 0.997],
  'e8888ec51f611e5b44f0.webp': [0.603, 0.809],
  'e8d397dc9b4d63f338e9.webp': [0.438, 0.995],
  'e9034fd43697ac93c56c.webp': [0.614, 0.838],
  'ea3a47d2f18b77ccad73.webp': [0.62, 0.93],
  'eaa4724b9e41dcc05faa.webp': [0.584, 0.783],
  'eb44e17965586e44837b.webp': [0.675, 0.814],
  '26b970a0d50c9bee7826.webp': [0.771, 0.993],
  'ed589cb615a97b03bf84.webp': [0.504, 0.995],
  'edaf84cdae2195fa8f32.webp': [0.584, 0.786],
  'edd0f2bc98fbf722ee6e.webp': [0.551, 0.995],
  'eeac13dcd074cdd5441d.webp': [0.528, 0.974],
  'ef1c7c10fe1ae990bf73.webp': [0.71, 0.851],
  'a1ef46d3c3f892c61999.webp': [0.676, 0.943],
  'f19bf63217f718d0629f.webp': [0.603, 0.793],
  'f43d1be64f225e2a30b6.webp': [0.538, 0.993],
  'f4dc8077073e0f9bdb8c.webp': [0.605, 0.758],
  'f4efee58b463a248cee6.webp': [0.466, 0.995],
  '422f3ced3c102b419abf.webp': [0.656, 0.982],
  'f70bcb216dd0bec88b63.webp': [0.758, 0.99],
  'f79f971562ca9b7679a9.webp': [0.517, 0.991],
  'f7cf76a174b5708562c4.webp': [0.44, 0.963],
  'f800f4a59c402eccaca7.webp': [0.595, 0.755],
  'f8cad813e378584c8c12.webp': [0.602, 0.913],
  'f8e7528c44a8fd55a1e2.webp': [0.585, 0.997],
  'f917e988089e4b41d712.webp': [0.571, 0.938],
  'fa2efa819adc2ff0bf9b.webp': [0.626, 0.885],
  'fa55d68e369428219664.webp': [0.6, 0.787],
  'fbd55a393703e5651266.webp': [0.487, 0.936],
  'feb4dde909a58a9cb6d8.jpg': [0.561, 0.997],
  'ff0bc3f43e76720e16e2.webp': [0.421, 0.616],
  'ffc6d92c68ceaf681b6c.webp': [0.607, 0.907],
  '00fc2f9b1928216bb20d.webp': [0.775, 0.993]
};
const supportImagePreference = [
  'Half-kneeling Hip Flexor Stretch',
  'Hip opener',
  'Sidoböj med armsträckning',
  'Sidosteg med armlyft',
  'Diagonala knälyft',
  'Häldopp med armrörelse',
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
// Favourite passes (Elin 2026-12-19): a star on every pass card and in the pass
// view moves the pass to "Mina favoriter" high up on the passbank. Stored per
// profile in db.favoritePasses (pass ids, in the order they were starred).
function favoritePasses() {
  return Array.isArray(db.favoritePasses) ? db.favoritePasses : [];
}
function isFavoritePass(id) {
  return favoritePasses().includes(id);
}
function favoriteStar(pass, extraClass = '') {
  const on = isFavoritePass(pass.id);
  return `<button type="button" class="fav-star${extraClass}" aria-pressed="${on}" aria-label="${on ? 'Ta bort från favoriter' : 'Lägg till i favoriter'}: ${esc(pass.name)}" onclick="toggleFavoritePass('${pass.id}', event)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button>`;
}
function toggleFavoritePass(id, event) {
  event?.stopPropagation();
  const list = favoritePasses();
  db.favoritePasses = list.includes(id) ? list.filter(item => item !== id) : [...list, id];
  persist();
  if (active) {
    render();
    return;
  }
  const y = window.scrollY;
  home();
  window.scrollTo(0, y);
}

function passbankCard(pass, image) {
  const version = latest(pass);
  const completions = db.versions
    .filter(item => item.pass === pass.id)
    .reduce((total, item) => total + item.logs.length, 0);
  const rating = ''; // Pass ratings were replaced by thumbs per exercise.
  const heading = pass.category ? 'h4' : 'h3';
  const history = version.logs.length ? ` · Senast ${esc(version.logs.at(-1).date)}` : '';

  return `<article class="pass-card-wrap">
    ${favoriteStar(pass)}
    <button class="compact-pass" onclick="openPass(${version.id})">
      <div class="info"><${heading}>${esc(pass.name)}${bandTag(pass)}</${heading}>${rating}
        <p class="muted">${esc(listDuration(passDuration(pass, version)))} · ${esc(pass.place || 'Hemma / gym')}${equipmentWithoutBand(pass.equipment) ? ' · ' + esc(equipmentWithoutBand(pass.equipment)) : ''}</p>
        ${completions ? `<p class="muted">${completions} ${completions === 1 ? 'gång' : 'gånger'}${history}</p>` : ''}
      </div>
      ${image === '' ? '' : `<div class="pass-map">${image || muscleMap(version.ids)}</div>`}<span class="passbank-chevron" aria-hidden="true"></span>
    </button>
  </article>`;
}

function hasTrainingPlaceChoice() {
  return placeChoiceProfiles.includes(profile) && ['Hemma', 'Gym'].every(place =>
    passes.some(pass => !pass.office && !pass.own && !pass.routine && pass.id >= 'P008' &&
      profileCanUsePass(pass) && latest(pass)?.ids.length && (pass.place || 'Hemma / Gym').includes(place))
  );
}

function trainingPlaceChoice() {
  if (!hasTrainingPlaceChoice()) return '';
  return `<div class="training-place" role="group" aria-label="Var vill du träna?">
    <span>Var vill du träna?</span>
    ${['Hemma', 'Gym', 'Alla'].map(place =>
      `<button type="button" data-place="${place}" aria-pressed="${placeFilter === place}"
        onclick="chooseTrainingPlace('${place}')">${place === 'Alla' ? 'Båda' : place}</button>`
    ).join('')}
  </div>`;
}

function chooseTrainingPlace(place) {
  try {
    localStorage.setItem(trainingPlaceKey, place);
  } catch (e) {}
  placeFilter = place;
  home();
  document.querySelector('.training-place [aria-pressed="true"]')?.focus({ preventScroll: true });
}

// First visit: an open list of the profiles and nothing else, so nobody lands
// in one profile without seeing the others (Elin 2026-12-21).
function needsProfileChoice() {
  if (profileChosen) return false;
  const started = Object.values(historyByProfile()).some(data =>
    data.versions?.some(version => version.logs?.length)
  );
  return !started;
}
function profileChooser() {
  active = null;
  app.innerHTML = `${typeof installTopBanner === 'function' ? installTopBanner() : ''}
    <header class="passbank-header">
      <div><h1>Min Träningsbok</h1><small class="app-slogan">För enkel och rolig träning</small></div>
    </header>
    <section class="first-profile-choice" aria-labelledby="first-profile-title">
      <h2 id="first-profile-title">Välj den profil som passar dig</h2>
      <p class="first-profile-sub">Du kan byta profil när du vill.</p>
      <div class="profile-menu-caption" aria-hidden="true">Intensitet</div>
      <ul class="profile-cards">${profileOrder()
        .map(entry => profileCard(entry, false).replace('aria-selected="true"', 'aria-selected="false"'))
        .join('')}</ul>
    </section>`;
  window.scrollTo(0, 0);
}
function home(showSupportPasses = false) {
  if (needsProfileChoice()) return profileChooser();
  if (placeFilter !== 'Alla' && placeFilter === preferredPlace() && !hasTrainingPlaceChoice())
    placeFilter = 'Alla';
  active = null;
  const [suggestion, ...alternatives] = suggestedPasses();
  const eligible = matching();
  const workouts = eligible
    .filter(pass => !pass.office && !pass.own && !isFavoritePass(pass.id))
    .map(pass => ({
      pass,
      // Most done first, then the longest.
      done: db.versions
        .filter(version => version.pass === pass.id)
        .reduce((sum, version) => sum + version.logs.length, 0),
      minutes: hasStandardPassExercises(pass, latest(pass)) ? pass.minutes || 0 : 0
    }))
    .sort((a, b) => b.done - a.done || b.minutes - a.minutes)
    .map(item => item.pass);
  const office = eligible.filter(pass => pass.office && !isFavoritePass(pass.id));
  const favorites = favoritePasses()
    .map(id => eligible.find(pass => pass.id === id))
    .filter(Boolean);
  app.innerHTML = `${typeof installTopBanner === 'function' ? installTopBanner() : ''}
    <header class="passbank-header">
      <div><h1>Min Träningsbok</h1><small class="app-slogan">För enkel och rolig träning</small></div>
      <div class="profile-select">
        <span id="profile-label">Träningsprofil</span>
        <button type="button" id="profile" class="profile-button" aria-haspopup="listbox" aria-expanded="false" aria-controls="profile-options" aria-labelledby="profile-label profile" onclick="toggleProfileMenu(event)">${esc(trainingProfiles[profile].name)}<span class="profile-caret" aria-hidden="true"></span></button>
        <div id="profile-menu" class="profile-menu" hidden>
          <div class="profile-menu-caption" aria-hidden="true">Intensitet</div>
          <ul id="profile-options" class="profile-cards" role="listbox" aria-labelledby="profile-label">${profileMenu()}</ul>
        </div>
      </div>
    </header>
    ${welcomeBlock()}
    ${trainingPlaceChoice()}
    ${bandChoice()}
    ${buildNotice()}
    ${passSuggestions(suggestion)}
    <div class="manual-add-row"><button class="manual-add" onclick="editManualActivity()">+ Registrera egen träning</button></div>
    <nav class="passbank-tools" aria-label="Träningsverktyg">
      ${passbankDisclosure('Fler förslag', 'other-suggestions', alternatives)}
      ${passFiltersHtml}
    </nav>
    ${
      favorites.length
        ? `<section class="passbank-list favorite-passes${foldedSection('fav') ? ' folded' : ''}" aria-labelledby="favorite-passes-title">
      <h2 class="passbank-list-heading fold-heading" id="favorite-passes-title">${foldButton('fav', 'Mina favoriter')}</h2>
      ${favorites.map(pass => passbankCard(pass)).join('')}
    </section>`
        : ''
    }
    ${typeof ownPassSection === 'function' ? ownPassSection() : ''}
    <section class="passbank-list${foldedSection('all') ? ' folded' : ''}" aria-labelledby="passbank-list-title">
      <h2 class="passbank-list-heading fold-heading" id="passbank-list-title">${foldButton('all', 'Alla träningspass')}</h2>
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
      }${workouts.length ? '' : '<p class="muted passbank-empty">Inga träningspass matchar mina filter.</p>'}
    </section>
    ${
      office.length
        ? `<section class="passbank-list office-resets${foldedSection('office') ? ' folded' : ''}" aria-labelledby="office-resets-title">
      <h2 class="fold-heading" id="office-resets-title">${foldButton('office', profile === 'active-life' ? 'Korta rörlighetspass' : 'Kontorspaus')}</h2>
      ${office.map(pass => passbankCard(pass)).join('')}
    </section>`
        : ''
    }
    <section class="passbank-list library-section" aria-label="Övningsbibliotek">
      <article>
        <button class="compact-pass library-card" onclick="openLibraryFromHome()">
          <div class="info"><h3>Övningsbibliotek</h3><p class="muted">Alla övningar</p></div>
          <div class="pass-map"><svg class="library-book" viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><g fill="none" stroke="#2f2f2f" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"> <path d="M14 22 V76 Q36 70 58 80 Q82 70 104 76 V22" fill="#fff"/> <path d="M58 76 Q38 64 18 70 V14 Q40 8 58 22 Z" fill="#fff"/> <path d="M58 76 Q78 64 98 70 V14 Q76 8 58 22 Z" fill="#fff"/> <path d="M98 18 h6 v14 l-6 4" fill="var(--profile-soft)"/> <path d="M28 33 l7 7 l13 -15" stroke="var(--profile-accent)" stroke-width="5"/> <path d="M28 52 Q38 50 48 52 M28 60 Q38 58 48 60 M68 30 Q78 28 88 30 M68 40 Q78 38 88 40 M68 50 Q76 48 84 50"/> </g></svg></div><span class="passbank-chevron" aria-hidden="true"></span>
        </button>
      </article>
    </section>
    <footer>
      ${weeklyWorkoutHistory()}
      ${muscleNeedMap(suggestion)}
      ${sharedHistory()}
      ${aboutTrainingBook()}
      <details class="settings-panel about-book"><summary onclick="typeof markOwnerDevice === 'function' && markOwnerDevice()">Min data</summary>
        ${storage ? storageText() : '<p>Lagring fungerar inte i den här webbläsaren, så historiken kan inte sparas.</p>'}
        <div class="passbank-footer-actions">
        <button class="backup-button" onclick="backup()">Spara säkerhetskopia nu</button>
        <button onclick="document.getElementById('history-import').click()">Läs in säkerhetskopia</button>
        <input id="history-import" type="file" accept=".json,application/json" onchange="importHistory(this)" hidden>
        <button class="clear-history" onclick="clearHistory()">Radera historik och återställ app</button>
      </div>
      ${typeof snapshotRestore === 'function' ? snapshotRestore() : ''}
      <small id="history-import-status" role="status"></small>
      ${typeof shareThumbs === 'function' ? `<label class="share-thumbs"><input type="checkbox" ${shareThumbs() ? 'checked' : ''} onchange="setShareThumbs(this.checked)"><span>Dela anonym användningsdata så att appen kan bli bättre<small class="share-thumbs-note">Tummar, utbytta övningar och registrerade pass (profil, pass, minuter, plats och hoppade övningar). Inga namn, ingen träningshistorik.</small></span></label>` : ''}
      </details>
      ${typeof darkTestSwitch === 'function' ? darkTestSwitch() : ''}
      <button id="install-app" class="library-link" onclick="installTrainingBook()" ${isTrainingBookInstalled() ? 'hidden' : ''}><img src="icons/app-192.png?v=3" alt="" width="24" height="24">Lägg till på hemskärmen</button>
      <button id="share-app" class="library-link" onclick="shareTrainingBook()"><svg class="share-icon" viewBox="2.5 2 19 19" aria-hidden="true"><path d="M12 14.5V3.5M7.5 8 12 3.5 16.5 8M5 11.5v6A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5v-6"/></svg>Dela appen med en vän</button>
      <button id="copy-link" class="library-link" onclick="copyTrainingBookLink()"><svg class="share-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>Kopiera länk</button>
      <small id="share-status" role="status"></small>
    </footer>`;
}

// Floating shortcut once you have scrolled down a page: "← Passbank" on other
// pages, and the suggested pass on the Passbank itself.
// One button that follows the scroll direction: "↓ Ner" while scrolling down,
// "↑ Upp" while scrolling up or at the end (Elin 2026-12-20).
let stepLastY = window.scrollY;
let stepDown = true;
function updatePassbankShortcut() {
  const nearEnd = window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 40;
  if (!scrollStepFrame && Math.abs(window.scrollY - stepLastY) > 6) {
    stepDown = window.scrollY > stepLastY;
    stepLastY = window.scrollY;
  }
  const button = document.getElementById('passbank-shortcut');
  if (!button) return;
  const onPassbank = Boolean(app.querySelector('.passbank-header'));
  const suggestion = app.querySelector('.suggestion-featured');
  const name =
    suggestion?.dataset.name || suggestion?.querySelector('span')?.firstChild?.textContent.trim();
  // Hidden down among the history and statistics, where it would cover text.
  const footer = onPassbank && app.querySelector('footer');
  const inFooter = footer && footer.getBoundingClientRect().top < window.innerHeight * 0.7;
  // Not while the hero card itself is on screen.
  const heroRect = onPassbank && suggestion?.closest('.next-hero')?.getBoundingClientRect();
  const heroVisible = heroRect && heroRect.bottom > 0 && heroRect.top < window.innerHeight;
  // Own passes (step 8): back to the pass being edited from the exercise list
  // and the own-exercise form; no button in the editor itself (it has Spara).
  const inOwnPicker = Boolean(app.querySelector('.own-picker'));
  const inOwnForm = Boolean(app.querySelector('.own-exercise-form'));
  const inOwnEditor = !inOwnForm && Boolean(app.querySelector('.own-editor'));
  // Hidden while the page is pinch-zoomed: a fixed button then sits over the
  // content and a tap meant for an exercise can leave the pass (Elin 2026-12-21).
  const zoomed = (window.visualViewport?.scale || 1) > 1.05;
  button.hidden = window.scrollY < 300 || inOwnEditor || onPassbank || zoomed;
  // On the passbank: up and down buttons that move one step at a time (Elin 2026-12-20).
  const steps = document.getElementById('scroll-steps');
  if (steps) {
    steps.hidden = !onPassbank || window.scrollY < 300 || !name || heroVisible || zoomed;
    const down = stepDown && !nearEnd;
    steps.querySelector('[data-step="1"]').hidden = !down;
    steps.querySelector('[data-step="-1"]').hidden = down;
  }
  const inLibrary = Boolean(app.querySelector('.library-nav'));
  const inSwap = Boolean(app.querySelector('.swap-view'));
  button.textContent = inOwnPicker || inOwnForm
    ? '← Tillbaka till passet'
    : onPassbank
    ? ''
    : inLibrary
      ? '← Tillbaka'
      : inSwap
        ? '← Tillbaka till passet'
        : '← Min passbank';
}
function usePassbankShortcut() {
  const suggestion = app.querySelector('.passbank-header') && app.querySelector('.suggestion-featured');
  // In the library: back to exactly where the library was opened from.
  if (app.querySelector('.library-nav') && typeof leaveLibrary === 'function') return leaveLibrary();
  if (app.querySelector('.swap-view') && typeof backToPass === 'function') return backToPass();
  if (app.querySelector('.own-exercise-form')) return closeOwnExerciseForm();
  if (app.querySelector('.own-picker')) {
    renderOwnPassEditor();
    window.scrollTo(0, 0);
    return;
  }
  // On the passbank: back up to Mitt nästa pass (Elin 2026-12-20).
  if (suggestion) return window.scrollTo({ top: 0, behavior: 'smooth' });
  // From an open pass, leave the same way as "← Min passbank" at the top, so a
  // swapped exercise gives the same warning (Elin 2026-12-20).
  else if (app.querySelector('.pass-main-heading') || (typeof historyReturn !== 'undefined' && historyReturn)) {
    if (!app.querySelector('.pass-main-heading') || typeof leavePass !== 'function') return leavePass();
    return leavePass();
  } else home();
  window.scrollTo(0, 0);
}
window.addEventListener('scroll', updatePassbankShortcut, { passive: true });
new MutationObserver(updatePassbankShortcut).observe(app, { childList: true });
window.visualViewport?.addEventListener('resize', updatePassbankShortcut);

// Pass headings on the passbank fold in and out like the library's sections
// (open by default, Elin 2026-12-15). Remembered on the device.
const foldedSectionsKey = 'min-traningsbok-folded-sections';
function foldedSections() {
  try {
    return JSON.parse(localStorage.getItem(foldedSectionsKey) || '[]');
  } catch (e) {
    return [];
  }
}
function foldedSection(key) {
  return foldedSections().includes(key);
}
function foldButton(key, label) {
  const folded = foldedSection(key);
  return `<button type="button" class="fold-toggle" aria-expanded="${!folded}" onclick="toggleFoldedSection('${key}', this)"><span class="fold-mark" aria-hidden="true">${folded ? '▶' : '▼'}</span>${label}</button>`;
}
function toggleFoldedSection(key, button) {
  const list = foldedSections();
  const folded = !list.includes(key);
  const next = folded ? [...list, key] : list.filter(item => item !== key);
  try {
    localStorage.setItem(foldedSectionsKey, JSON.stringify(next));
  } catch (e) {}
  button.closest('section').classList.toggle('folded', folded);
  button.setAttribute('aria-expanded', String(!folded));
  button.querySelector('.fold-mark').textContent = folded ? '▶' : '▼';
}

// New users (no registered pass in any profile) choose a profile in a row of
// five round photos, with the chosen profile's guide line under it; it goes
// away after the first pass (roadmap step 4, Elin 2026-12-19: calmer first
// screen, so "Mitt nästa pass" shows straight away).
// Removed by Elin 2026-12-21: new users go straight to Mitt nästa pass. Kept for reference.
const showWelcomeBlock = false;
function welcomeBlock() {
  if (!showWelcomeBlock) return '';
  const started = Object.values(historyByProfile()).some(data =>
    data.versions?.some(version => version.logs?.length)
  );
  if (started) return '';
  return `<section class="welcome-block" aria-label="Välj profil"><p class="welcome-label">Välj profil</p><ul class="profile-avatars" aria-label="Välj träningsprofil">${profileOrder()
    .map(
      ([id, item]) =>
        `<li><button type="button" class="profile-avatar" data-p="${id}" aria-pressed="${id === profile}" onclick="switchProfile('${id}')"><span class="profile-avatar-photo" style="background-image:url('bilder/hero-${id}.webp?v=${heroPhotoVersion}')" aria-hidden="true"></span>${esc(item.name)}</button></li>`
    )
    .join('')}</ul></section>`;
}

// iPhone swallows the first tap while the page is still gliding after a swipe
// (it only stops the scroll). Act on the touch itself so one tap is enough
// (Elin 2026-12-20); the click that may follow is ignored.
(() => {
  const button = document.getElementById('passbank-shortcut');
  if (!button) return;
  let touchedAt = 0;
  // Acts when the finger lifts, not when it lands: the button sits near the
  // bottom edge, and iPhone's app-switch swipe starts there (Elin 2026-12-23:
  // switching app asked to leave the pass). A moved or cancelled touch does nothing.
  let start = null;
  button.addEventListener(
    'touchstart',
    event => {
      event.preventDefault();
      const t = event.touches[0];
      start = { x: t.clientX, y: t.clientY, at: Date.now() };
    },
    { passive: false }
  );
  button.addEventListener('touchcancel', () => { start = null; });
  button.addEventListener(
    'touchend',
    event => {
      const t = event.changedTouches[0];
      const s = start;
      start = null;
      if (!s || !t) return;
      event.preventDefault();
      if (Math.abs(t.clientX - s.x) > 12 || Math.abs(t.clientY - s.y) > 12 || Date.now() - s.at > 700) return;
      const r = button.getBoundingClientRect();
      if (t.clientX < r.left || t.clientX > r.right || t.clientY < r.top || t.clientY > r.bottom) return;
      touchedAt = Date.now();
      usePassbankShortcut();
    },
    { passive: false }
  );
  button.addEventListener('click', () => {
    if (Date.now() - touchedAt > 800) usePassbankShortcut();
  });
})();

// One step up or down per tap. Moved frame by frame from the script, so a tap
// during the glide after a swipe moves the page at once (iPhone otherwise only
// stops the glide).
let scrollStepFrame = 0;
function scrollStep(direction) {
  cancelAnimationFrame(scrollStepFrame);
  const from = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  // Up goes all the way to the top; down goes to Kontorspaus (Korta
  // rörlighetspass in Active Life), or to the end once past it (Elin 2026-12-24).
  const office = document.getElementById('office-resets-title');
  const officeY = office ? Math.round(office.getBoundingClientRect().top + from - 12) : null;
  const to =
    direction < 0
      ? 0
      : Math.min(max, officeY !== null && officeY > from + 8 ? officeY : max);
  const start = performance.now();
  const step = now => {
    const t = Math.min(1, (now - start) / 600);
    window.scrollTo(0, from + (to - from) * (1 - Math.pow(1 - t, 3)));
    if (t < 1) scrollStepFrame = requestAnimationFrame(step);
    else {
      scrollStepFrame = 0;
      stepLastY = window.scrollY;
      updatePassbankShortcut();
    }
  };
  window.scrollTo(0, from);
  scrollStepFrame = requestAnimationFrame(step);
}
(() => {
  const steps = document.getElementById('scroll-steps');
  if (!steps) return;
  let touchedAt = 0;
  // iPhone does not move the page from a script while the finger is still on
  // the screen, so the touch only stops the glide and the step starts when the
  // finger lifts (Elin 2026-12-20).
  steps.addEventListener(
    'touchstart',
    event => {
      if (event.target.closest('button[data-step]')) event.preventDefault();
    },
    { passive: false }
  );
  steps.addEventListener(
    'touchend',
    event => {
      const button = event.target.closest('button[data-step]');
      if (!button || button.disabled) return;
      event.preventDefault();
      touchedAt = Date.now();
      scrollStep(Number(button.dataset.step));
    },
    { passive: false }
  );
  steps.addEventListener('click', event => {
    const button = event.target.closest('button[data-step]');
    if (button && Date.now() - touchedAt > 800) scrollStep(Number(button.dataset.step));
  });
})();
