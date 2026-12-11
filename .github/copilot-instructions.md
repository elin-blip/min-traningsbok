# Min traningsbok

## App

- This is a Swedish, mobile-first static training log.
- The app is implemented as a single `index.html` file.
- There is no package manager, build step, framework, or backend.
- Use plain HTML, CSS, and JavaScript only.
- Keep the existing Swedish text and UI tone.

## Data

- Training data is stored in browser `localStorage` under the key `min-traningsbok-v1`.
- Preserve existing data shape and backward compatibility.
- Do not silently clear or replace saved training data.
- The app includes backup and restore behavior; updates must preserve it.

## Changes

- Prefer focused changes to `index.html`.
- Keep changes responsive and usable at mobile and desktop widths.
- Preserve keyboard, checkbox, details, and button behavior.
- Avoid external dependencies unless explicitly requested.
- Do not expose secrets or add server-side code.

## Validation

- Serve locally with `python3 -m http.server 4173`.
- Open `http://localhost:4173/` and verify the pass list, opening a pass, checkboxes, ratings, backup, and restore.
- Verify changes do not remove or corrupt existing `localStorage` data.
