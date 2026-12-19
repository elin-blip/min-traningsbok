# Min Träningsbok

Instructions for any AI assistant or developer working on this repo (Codex, ChatGPT, Copilot, Claude, people). `.github/copilot-instructions.md` points here.

**Keep this file up to date.** Several assistants (ChatGPT/Codex and Claude) work on the app in turn, and this file is their shared memory. In the same commit as your change, update this file whenever you:

- make or change a product decision (see "Product decisions" below);
- change the file structure;
- add a data field;
- add a new rule Elin asks for.

Read the whole file before you start.

## App

- A Swedish, mobile-first static training log, hosted on GitHub Pages.
- No package manager, build step, framework or backend. Plain HTML, CSS and JavaScript only.
- Keep the existing Swedish text and UI tone.

## File structure

- `index.html`: markup only (main container, dialogs, feedback form) and the script tags.
- `css/app.css`: all styles.
- `training-program.js`, `illustration-assets.js`: program definitions and the illustration map.
- `js/`: app logic, split by topic and loaded in this order:
  1. `profiles-active-life.js`: data for the Active Life profile
  2. `profiles-standard.js`: exercise bank, support passes, office resets, training profiles
  3. `state.js`: chosen profile, saved data (`db`), storage, migrations
  4. `passes.js`: pass versions, time filters, program updates, planned doses
  5. `suggestions.js`: next-pass suggestions
  6. `illustrations.js`: exercise images and muscle maps
  7. `passbank.js`: start page (passbank)
  8. `workout.js`: an open pass: checkboxes, weights, rating, history, swapping exercises
  9. `library.js`: exercise library
  10. `history.js`: weekly history, backup, restore, clearing history
  11. `feedback.js`: feedback dialog
  12. `install.js`: add to home screen
  13. `main.js`: startup. Runs last.
- `illustration-cache.js`: service worker that caches illustrations.
- `bilder/`: other pictures, e.g. `profil-<profile>.webp` (profile photos for the hero card and profile cards), `valkommen.webp` (the group picture of five people in the profile colours, made by Elin with ChatGPT). Link previews use the 1200 × 630 book logo in `bilder/delningsbild.png`, declared in the Open Graph tags in `index.html`.

## Rules for the JS files

- **Cache busting:** every `<script>` and the stylesheet in `index.html` have `?v=<version>` (e.g. `?v=20261213-1`). Change that version (all of them, same value) in every commit that changes a JS or CSS file. Otherwise phones can mix old and new files from the cache, and the app can go blank (this happened once). An inline script in `index.html` shows a "Ladda om" button if a script fails before anything is drawn.

- These are classic scripts (not modules) sharing one global scope. Inline `onclick="..."` handlers call global functions, so keep functions global.
- Code that runs immediately when a file loads may only call functions from the same file or an earlier one. A function in a later file does not exist yet. Put new startup calls in `main.js`.
- Paths inside `url(...)` set from JS resolve against `css/app.css`. Build an absolute URL with `new URL(path, document.baseURI)`.
- Put new code in the file for its topic. Create a new file in `js/` if no topic fits, and add a script tag in the right place in `index.html`.
- Formatting: Prettier style with single quotes and a max line width of 100.

## Adding an exercise illustration

To find the current image for an exercise, look up its key in `illustration-assets.js`. For example, `"illustrationer/sculpt/E004.png"` maps to a file in `illustrationer/bilder/`, served at `https://elin-blip.github.io/min-traningsbok/illustrationer/bilder/<file>`. The app tries the profile folder first (sculpt, performance, strength-build, active-life), then `gemensamt/`, then the plain `illustrationer/<id>.png` (Balance).

1. Save the image as `.webp` in `illustrationer/bilder/` with a new unique file name. The layout is start position on the left, an arrow, and end position on the right, on a white background.
2. In `illustration-assets.js`, add an entry with the image's width and height in pixels:
   `"illustrationer/active-life/E113.png": ["<file>.webp", <width>, <height>],`
   - Active Life exercises use the folder `active-life/`.
   - Then normalize it: `python3 tools/normalize_all.py illustrationer/<folder>/<id>.png` (needs Pillow, numpy, opencv-python, cairocffi). It whitens the background, removes the old arrows and draws the standard arrow (64 px, profile colour), caps the gaps between figures, scales so a standing person is 92 % of the box height and centres everything in a 920×460 box. Same scale for all figures in one image. The `POSE` table in `tools/normalize_images.py` gives the tallest figure's height relative to a standing person (e.g. 0.55 kneeling, 1.25 arms overhead, 'L' lying); add new exercises there. `SIZE_BY_EXERCISE` corrects machine pictures, where the machine and not the person is the tallest thing: the factors make the person's head about as big as in E088 (E030, E032, E034, E040 bigger, E035, E097 smaller, E033 slightly bigger; E094 Enarms hantelrodd 1.25 with tight gaps, since the two benches made the people small; E023 Fågelhund 1.35 with tight gaps in Balance, Build Up, Sculpt and Performance, since the stretched arm and leg made the figure low; Elin 2026-12-15). `TIGHT` gives tighter arrows; `WHITEN_HARD` cleans grey backgrounds. Active Life uses `normalize_compact` instead (Elin 2026-12-14): the free space at arrow height is always 124 px with the arrow exactly in the middle, figures never closer than 30 px, and the picture is cropped to its content (height 460, width varies); shown up to 150 px high in passes (`max-height` in app.css). E062 Gång på linje: the floor line was removed before processing and drawn back under the feet. Elin approves new images before they go live. Balance and Sculpt E134 are normalized too (2026-12-15; the arrow finder now accepts arrows with a tall head, width > 1.2 × height); Balance E001 (front view, three frames), E002, E003, E019 (now full body) and E004, E006–E010, E013–E016 were redrawn in the painted style on 2026-12-15 (floor lines removed before normalizing E006/E013), and the same ten exercises were redrawn for Build Up, Sculpt and Performance the same day, so they look alike in every profile (this also replaced Sculpt E014–E016, which could not be normalized before).
   - Profile-specific art uses `sculpt/`, `performance/` or `strength-build/`.
   - Shared art has no folder.
3. Optional: in `js/passbank.js`, add the image to `supportImageCrops` as `[left, right]` fractions of the width around the last (end position) figure. It was only used for the warm-up and cool-down cards, which are no longer shown on the passbank.
4. Once an exercise has an illustration, its muscle map appears automatically next to it.

Balance E017 Bröstöppnare, E028 Knäböj mot stol, E039 Pallofpress and E042 Bröstrygg på foamroller were redrawn in the detailed painted style on 2026-12-15 (the old ones had too few details), normalized. Build Up and Performance E042 were redrawn the same day with the foam roller on the floor (it floated before). Build Up E046 Sidosteg med armlyft, E125 Stående baksida lår-stretch and E126 Stående framsida lår-stretch were replaced the same day with new, more detailed pictures.

E034 Bröstpress in Balance, Build Up, Sculpt and Performance uses the same rear-stack chest press machine with paired fixed-pivot lever arms and the profile-specific figure and arrow.

Images corrected with Elin (2026-12-14): E098 Dumbbell Chest Fly (both arms out to the sides), E087 Cable Kickback (strap on the kicking leg in both positions), E058 Bröstryggsrotation AL (clear rotation), E080 Hip Thrust (barbell with plates over the hip), E108 Machine Shoulder Press (now holds the machine handles), E062 Gång på linje AL (heel-to-toe on a line), E018 YTW in all four profiles (thumbs up in Y). E088 Step-up redrawn in all five profiles (gemensamt/Balance, Build Up, Sculpt, Performance, Active Life) so the figure is the same size in both frames. Sculpt E004 Psoas stretch (end position now shows the hip pushed forward). E096 Pull-up redrawn for Sculpt and Build Up (same body size and angle in both frames).

Active Life E112–E117 got illustrations on 2026-12-14, and Sculpt E012, Balance E012, E089 Hip Abduction and E046 Step jacks were replaced. The shared images in `illustrationer/gemensamt/` (mainly the gym exercises E080–E111, plus E043–E046) and E118–E126 show the pink Balance figure in every profile. In the passes of Build Up none (apart from E118–E126), Sculpt none and Performance none (apart from E118–E126) fall back to the pink figure; Active Life has its own images for everything. Profile versions of E118–E126 and of the remaining library-only exercises are being added (2026-12-14). Build Up, Sculpt and Performance have E118–E120 and E122–E126; E121 Höftcirklar is drawn in three frames (centred, hips shifted one way, hips shifted the other way with a ring at waist height), because two frames could not show the circle. All four profiles (Balance, Build Up, Sculpt, Performance) have it. Balance (root `illustrationer/<id>.png`) got E127–E136 on 2026-12-14. Balance, Build Up, Sculpt and Performance now have their own image for every exercise except the Active Life exercises E047, E048, E051–E053, E067–E070, which only have Active Life images. Active Life has its own images for its own passes; gym/library exercises fall back to other profiles there.

