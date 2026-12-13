# Min Träningsbok

Instructions for any AI assistant or developer working on this repo (Codex, ChatGPT, Copilot, Claude, people). `.github/copilot-instructions.md` points here.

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

## Rules for the JS files

- These are classic scripts (not modules) sharing one global scope. Inline `onclick="..."` handlers call global functions, so keep functions global.
- Code that runs immediately when a file loads may only call functions from the same file or an earlier one. A function in a later file does not exist yet. Put new startup calls in `main.js`.
- Paths inside `url(...)` set from JS resolve against `css/app.css`. Build an absolute URL with `new URL(path, document.baseURI)`.
- Put new code in the file for its topic. Create a new file in `js/` if no topic fits, and add a script tag in the right place in `index.html`.
- Formatting: Prettier style with single quotes and a max line width of 100.

## Adding an exercise illustration

1. Save the image as `.webp` in `illustrationer/bilder/` with a new unique file name. The layout is start position on the left, an arrow, and end position on the right, on a white background.
2. In `illustration-assets.js`, add an entry with the image's width and height in pixels:
   `"illustrationer/active-life/E113.png": ["<file>.webp", <width>, <height>],`
   - Active Life exercises use the folder `active-life/`.
   - Profile-specific art uses `sculpt/`, `performance/` or `strength-build/`.
   - Shared art has no folder.
3. Optional: in `js/passbank.js`, add the image to `supportImageCrops` as `[left, right]` fractions of the width around the last (end position) figure. This is only used for the warm-up and cool-down cards; without it the whole image is shown.
4. Once an exercise has an illustration, its muscle map appears automatically next to it.

Exercises that still have no illustration: E112 Lugn andning, E113 Studsa och skaka loss, E114 Armsvingar upp och ner, E115 Korsade armsvingar, E116 Vridsvingar med lösa armar, E117 Rulla ner och upp (all Active Life).

## Data

- Training data is stored in `localStorage` under `min-traningsbok-v1`. Other profiles use `min-traningsbok-<profile>-v1`, and the chosen profile is in `min-traningsbok-profile`.
- Preserve the existing data shape and backward compatibility.
- Never silently clear or replace saved training data.
- Backup and restore must keep working.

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