## Data

- Training data is stored in `localStorage` under `min-traningsbok-v1`. Other profiles use `min-traningsbok-<profile>-v1`, and the chosen profile is in `min-traningsbok-profile`.
- In each profile's `db`:
  - `versions[].logs`: registered passes.
  - `exerciseActivity`: single exercises ticked off outside a registered pass ("övningstillfällen").
  - `manualActivity`: own training added by hand, as `{ at, minutes, note }`. The note is the pass name.
  - `versions[].logs[].extras`: warm-up and cool-down exercises ticked the same day as a registered pass, saved as part of that pass when "Avsluta passet" is pressed: `{ id, at, kind: 'warmup' | 'cooldown', pass }` (`pass` is the warm-up/cool-down pass id). They count in the pass's estimated time, and the history shows the pass "med uppvärmning" instead of listing them as single exercises. `foldedRoutineTicks1` marks the one-time move of older ticks into the pass registered later that day. Kept by backup and restore (`cleanBackupLog`).
- `versions[].logs[].withFriend`: `true` when "Tränade du med en vän?" was answered Ja on ending the pass (left out otherwise); shown as a small two-person icon after the pass title in the history, can be changed afterwards with the checkbox "Tränade med en vän" in Redigera, and kept by backup (`cleanBackupLog`).
- `min-traningsbok-device`: anonymous random code for this device, sent with thumbs so the sheet can tell devices apart.
- `min-traningsbok-install-dismissed` remembers that the home-screen banner was hidden.
- Thumbs and "?" are thin grey line icons without frames (inline SVG in `feedback.js`), like the icons in the Claude app; a chosen thumb is filled with the profile colour.
- Next to the thumbs is a "?" button: "Något konstigt med övningen?". It opens the feedback dialog for that exercise (title and placeholder adapted) and is sent like other feedback.
- A thumb down means the exercise is bad or dull (Elin's definition), not that it is too hard. It lowers suggestions of passes with that exercise but never the Active Life level.
- Thumbs per exercise: `db.exerciseThumbs` (`{ exerciseId: { thumb: 'up' | 'down', at } }`, the latest opinion) and `db.thumbsQueue` (thumbs not yet sent, max 200). The queue is sent at most once a week per device (`min-traningsbok-thumbs-sent` holds the time of the last send), when a pass is registered or the app is opened: one e-mail through the feedback's FormSubmit address (AJAX), grouped under "Tumme upp" and "Tumme ner". Elin's own device is marked by tapping "Min data" five times quickly and confirming (`min-traningsbok-owner` = `elin`); its e-mails get the subject "Min Träningsbok: Elins egna tummar", others "Min Träningsbok: veckans tummar". It is one e-mail per device and week, not one summary for all users: that would need a server or a Google Sheet with a weekly script. Since 2026-12-15 `thumbsForm` in `js/feedback.js` points to Elin's Google Form "Min Träningsbok tummar" (fields Profil, Pass, Övning, Tumme; no e-mail collection), so each thumb goes there as a row in her linked Google Sheet instead of the weekly e-mail. Thumbs are sent about 4 seconds after the last tap, and whatever is still queued is sent when the app goes to the background (`keepalive` fetch), as well as on app start and when a pass is registered (Elin 2026-12-16: before, rows only arrived at app start or pass registration). A fifth field, Enhet, carries an anonymous random 6-character code per device (`min-traningsbok-device` in localStorage, `deviceCode()`), or "Elin" on her own device; a formula in the sheet numbers the devices 1, 2, 3 … by first appearance. Cloudflare Web Analytics (the beacon in `index.html`) only counts page views and cannot take custom data. Backup/restore merges `exerciseThumbs` (newest per exercise; the queue is not restored). Sharing is on by default (Elin's choice) and can be turned off in Min data with the checkbox "Anonym datainsamling av mina tummar" (`min-traningsbok-share-thumbs` = `off`).
- Preserve the existing data shape and backward compatibility. One-time migrations go in `state.js` or `passes.js` with a flag in `db`, and are called from `main.js`.
- Never silently clear or replace saved training data.
- Safety copies: the first time a new app version (the `?v=` in `index.html`) starts, `state.js` copies every profile's raw data to `min-traningsbok-snapshots` (the 3 latest) before any migration runs; `min-traningsbok-app-version` holds the version. Min data shows "Återställ från <datum>" buttons that merge a copy back with `mergeBackupProfile` (nothing current is removed). Keep this working; it is what saves users when an update goes wrong.
- Note: the home-screen app and Safari keep separate data on iPhone.
- In the library, "Gjort tidigare" (was "Testad tidigare", renamed by Elin 2026-12-15; the filter group is "Gjort": Har gjort / Ej gjort) means done on an earlier day (a pass, a single tick or a warm-up/cool-down in a pass), or marked by hand. Exercises done only today show just "Gjort idag".
- Backup and restore must keep working. Importing merges with what is already saved and never overwrites; new fields must be merged in `mergeBackupProfile`.

## Target groups (Elin's text, keep it as written)

Use this when writing passes, texts and suggestions. Profile names stay gender and age neutral.

### Målgrupper för Min Träningsbok

Internal guidance only: never show these target-group texts in the app (Elin's decision 2026-12-14). The app shows only the short `guide` lines in the profile dropdown.

Min Träningsbok har fem träningsprofiler. Åldrarna nedan är ungefärliga riktmärken som hjälper oss att förstå vem innehållet främst är tänkt för. Alla får välja och växla mellan profilerna utifrån sina mål, sin träningsvana och vad som passar i vardagen.

**Balance · runt 40 år**
För den som vill ha varierad träning som går att få in i vardagen. Profilen blandar gympass, hantelfria hemmapass och pilatesinspirerad träning. Fokus ligger på funktionell styrka, kroppskontroll, rörlighet och balans, med särskild uppmärksamhet på rygg, axlar och bål.

**Build Up · runt 40 år**
För den som vill börja styrketräna, komma tillbaka efter ett uppehåll eller få ut mycket av ett till två pass i veckan. Helkroppspass ger en tydlig struktur och gör det lätt att öka belastningen stegvis. Det finns kortare pass för återstart och kondition som fungerar utan löpning.

**Sculpt · runt 30 år**
För den gymvana som gärna tränar tre till fyra gånger i veckan och vill bygga muskler med extra fokus på säte, ben, rygg och axlar. Passen kombinerar fria vikter, kabel och maskiner för att utveckla hela kroppen och ge utrymme för variation.

**Performance · runt 30 år**
För den gymvana som gärna tränar tre till fyra gånger i veckan och vill utveckla styrka, muskelmassa och atletisk kapacitet. Baslyft, fria vikter, tydlig progression och inslag av explosivitet och kondition präglar passen.

**Active Life · 65+**
För pigga, aktiva äldre som vill utveckla styrka, kondition, balans och rörlighet. Profilen går från lugnare **Mjuk gympa**, via dynamisk **Aktiv hemmagympa**, till mer utmanande **Stark hela livet**. Träningsvana och fysisk förmåga styr vilken nivå som passar. Passen ska ge möjlighet att bli starkare och använda tyngre belastning över tid.

**Gemensam princip**
Träningsglädje framför prestation. Skillnaderna mellan profilerna bygger på träningsmål, erfarenhet och vardag. Profilnamnen ska fortsätta vara köns- och åldersneutrala.

## Product decisions (agreed with Elin, the owner)

Follow these unless Elin asks for something else. Update this list when a decision changes.

**Names and wording**

- The app is called **Min Träningsbok**, with a capital T.
- All UI text is Swedish, short and friendly.
- UI text is written in first person from the user's point of view: "Min passbank", "Mitt nästa pass", "Min data". Hiding an exercise is "Dölj övning" (Elin 2026-12-14, was "Dölj för mig"). Instructions avoid "du" where possible (e.g. "Bocka i rutan … när den är klar"). Exceptions are Elin's own texts: the notice and Om Min Träningsbok are written by Elin to the reader.
- Pass names are Swedish everywhere (`swedishPassNames` in training-program.js, applied in state.js; the English original is kept as `englishName` and shown small and grey under the heading in the pass view). Exercises show the Swedish name as title and the English name as subtitle: `swedishNames` for English-named exercises, `englishNames` for exercises named in Swedish (Elin 2026-12-15).
- In overview lists, times are shown without "Ca", e.g. "50 min". Inside a pass the time line also shows just "60 min".
- The button is "+ Lägg till egen träning". The field in its dialog is "Namn på passet".
- The footer section with backup buttons is called "Min data". The start page heading is "Min passbank".

**Passbank (start page), top to bottom**

1. Header with the profile selector. It is the app's own dropdown (not a native `<select>`) so each profile can show five dots in its own colour, right-aligned, with a short guidance line under the name (`guide` in `trainingProfiles`). The dots show **Passens kravnivå** (`level`, 0–5 in half steps; part-filled dots for halves), a shared measure of what a typical main pass in the profile demands: 40 % strength load (weight, sets, reps), 30 % tempo and conditioning, 30 % technique and control. 0 vila, 1 mycket lätt, 2 lugnt, 3 måttligt, 4 krävande, 5 mycket krävande. Values: Active Life 2 (range about 1–3.5 across its passes), Balance 2.5, Build Up 2.5, Sculpt 3.5, Performance 4.5. Age is not weighted. Suggested by ChatGPT and approved by Elin; earlier attempts (an average of content categories, and "intensitet") were rejected.
1b. The profile dropdown shows the profiles as picture cards (roadmap step 2, built 2026-12-19 after Elin approved the sketch): each card has the profile's photo on the left, the name and demand dots on one row, the `guide` line under, and a light background in the profile's colour; the chosen profile has a border in its colour (`profileCard`/`profileOrder` in passbank.js). The caption "Passens kravnivå" sits above. The group photo at the bottom of the menu was removed, since the cards show the same people. Active Life is listed last, after the profiles ordered by difficulty. The photos are `bilder/profil-<profile>.webp` (female, male, sculpt, performance, active-life), for now cut from the group picture; Elin will make photo-like pictures per profile in ChatGPT (portrait, about 3:4, the person training something typical for the profile, calm background in the profile's light colour). Replace the files and bump `heroPhotoVersion` in suggestions.js.
1c. New users (no registered pass in any profile) see, above "Mitt nästa pass", the line "Fem profiler i en träningsbok. Välj den som passar dig.", a row of five round profile photos with the names under them (ring in the profile colour, thicker on the chosen one; tap switches profile), and the chosen profile's `guide` line (roadmap step 4, Elin 2026-12-19: calmer first screen; the wide group photo and the big cards were there before). It disappears after the first registered pass. Since 2026-12-19 the profile photos in the profile picker (`bilder/profil-<profile>.webp`: profile cards and round photos) are cut from Elin's second group picture (five people against a sage-green wall), zoomed in on face and shoulders (280 × 340 crops centred on each face, Elin 2026-12-19), while the "Mitt nästa pass" hero uses `bilder/hero-<profile>.webp`, cut from the first group picture `valkommen.webp` (Elin's choice, for variation). At the end of "Om Min Träningsbok", below "Kontakta mig", there is only Elin's portrait `bilder/om-elin.webp` (190 px wide) with the italic caption; the square group photo `bilder/om-gruppfoto.webp` was removed there (Elin 2026-12-19, to avoid repetition). `valkommen.webp` and `om-gruppfoto.webp` are no longer shown but are kept in `bilder/`.
2. Temporary notice "Appen byggs fortfarande. Saknar du ett pass eller något annat? Tipsa gärna! /Elin" (can be dismissed with ×). Turned off for everyone 2026-12-19 by Elin (`showBuildNotice = false` in `js/passbank.js`; set it to true to bring it back).
3. (No home-screen banner on the passbank since 2026-12-19, roadmap step 4: it is shown in the summary after a registered pass instead, titled "Spara appen på hemskärmen" ("Bäst i mobilen" with QR on a computer), until the app is installed or the banner is closed. "Lägg till på hemskärmen" at the bottom of the passbank stays.)
4. "Mitt nästa pass" as the page's hero (roadmap step 1, built 2026-12-19): a rounded card in a gradient of the profile's light colour with a soft shadow, the profile photo on the right (fading into the card), the small label "MITT NÄSTA PASS", the pass name (24 px), place and time, one line on why it is suggested in a white rounded box with a thin lightbulb icon, and a filled "Starta passet ›" button in `--profile-accent` (`nextPassHero` in suggestions.js; the button keeps the class `suggestion-featured` and `data-name` for the floating shortcut, which is hidden while the hero is on screen). The why line is `nextPassReason`, set by `suggestedPasses()` from the same signals as the ranking, in this order: new user ("Ett kort pass att börja med, 14 min."; Active Life "Ett lugnt pass att börja med."), three weeks off and a full-body pass, major muscle groups resting 5+ days that the pass trains ("Sätet och lårens framsida har inte styrketränats på 6 dagar." / "… på länge."; `groupNames`; a group never trained counts from the first activity, so new users are not told something is forgotten), turning between upper and lower body, Balance turning between home and gym, 2+ liked exercises, a pass not tried yet, full body when training 1–2 times a week, otherwise "Tränar det som har fått minst fokus på sistone." Written in first person ("jag"), not "du".
5. "+ Lägg till egen träning", directly under the suggested pass: a small rounded button on the left, only as wide as its text, so it does not compete with the suggested pass.
6. Rows below the section: Alternativa pass, then Filter (Plats, Tid; Active Life also has Träningsform; it filters the next pass and Alternativa pass). When any filter is chosen, the row text changes to "1 filter valt" / "2 filter valda" (in all profiles), and the row gets a light blue frame (`#7cb9f8`) with a blue × on the right that clears all filters at once (Elin's choice).
7. "Alla träningspass" and "Kontorspaus" fold in and out from their headings (black triangle before the text, open by default; the choice is kept in localStorage `min-traningsbok-folded-sections`, `foldButton`/`toggleFoldedSection` in passbank.js; Elin 2026-12-15). "Alla träningspass" (renamed from "Träningspass" so it is not confused with Alternativa pass, Elin 2026-12-15) and Kontorspaus. Träningspass are sorted by how many times each pass has been done (most first), then by length (longest first). When the filter leaves no training passes, Träningspass shows "Inga träningspass matchar mina filter." under its heading line.
8. The Övningsbibliotek card (no heading since 2026-12-15, "Enskilda övningar" was removed because the card speaks for itself) styled like a pass card, with the book from the logo (`icons/book.svg`) instead of a muscle map, as a rounded baby-blue box the width of the text column (wider versions were tried), a little lower than a pass card (book 96 × 72), with about the same air above and below (`#e8f3fd`, border `#c7e0f6`, Elin 2026-12-15; warm white was tried first), with no line under it (the footer's top line is removed). The book's pages are white (`#fff`) like in the logo. It was moved out of the top area so that it only holds the next pass.
9. Footer: first "Mina muskler" (roadmap step 6, Elin 2026-12-19; `muscleNeedMap` in history.js), an open fold-out between the Övningsbibliotek card and Träningsstatistik, hidden for users with no history. It is a need map: every muscle region of the profile's muscle figure goes from green (just trained) through yellow to red (time to train again; full red after 10 days of rest), weighted by the profile's focus (`weights`): value = (1 − min(1, work / 3)) × (0.5 + 0.5 × weight share), where work is how worked the region still is: every exercise in the last ten days adds effort × √sets × kind (strength/power 1, conditioning 0.55, cardio 0.3, mobility/stretch/balance 0.1) × (primary 1, secondary 0.4), fading linearly over ten days. A mobility pass therefore leaves the map orange (Elin 2026-12-19: after "Rörlighet & återhämtning" the whole map was green, as if no training was needed). So a thoroughly worked muscle is deep green, a lightly or long-ago worked one yellow-green to orange, and after a long break everything is at least orange and the profile's main groups red (Elin 2026-12-19: green to yellow-green by how worked a muscle is; before, colour followed only days since the last time) and regions whose groups weigh under 30 % of the profile's heaviest group get no colour (ankles, hip flexors and so on). It counts main work from passes and the library in every profile over the last 28 days (warm-ups do not count). Text above: "Musklerna behöver både träning och vila. Rött visar vilka som är mest redo för träning." (Elin's choice 8c, 2026-12-19; texts assuming recent training, like "nyss tränat", were dropped since the user may not have trained for weeks); a green–yellow–red scale in rest days, "0 dagar" … "10+ dagar" (the "5" under the middle was removed by Elin), with "Fokus i <profil>: <the profile's three heaviest `weights` groups> blir röda först." under it (e.g. "Fokus i Balance: ryggen, sätet och bålen blir röda först.", Elin 2026-12-19); then "Rekommenderat nästa pass: <pass>" (a link that opens it, the same pass as the hero) with ", tränar ryggen och sätet" for up to two of the pass's major groups that are yellow-red. Colours are fixed (`needColours`: #70c18c, #f2c94c, #e25c48), not the profile's. Sketches compared with Elin: an effect map (strongest where trained most recently, fading over two weeks) and an unweighted need map; she chose the weighted need map in green to red, with no yellow box around the line. Then Träningsstatistik (open by default; Vecka/Månad/År, cannot go back before the first registration; thin solid average line over elapsed days/weeks/months; the text under the chart is "Snitt 12 min per dag · 3 dagar med träning" (average over the days that have passed in the period since the first registration; `statsSummary`, Elin 2026-12-15)), Träningshistorik (open by default; no count in the heading; 5 latest plus "Visa fler"; tags Pass/Övning/Egen in shades of the colour of the profile the record belongs to (the profile name is no longer written out), Pass darkest, Egen in between, Övning lightest; every pass title is a link that opens the version that was done, switching profile if it belongs to another one; "← Min passbank" (and the floating button) then leads back to the history, switching back to the original profile (`openHistoryPass`, `leavePass`, `resumeNavigation` in `history.js`, using sessionStorage `min-traningsbok-nav` across the reload); "Redigera" on the right, level with the title so it is the same distance from the top on every row), Om Min Träningsbok, Min data, then "Lägg till på hemskärmen" and "Dela appen med en vän" at the very bottom.

**Layout**

- All section headings on the Passbank have the same air above them: about 53 px from the last text above to the heading text, and 6 px from the heading down to its line. When the last card above has a two-line subtitle, the gap is measured from the card, not the text, so it can look slightly smaller.
- Every section heading on the Passbank has a thin line directly under it (Elin prefers this to no lines or lines above). Two lines under the headings were tried on 2026-12-15 and reverted (Elin did not like it); keep one line. This also holds when a list is empty and for Active Life's Träningspass above its categories. "Mitt nästa pass" is the exception, since its card has its own border.
- Text inside expandable boxes is indented to line up with the summary text.
- Everything that expands in place (Filter, Alternativa pass, and the footer sections) uses the same black triangle before the text: pointing right when closed, down when open. A thin chevron pointing right, on the right side, means going to another page (Övningsbibliotek, pass cards).
- The count bubble on "Alternativa pass" sits on the right, just left of the chevron.
- The rows under each exercise (sets, Tänk på, Ange vikt, Alternativ) share one size, colour and spacing.
- Sets/reps are shown directly under the pictures.
- The library's top "← Min passbank" button scrolls away with the page (not sticky); only the floating button follows.
- A floating button appears when scrolling: "Gå till mitt nästa pass ›" on the passbank and "← Min passbank" elsewhere. It is centred, white with a coloured border, and hidden in the footer area.
- Opening a pass or the library always starts at the top.

**Colours**

- Use the light profile tones (`--profile-control`, `--profile-soft`) for fills, bars, borders and stars.
- Text stays dark for contrast.
- Active Life uses a stronger gold (`#6b4a0e` / `#b07a1c` / `#f6dfb0` / `#d9a441`).
- The logo is warm gold: a white book and darker gold check, tab and dumbbell on `#f8e7c4`. The same colour is used as `background_color`. The "Ha den som app" banner is Build Up's green (`#91ddbb`, its `--profile-control`) in every profile since Elin 2026-12-15 (it was the logo's gold).
- Decided 2026-12-15: the current logo stays. New icon proposals (gold book plus dumbbell, dumbbell with check, simplified beige) were declined.

**Warm-ups and cool-downs (standard profiles)**

- Warm-ups: U001 Puls & rörlighet, U010 Rörlighet & aktivering (both Hemma / Gym, no equipment), plus gym ones per profile (U002–U004). Cool-downs: U005 Nedvarvning (Gym) and U011 Stretch på mattan (Hemma / Gym, mat and wall). Added for variety and so that swaps (no exercise twice in a pass) have enough calm exercises.

**Active Life**

- Text is larger than in the other profiles: 16 px for nearly all text (chips, small labels 15 px, pass names 18 px), and the text under the pictures (dose, Alternativ, Redskap, Gjort idag/Testad tidigare) is dark, not grey (Elin 2026-12-14). One `!important` block at the end of app.css sets this.
- It has its own warm-up and cool-down passes (U006–U009), focused on circulation and gentle movement. They are offered inside Active Life passes.
- No seated alternatives are shown. Elin found them too much text.

**More full-body passes in Sculpt and Performance (Elin 2026-12-15)**

- Low-frequency users get full-body passes, and Sculpt (3) and Performance (4) had too few, so suggestions looped. Four passes were added in `additionalPasses` / `revisedPrograms`: P080 Helkropp – säte & rygg and P081 Helkropp – kabel & maskin (`profileOnly: 'sculpt'`), P082 Helkropp – tunga lyft and P083 Helkropp – kraft & fart (`profileOnly: 'performance'`).
- Eight new exercises in `newExercises`: E137 Sumoknäböj med kettlebell, E138 Bröststödd hantelrodd, E139 Arnoldpress (P080), E140 Magrulle, E141 Marklyft med trapbar (P082), E142 Landminepress, E143 Medicinbollsslam (power), E144 Inverterad rodd (P083).
- New exercises wait for pictures: `exercisesAwaitingImages` hides them from the library, and passes with `waitsForImages: true` are left out of the passbank (state.js). P081 uses only existing exercises and is live. When a profile's images are approved and installed, remove the ids from the set and the flag from the pass. First round done 2026-12-15: Sculpt E137–E139 and Performance E140–E144 are installed and normalized (POSE entries added; E142 1.25 and E143 1.4 because the bar and ball made the person small), the set is empty and all four passes are live. The other profiles borrow these pictures until they get their own. Elin asked for new versions of Sculpt E137 and E139 with the face in profile (the figure faced forward with a blank face). E139 Arnoldpress was replaced the same day; E137 waits for a version where the whole body, not only the head, is turned three-quarters. Second round: the same exercises for the other standard profiles, since every standard profile has its own picture of every library exercise.

**Next-pass suggestion (`suggestedPasses` in `suggestions.js`)**

- It adapts as the person trains: muscle-group and training-form gaps for the profile, recovery, variety, thumbs, how often a pass has been done and restart after three weeks off.
- Training frequency starts from the target group's typical passes a week (`weeklyPasses` in `trainingProfiles`: Build Up 1.5, Balance 2.5, Active Life 2.5, Sculpt 3.5, Performance 3.5) and shifts to the person's actual frequency over their first three weeks of history. Nobody is asked how often they train.
- No major muscle group is forgotten (ACSM 2026: every major group at least twice a week; Elin 2026-12-15): a group with weight 10+ in the profile that has not had a strength exercise (pass or library, warm-ups excluded) for 5+ days gives each exercise that trains it a bonus: 0 at 5 days, 6 at 7 days, rising to 12 at 14 days or more (`neglectBonus`). Not used before the person has any history.
- Recovery: muscles trained recently lower passes that train them again. The effect fades over two days, or three days for strength exercises in Sculpt and Performance, where the loads are heavier (Elin 2026-12-15).
- Fewer than three passes a week favours full-body passes; three or more favours split passes, taking turns between upper and lower body.
- Build Up favours full-body passes. Balance takes turns between home and gym.
- New users get a short, easy first pass.
- Nobody starts over when switching profile: frequency, recovery and "new user" are based on history from all profiles.
- Active Life: someone who has registered at least one pass in another profile gets suggestions from all three levels straight away, with no level preferred. A person who only trains Active Life starts in Mjuk gympa, opens Aktiv hemmagympa after 3 registered passes and Stark hela livet after 8. Thumbs do not slow this down.

**Ratings**

- The 1–5 star rating of passes was removed (Elin's choice): no stars in the pass, on pass cards, in the history or in the edit dialogs (the rating fields are hidden but keep old values). Thumbs up/down per exercise replace it. Old `rating` values stay in saved logs.
- Suggestions use thumbs instead: each liked exercise in a pass adds 2, each disliked one subtracts 4 (capped between −15 and +10). A pass also gets +1 per time it has been done (max +4), since passes done often are probably liked; passes not tried yet get +6. The latest three passes get −25, −15 and −8, counted in passes, not days, so someone who trains every other week does not loop through the same three or four passes (Elin 2026-12-15; before, only the last two passes were penalised and the habit bonus was +2 per time up to +8). The restart pass P026 is only preferred while it is not among the last three passes.

**Exercise descriptions checked with Elin**

- Prone Y–T–W Raise (E018): one round is 1 Y, 1 T and 1 W; dose "2 set × 5 varv · vila 60 sek" (no parenthesis; the "Tänk på" text says what a round is). No progression is shown in the app (Elin's choice). Hold 1–2 sek per lift. Main muscles: upper back and rear shoulders; secondary: back extensors. `movementSeconds` counts about 15 s per round for a dose that is just "N varv". Technique texts for E018 and E046 are kept short (Elin's wish).
- E042 Bröstrygg på foamroller (was "Bröstryggssträck på foamroller", Elin 2026-12-15): rolling with the hips lifted, between the shoulder blades and the lower ribs (never the lower back), then the hips down and gentle back bends over the roller with the hands behind the head, ribs kept down so the upper back bends and not the lower back (Elin 2026-12-18). The pictures show the bend.
- E007 Höftöppnare (Elin 2026-12-18): seated, one leg in front and one behind, both knees bent; bring the back leg forward into a cross-legged position (skräddarställning), then move the other leg back so the legs have switched. The old text (lifting the foot just above the floor) did not match the picture.
- E004 is now Höftböjarstretch på knä / Half-kneeling Hip Flexor Stretch (Elin 2026-12-18; was the rear-foot-elevated psoas stretch against a wall, too hard). No wall needed. The pictures still show the old wall version: new pictures for Balance, Build Up, Sculpt and Performance are to be made in ChatGPT later, remind Elin.
- Step jacks (E046): side steps with arm raise, no jumping; dose in warm-ups "2 set × 30–45 sek · vila 20–30 sek". Main muscles: glutes (side), inner thigh, shoulders; secondary: front thigh, calves, core, upper back.

**Exercise order in passes**

1. Group exercises with the same equipment next to each other, so nobody returns to a piece of equipment.
2. Order the groups by their heaviest exercise.
3. Inside a group, put the heaviest exercise first: explosive, then barbell, free-weight/bodyweight compound, machine compound, isolation, carries/conditioning, core.
4. Stretches always go last. Supersets stay together.
5. When defaults change, saved versions still in an old default order are migrated. Versions the user changed are left alone.

**Places**

- A pass is marked "Utomhus" automatically when every exercise works outdoors: no mat, band or weights, and no floor exercises. Wall, chair or bench, and steps are fine.
- The place filter offers only places the profile actually has passes for. A pass's suggested warm-up and cool-down follow the pass's own place.

**Time estimates**

- `movementSeconds` in `training-program.js`:
  - rep ranges count as the middle;
  - about 3.6 s per rep for strength, 4 s for mobility and 2.5 s for power;
  - slow tempo takes 40 % longer;
  - per side counts both sides plus a switch;
  - about 5 s of setup per set.
- Statistics count the estimated time of ticked exercises in registered passes, plus single exercises and own training. Exercises in no pass use the median time for their type.

**Other**

- Swapping an exercise in a pass (`pickExercise`) assumes the equipment is missing: the list has a box "Tränar samma muskler" (shares a primary muscle; ranked: same exercise category (e.g. strength) first, then exercises not needing the original's equipment, then shared primary, then shared secondary) and the folded "Fler övningar" (alphabetical). Each choice shows the picture with its muscle map and the equipment under it.
- "Dölj övning" in a pass opens the same list (`pickExercise(i,false,true)`): pick a replacement (`hideAndReplace` hides the old exercise in the profile and puts the new one in its place in this pass) or "Dölj utan att ersätta" (`removeEverywhere`).
- In the library the equipment is not shown under the name; it is a fold-out "Redskap" under "Tänk på…", left out for exercises without equipment.
- Exercises in the training history are links: `openLibraryFromHome(id)` opens the library with that exercise centred on the screen (or searches for it if it is not in the profile's library), and the floating "← Tillbaka" returns to the same place in the history.
- Opening the library from the passbank remembers the scroll position and open panels (`openLibraryFromHome`); the floating "← Tillbaka" button at the bottom of the library (`leaveLibrary`) returns to exactly that place. "← Min passbank" at the top of the library goes to the top of the passbank.
- The library shows the same thumbs and question mark as the passes, right under each picture (not for hidden exercises). Thumbs given there are queued with pass id `library` and shown as "Biblioteket"; the question mark opens feedback with the context "Biblioteket".
- An exercise with no picture for the current profile, no shared picture and no Balance picture borrows another profile's picture (`exerciseIllustration()`), so the library never shows text only for exercises made for one profile (e.g. E127–E136). Only an exercise with no picture anywhere shows text only, without a muscle map.
- The "Uppvärmning & nedvarvning" section was removed from the passbank because warm-up and cool-down are inside every pass (Elin's choice). `supportPassSection()` and `supportImageCrops` in `passbank.js` are kept unused in case it comes back.
- The collapsible "Passupplägg" was removed from the pass view (too much text next to each exercise). Only sentences about rounds and superset pairs are shown, as one short line under "Övningar". Rounds are written short and plain: "3 varv av alla övningar i följd. Vila 45 sek mellan varven." The round count is then left out of each exercise's dose ("35 sek" instead of "3 varv · 35 sek"), display only (`doseWithoutRounds`); the stored doses are unchanged. The `setup` data is kept.
- Every ordinary pass starts with an optional warm-up section with the short heading "Uppvärmning" and "+ 6 min" on the right (Elin found "Föreslagen uppvärmning · <name>" too long). It uses a warm-up for the same place (the profile's own first) and is collapsed by default. Inside the box, chips list all the profile's warm-ups (the recommended one first, then same place) so another can be picked; the choice is saved per pass in `db.warmupChoice` (`{passId: warmupId}`). Under the heading a very short reason shows ("Varma muskler och leder orkar mer och skadas mindre." / "Lugnar pulsen och hjälper kroppen att återhämta sig."). The warm-up's name and the equipment it needs (nothing extra when none is needed) show inside the box, as the chips or one grey line when there is only one choice. The chips show equipment instead of time, since the time is in the heading. The box is warm white (`#fcf7ec`, border `#ebdfc5`, "nyans 2", chosen again 2026-12-15 instead of the paler #fdfaf3) in every profile, with the pictures blended in (`mix-blend-mode: multiply`) so their white backgrounds disappear (Elin 2026-12-15, after trying profile tints, contrast colours and brighter pastels). A "Klar med uppvärmningen" button was also tried and removed. There is no rating or comment for the warm-up. Pass page layout, top to bottom: the pass name as the page heading; one short grey line (category, time, place); the pass's short description (`plan`) in grey; the warm-up box; the heading "Övningar (n)" with any rounds/superset line under it; the exercises; the cool-down box; "Avsluta passet". The big star row, the long time line and the "Bocka i rutan…" how-to were removed from the pass page to keep it calm (`passHowTo()` and `passTotalLine()` are kept unused). Each warm-up exercise shows its images, dose and "Tänk på…" like ordinary exercises. In the same way, every ordinary pass ends with "Nedvarvning" after the last exercise, before "Avsluta passet": same white box, chips when the profile has more than one cool-down, choice saved in `db.cooldownChoice`. A cool-down for the same place is preferred, otherwise any of the profile's cool-downs. No exercise is asked for twice in one pass: a warm-up or cool-down exercise that is already in the pass (or, for the cool-down, in the warm-up) is swapped for a similar one (same category, no extra equipment) from the profile's other warm-ups and cool-downs (`routineIds`, display only; the stored warm-ups are unchanged). A cool-down only takes calm (mobility) exercises as replacements, also from the profile's own passes, and may use a wall or mat. If no replacement fits, the exercise is left out and the shown time is reduced accordingly. The code for both is shared (`routineSection(pass, kind)` in `workout.js`, `recommendedRoutine`/`routineOptions` in `suggestions.js`). The warm-up and cool-down times show in their boxes ("+ 6 min"). Ticked warm-up and cool-down exercises are first saved as single exercises (warm-up version id); when the pass is ended they move into the pass's log as `extras`.

**Performance exercise mix (Elin 2026-12-14)**

- Performance should feel like free weights, compound lifts and explosive work (its target group). Machines that free weights can replace were swapped out: Chest Press, Hip Abduction, Leg Press and Assisted Pull-up no longer appear in Performance passes, and the most repeated exercises (single-arm row, dumbbell shoulder press, triceps pushdown) appear less often.
- New exercises for Performance: E127 Box Jump, E128 Push Press, E129 Front Squat, E130 Dips, E131 Dumbbell Snatch (`newExercises` in `training-program.js`, with technical alternatives; E127, E128 and E131 are `power`). Where they are: Box Jump and Front Squat in Athletic Performance (P050), Push Press in Full Body Strength (P049) and Strength & Conditioning (P054), Dumbbell Snatch in P054, Dips in Push Strength (P044) and Upper Body Hypertrophy (P053). Kettlebell Swing opens Lower Body – Posterior Chain (P051).
- Saved passes still in the previous default order are updated once by `applyPerformanceUpdate()` in `passes.js` (flag `db.performanceUpdate2026`); passes the user has rearranged are left alone.
- Performance also has its own pictures of E132–E136 and of the library-only exercises E043, E044, E046, E087, E089, E097, E108, E110, E111 (2026-12-14), so its whole library shows the blue figure.
- E127–E131 have Performance illustrations (`illustrationer/performance/E127.png` and so on, blue male figure). Other profiles do not use these exercises. Performance versions of the shared gym images are being added in batches (2026-12-14: E080–E086, E088, E106, E090–E096, E098, E109, E099–E105, E107, E045). Every exercise in Performance's own passes now has a Performance image; only the shared warm-up and cool-down exercises E118–E126 still show the pink figure there.

**Build Up exercise mix (Elin 2026-12-14)**

- Target group in practice: men who have not trained for a while and want to come back, often about 2 passes a week, so every pass is full body. Machines are fine for the first weeks (Full Body – Restart, P026), then the passes lean on free weights.
- Changes: Leg Press was swapped for Dumbbell Step-up (P027) and Goblet Squat (P028, P031); Machine Shoulder Press for Dumbbell Shoulder Press (P028); Chest Press for Push-up (P029, P073) and Flat Dumbbell Press (P031). Leg Press stays in P026, P030 and P073, Chest Press only in P026.
- New exercise E132 Push-up (`newExercises`, alternative: on the knees or against a bench).
- Build Up images for the free-weight exercises are being added in batches, made from the Performance images with Build Up colours (2026-12-14: E084, E086, E088, E091, E092, E094, E099, E109, E132, then E044, E082, E083, E090, E095, E101, E102, E105, E106). Every exercise in Build Up's own passes now has a Build Up image, and library-only exercises are being added (2026-12-14: E043, E045, E046, E080, E081, E085, E087, E089, E093, E096–E098, E100, E103, E104, E107, E108, E110, E111, E127–E131, E133–E136; Build Up library complete); only the shared warm-up and cool-down exercises E118–E126 still show the pink figure there.
- New passes: P078 Full Body – Skivstång (back squat, bench press, barbell row, barbell RDL, farmer's carry, side plank) and P079 Full Body – Fria vikter (kettlebell swing, walking lunges, push-up, single-arm row, dumbbell shoulder press, suitcase carry), both in `additionalPasses` with `maleOnly`. P078 has `stepTwo: true`: `suggestedPasses()` holds it back (−30) while the person is restarting or has fewer than 4 logged passes.
- More variety for Build Up (Elin 2026-12-15): P084 Rörlighet & bål (recovery, Hemma, mat: cat-cow, lunge with rotation, bird dog, dead bug, side plank, then the stretches) and P085 Helkropp hemma – miniband (full body at home with bodyweight and a miniband instead of dumbbells, Elin's choice: reverse lunge, push-up, banded glute bridge, miniband pull-apart, lateral band walk, banded wall slide, side plank). Both in `additionalPasses` with `maleOnly`, using exercises that already have Build Up pictures.
- Saved passes still in the previous default order are updated once by `applyBuildUpUpdate()` in `passes.js` (flag `db.buildUpUpdate2026`).

**Sculpt exercise mix (Elin 2026-12-14)**

- Sculpt trains 3–4 times a week with extra focus on glutes, legs, back and shoulders, so the two glute passes must not look alike. Glutes & Hamstrings (P032) and Glute Focus (P037) now share only the barbell hip thrust.
- New exercises: E133 Cable Pull-through (P032, instead of Cable Kickback), E134 Back Extension and E135 Single-leg Romanian Deadlift (P037, instead of Leg Curl and Bulgarian Split Squat), E136 Reverse Dumbbell Fly (P041, instead of Face Pull). Kettlebell Swing opens Athletic Lower Body (P039, instead of Step-up), and Push-up replaces Chest Press in Back & Shoulders (P035).
- Saved passes still in the previous default order are updated once by `applySculptUpdate()` in `passes.js` (flag `db.sculptUpdate2026`).
- E133–E136 have Sculpt illustrations (`illustrationer/sculpt/`), as do E106 and E132 for Sculpt (2026-12-14). Sculpt versions of the remaining shared gym images are being added in batches (2026-12-14: E090–E092, E094, E095, E097, E099, E109, E044, E100–E105, E107, E080–E084, E086–E089). Every exercise in Sculpt's passes and library now has a Sculpt image (library-only batch 2026-12-14: E043, E045, E046, E085, E093, E096, E098, E108, E110, E111, E127–E131); only the shared warm-up and cool-down exercises E118–E126 still show the pink figure there.

**Working with Elin**

- She works from her phone and does not paste code. Changes go straight to `main` on GitHub.
- Test before pushing, then describe the result in plain Swedish.
- Updates reach phones by themselves (Elin 2026-12-15): when the app comes back to the screen, `checkForNewVersion` in main.js fetches index.html (no cache) and compares its `?v=` with the running one; a newer version reloads the app, but only on the passbank (never in a pass or with a dialog open; leaving a pass picks it up). The reload goes to `?u=<version>` so the browser cache is skipped, and sessionStorage `min-traningsbok-reloaded-for` stops loops.
- GitHub Pages deploys can take several minutes, and a new push cancels the deploy still running. Do not push many small commits in a row; group changes, and check that the last deploy finished before telling Elin something is live.

## Roadmap agreed with Elin (2026-12-18)

Goal: users should see the app's qualities at first glance (it felt flat; the smart parts are hidden). In this order, each step sketched and approved by Elin before it is built:

1. (Built 2026-12-19, see Passbank 4.) "Mitt nästa pass" as the page's hero: big card, photo-like picture of the profile's figure, name, time, a clear start button, and one line on why it is suggested (from `suggestedPasses` scoring, e.g. "Du har inte tränat ben på 6 dagar").
2. (Built 2026-12-19, see Passbank 1b, 1c.) Choosing a profile with pictures: five cards with each profile's figure, short name and one line; also the first step for new users.
3. (Built 2026-12-19, see "Summary after a pass" under Other.) Reward after a pass: summary with the coloured muscle map ("Idag tränade du …"), minutes and passes this week.
4. (Built 2026-12-19, see Passbank 1c, 2, 3.) Calmer first screen: one thing at a time (build notice, install banner and welcome compete).
5. (Declined by Elin 2026-12-19 after a sketch of a profile-colour band behind the header, white pass cards with soft shadows on a warm-white page, and small exercise pictures on the pass cards; keep the current flat passbank.) More depth in the design: soft shadows, small exercise pictures on pass cards, more profile colour at the top.
6. (Built 2026-12-19, see Passbank 9.) Muscle heat map over recent weeks (see ideas below).
7. (Built 2026-12-19, see "Progression tip" under Other.) Progression tips at main exercises.
8. Own passes (1–2) and own exercises from the gym.

## Ideas to explore later (Elin 2026-12-18, not decided)

- The app's origin (Elin's question to ChatGPT, a Friday in December 2026): "Jag vill kunna skissa ner olika övningar från gymmet men det är så svårt. Bla dess: split jumps, curtsy squats, single leg reach." Many people feel the same. Keep this in mind: the app helps people remember and understand exercises.
- Users can set up 1–2 passes of their own (and perhaps note their own exercises from the gym, in line with the origin above).
- A more zoomed-in, photo-like picture of the profile's avatar training, shown in the overview where a pass is chosen, preferably alternating.
- A short progression tip at each pass's main exercise, e.g. "När du klarar 12 kontrollerade repetitioner med kraft kvar, prova nästa viktsteg." Let a few main exercises recur in a pass so progress can be felt (from a ChatGPT review Elin shared 2026-12-18; most of its other points were already done).
- An overview of which muscles were trained lately, like a heat map on the muscle figure: either the effect fading day by day after training, or the opposite, a need that grows with time. Choose what is most educational. Goal: users understand what the training gives and what the body needs.

## Changes

- Keep changes responsive and usable at mobile and desktop widths.
- Preserve keyboard, checkbox, details and button behavior.
- Avoid external dependencies unless explicitly requested.
- Do not expose secrets or add server-side code.

## Validation

- Serve locally with `python3 -m http.server 4173`, then open `http://localhost:4173/`.
- Check the browser console for errors.
- Verify the pass list, opening a pass, checkboxes, rating, saving a pass, the library, backup and restore, in more than one training profile.
- Verify that existing `localStorage` data is not removed or corrupted.
- Min data shows only the latest automatic pre-update copy (three are kept in `min-traningsbok-snapshots`). It lives in the same storage as the history, so it only protects against a faulty app update, not against cleared data; the text says so. The thumbs data-collection checkbox has no explanation text under it.
- The open panels under the passbank (Träningshistorik, Om Min Träningsbok, Min data) (and Träningsstatistik) share the same layout: content starts at the left edge, 8px under the heading.
- main.js calls `navigator.storage.persist()` on every launch so the browser is less likely to clear the history.
- Min data buttons are stacked, each on one line and only as wide as its text: "Spara säkerhetskopia nu", "Läs in säkerhetskopia", "Radera historik och återställ app".
- Install banner (shown in the pass summary since 2026-12-19; Elin 2026-12-16: no "Lägg till" button any more; it explains the step directly per device, `installDevice` in install.js): iPhone/iPad "Spara appen på hemskärmen · Tryck på [Dela-ikon] Dela och välj Lägg till på hemskärmen."; Android "Tryck på ⋮ och välj Installera app eller Lägg till på startskärmen."; computer "Bäst i mobilen · Skanna koden med telefonen och lägg appen på hemskärmen." with a QR code to the app (`bilder/qr-app.png`). closing it hides it only until the page is opened or reloaded again. It stays hidden for good only once the app has been opened from the home screen or installed (`min-traningsbok-installed` in localStorage).
- "Radera historik och återställ app" (`clearHistory`) removes every profile's saved data (`min-traningsbok…-v1` keys) and reloads: history, weights, ticks, thumbs and hidden exercises are gone and every pass starts from the current default version. Profile choice, settings and the owner's shared archive stay. A pre-reset copy is put first in the snapshots so "Återställ från …" can undo it.
- The reset button is always enabled (it also resets passes and hidden exercises, not only history).
- The thumbs checkbox reads "Dela mina tummar anonymt så att appen kan bli bättre" (unchecked: thumbs are kept on the device but not sent). The link in Om Min Träningsbok reads "Kontakta mig" (it opens the feedback dialog, delivered by email via FormSubmit).
- One "Fäll ut alla flikar" link (grey, with the app's black triangle, right when closed and down as "Fäll in alla flikar" when open; a double chevron was declined; `expandAllLabel`; right-aligned under "Övningar" in a pass, and in the library on the right of the row under Filter (the total count "105 övningar" was removed by Elin 2026-12-15; the row only says "Inga övningar matchar filtren." when nothing matches), where the duplicate "Rensa filter" link was removed since the blue × in the Filter row clears filters; Elin 2026-12-15) opens every small fold-out (`details.tech` and `details.weight-entry`: Tänk på…, Redskap, Alternativ, Ange vikt). State lives in `expandAll` (illustrations.js) so they stay open when the view is redrawn.
- The latest pre-update copy is offered only as a quiet line in Min data: "Saknas pass efter en uppdatering? Hämta tillbaka historiken" (only the last part is the link).
- Statistics bars are stacked by profile, each part in that profile's soft colour.
- The library card's book icon is inline SVG in the profile's colours (bookmark `--profile-soft`, tick `--profile-accent`). The share icon is an arrow out of an open box with rounded bottom corners.
- "Egen" titles in the history use the same font size as pass and exercise titles.
- Opening a pass always lands at the top: `openPass` scrolls to the top again on the next frame and after 120 ms (iPhone momentum scrolling / reload restore), and main.js sets `history.scrollRestoration = 'manual'`.
- Library filter: muscle groups are chips ("Muskelgrupp", first group) inside the Filter fold-out like Redskap, Typ, Plats and Testat; the separate muscle-group dropdown was removed.
- The edit dialogs ("Redigera" in the history and own training) open without focusing the date field (`autofocus` on the dialog), so the calendar only opens when the date is tapped.
- Library Plats filter: Hemma, Gym, Utomhus (`libraryPlaces`). Gym = needs gym equipment (`gymOnlyEquipment`: machines, cable, barbell, rack, bench, pull-up/dip stations, sled, box, rowing machine, bike); Hemma = the rest; Utomhus = `canDoOutdoors`.
- "Ange vikt": the weight field and "Bekräfta" sit on one row.
- Date fields in the edit dialogs cannot be emptied: if the picker's reset clears one, the previous date (or today) is put back (listeners at the end of history.js). The share icon fills its 24 px box (padding 1px, tight viewBox).
- Library: "Gjort idag" and "Gjort tidigare" are two checkboxes side by side directly under the picture, on the thumbs row (`.library-checks`). An exercise ticked in a pass today also shows a plain ticked "Gjort idag" (no "via pass", which wrapped the row) that can be unticked: `uncheckPassActivity` removes today's pass ticks, and asks first when the pass is already registered today (Elin 2026-12-15).
- Active Life shows each exercise's technique advice as plain text (15 px, no indent) instead of a "Tänk på…" fold-out (`exerciseTechnique`, Elin 2026-12-14). "Fäll ut alla flikar" is hidden when a view has no fold-outs.
- Exercise card in a pass (Elin 2026-12-14): the title is the Swedish name (`swedishNames` in `training-program.js`, via `exerciseTitle()` in `illustrations.js`) with the English name as a small grey subtitle (none when the name is already Swedish). The same title is used in the library, warm-ups/cool-downs and the swap list. A smaller "•••" sits right, centred on the title line. "Byt ut övning ›" (no icon; Elin found the shuffle icon looked like swords) is a pill button next to "Klar" at the bottom right of the card (Elin chose this 2026-12-14 over a link in the header); in Active Life both sit under the technique text. "•••" opens a compact pop-over in two groups, each under a small grey line: "Gäller bara idag" (Hoppa över, Byt ut övning) and "Ändrar passet även framöver" (the permanent choices): Lägg till en övning efter, ↑ Upp / ↓ Ner, Ta bort ur passet. "Dölj övning" was removed from the pass menu (Elin 2026-12-14); hiding is done in the library. `pickExercise(i,false,true)`/`hideAndReplace` are kept. The checkbox in the header was replaced by a "Klar" pill under the thumbs, right-aligned next to the fold-outs, with "Byt ut övning" to its left; "Ange vikt" is on the left of that row, and "Tänk på…" and "Alternativ" follow under it in full width (Active Life: technique text and the Alternativ fold-out above the buttons) (white with a profile border; done = filled `--profile-control` with ✓). All rows under the picture are 32 px; all grey text is 13 px #777 (14 px in Active Life) and grey icons 16 px. Rest of 60 s or more is shown in minutes ("vila 1 min 30 sek", `friendlyRest`, display only).
- Swapping ("Byt ut övning") only counts for today: no confirm, the saved pass version is unchanged. Today's swaps are kept in `db.daySwaps` (`{ versionId: { date, swaps: { oldId: newId } } }`) and applied in `openPass` the same day. "← Tillbaka till passet" (top and floating) and a choice return to the same scroll position (`passScrollY`, `backToPass`). The list: "Tränar samma muskler" in a bordered box, then "Fler övningar (n)" folded below (opens when searching). Each choice: Swedish/English name with "Välj" on the right, picture with muscle map, equipment under the picture. "Dölj övning" with a replacement stays permanent.
- Min data layout (Elin 2026-12-14): the restore line under the buttons, then the thumbs checkbox (a 22 px box at the left edge, text 12 px to its right). "Lägg till på hemskärmen" and "Dela appen med en vän" sit below with more air above, their 24 px icons on the same left edge and their text on the same line as the checkbox text.
- Active Life has no "Fäll ut alla flikar" link, and the "Alternativ" fold-out under each exercise is closed by default in every profile (Elin 2026-12-14).
- Passes done in rounds (the setup says "N varv" or "1–N varv", N ≥ 2) show "Varv 1", "Varv 2" … under the last exercise, styled like the Klar pill (`roundButtons`). Ticking a round that is not the last clears the Klar marks of the main exercises (not warm-up/cool-down) for the next round; ticking the last round clears nothing. Clearing is display only: an exercise done in an earlier round stays saved as done. Today's state is in `db.passRounds` (`{ versionId: { date, ticked, current, earlier } }`, not part of backups). The rounds line under "Övningar" is plain, not bold. Active Life: the grey lines at the top of a pass (category/time and description) and the passbank header labels are dark.
- In a pass done in rounds, "Starkt jobbat!" shows only after a round is ticked: "Varvets alla övningar är klara. Dags att avsluta passet eller tar du ett varv till?", and after the last round "… Dags att avsluta passet." (`passCompletionMessage`).
- "Starkt jobbat!" is a white rounded box with a thin `--profile-soft` frame, so the only filled thing at the end of a pass is the button "Avsluta och registrera passet" (bold text, darker fill mixed from `--profile-soft` and `--profile-control`, `--profile-soft` border). All enabled `button.primary` use this look (Elin 2026-12-15).
- Warm-up and cool-down exercises look like the pass exercises (Elin 2026-12-15): Swedish title with English subtitle, picture, dose with thumbs, "Tänk på…" on the left and a "Klar" pill on the right (`routineDoneButton`/`checkRoutineDone`; no "Byt ut övning" there). The old checkbox (`checkRoutineExercise`) is kept unused.
- In a pass exercise, "Tänk på…" is the first fold-out row, on the line of the Byt ut övning/Klar buttons, with "Ange vikt"/"Senast 40 kg …" under it and Alternativ last, so the long weight caption no longer runs into the buttons (Elin 2026-12-19).
- Under the dose row there is 14 px of air, then the Klar/Byt ut övning row, centred on the "Ange vikt" line and since 2026-12-15 moved up a little more (`top: -7px`, was -3px). The fold-out rows (Ange vikt, Tänk på…, Alternativ) are 28 px high with no extra gaps (Elin 2026-12-15).
- Thumbs/"?" and the Klar pill are centred under the muscle map (the map is the right 28 % of the picture row, so the shared axis is 14 % from the right edge). The thumbs have no negative right margin, so the icons' centre is the map's centre. Klar has a fixed width (`--klar-w`, 84 px; 96 px in Active Life) so it can be centred with CSS alone (Elin 2026-12-15).
- History and statistics show only single exercises ticked outside a pass (library ticks, `versionId` empty; `isLibraryActivity` in history.js). Exercises ticked in a pass, warm-up or cool-down that has not been ended are kept (so the pass remembers them today) but not shown; ending the pass moves them into its log as before. Several library exercises on one day are one history row ("3 övningar") that expands to list them, each with its own link and "Redigera" (`historyGroupRow`). The "Övning" tag is white with a thin grey border, since single exercises are not tied to a profile's pass (Elin 2026-12-15).
- Ending a pass asks "Tränade du med en vän?" with a single "Ja" toggle (no Nej; Elin 2026-12-15) above the note (`friendQuestion`, optional, Elin 2026-12-15). The two-person icon (`friendIcon` in history.js) also follows the question and the checkbox in Redigera.
- The warm-up box has the same air above and below it (about 23 px to the description text and to "Övningar"), and so does the cool-down box (24 px to the last exercise or round row and to "Starkt jobbat!"/"Avsluta passet"), Elin 2026-12-15.
- Pass cards say "3 gånger · Senast …" (was "genomföranden", Elin 2026-12-15).
- Progression tip (roadmap step 7, Elin 2026-12-19): one short grey line with a small rising-arrow icon in `--profile-accent`, right under the dose row of the pass's first two exercises that take a weight (`exercise.weight`) and a rep count in the dose (`progressionIndexes`, `progressionTip` in workout.js). With a saved weight (`recentWeights`): "Klarar jag 10 med kraft kvar: prova 42,5 kg." (top of the rep range; step by equipment in `progressionSteps`: dumbbell +1, barbell +2,5, machine +5, kettlebell +4, load +2,5, sled +10; assistance "… prova N kg assistans" with 5 kg less); without: "Öka vikten när 10 repetitioner känns lätta." Not for time or distance doses, warm-ups, cool-downs or the ending view. A tinted box with a heading "Öka vikten" and longer texts was sketched first; Elin wanted it shorter, less prominent and directly under the reps.
- Summary after a pass (roadmap step 3, Elin 2026-12-19): after "Avsluta och registrera passet", `save()` shows `showPassSummary(pass)` (workout.js) instead of going straight to the passbank: a card in the profile's colours with a ✓, "Starkt jobbat!", "<pass> är registrerat." and the muscle map of this pass only (its done main exercises, not warm-up/cool-down or other exercises today; Elin 2026-12-19, a whole-day map was tried first); "Det här fick jobba i passet" with the primary groups as filled chips and up to four secondary groups as white chips; three tiles: min idag, pass denna vecka, min denna vecka (Monday to today, from `trainingByDay`); and the button "Till min passbank". There is deliberately no "next pass" line: the suggestion can change when more exercises are done later the same day, and the hero on the passbank always shows the current one (Elin's point).
- Ending a pass is one step (Elin 2026-12-15): under the exercises (and the cool-down) the question "Tränade du med en vän?" and the note are always shown, and one button "Avsluta och registrera passet" saves the pass (`save()`), so nobody thinks the pass is saved after the first tap. The note is kept in `noteDraft` while the pass redraws. The old two-step `ending` view is no longer reached.
- Balance colours are a little stronger (Elin 2026-12-15): `--profile-control` #f2cdd9 (was #f5dce3), `--profile-soft` #e294ad (was #e8abbe), also for its dot and statistics bars.
- No reminder on the passbank about passes that were started but not registered (Elin declined it 2026-12-15).
- Closed by Elin 2026-12-16 (she is happy as it is): new pictures of E034 Bröstpress (all profiles), Sculpt E137 Sumoknäböj, E038 Tricepspress (Balance, Sculpt) and Build Up E017 Bröstöppnare; the group picture above "Min passbank", in Om Min Träningsbok and as a share preview (only the welcome block stays); marking her phone / the sheet formula; the Klar row position. Still open: 4–5 new Active Life exercises, own pictures of E137–E144 for the other profiles, and a review of the Performance pictures.
- The library is one shared bank (105 exercises in every standard profile), split in two sections (Elin 2026-12-15): "Övningar från mina pass" (was "I mina pass"; exercises in any of the profile's passes, including warm-ups, cool-downs and office resets) and "Övningar från andra träningsprofiler" (was "Från andra profiler") with the grey note "Övningar som inte ingår i mina pass. De flesta finns i andra profilers pass." "Övningar från mina pass (n)" (heading 19 px, weight 550 like other headings) is a fold-out with no box, just the heading and a line under it, open by default (a white box was tried and dropped). "Övningar från andra träningsprofiler (n)" is a fold-out, closed by default, in the same warm white box as the warm-ups (`#fcf7ec`, border `#ebdfc5`, "nyans 2", chosen again 2026-12-15 instead of the paler #fdfaf3, pictures blended with multiply); a search or filter with hits in either box opens it, and clearing the search and filters returns both boxes to how they were before (`libraryBoxState`); a history link to an exercise opens its box. A section hides when search or filters leave it empty. Both are sorted by the Swedish title, except that exercises still showing another profile's picture go last in their section, grouped in the order of the profile list (Balance, Build Up, Sculpt, Performance, Active Life; `artProfileRank`/`exerciseIllustrationPath` in illustrations.js; root and `gemensamt` count as Balance's own). Hidden exercises ("Borttagna övningar") are one list.
- The library's Filter row works like the passbank's (Elin 2026-12-15): with choices ticked it reads "2 filter valda", gets the blue frame and a blue × (`clearLibraryFilters`) that clears all of them.
