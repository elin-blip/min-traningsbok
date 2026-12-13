# Min Träningsbok

Follow the instructions in `AGENTS.md` at the repo root, and update `AGENTS.md` in the same commit whenever you change a product decision, the file structure or the data. They describe the file structure (`index.html`, `css/`, `js/`), the rules for the JS files, data handling and validation.

Summary:

- Swedish, mobile-first static training log. Plain HTML, CSS and JavaScript, with no build step or backend.
- Styles are in `css/app.css`, and app logic is in `js/`, split by topic. `index.html` holds only the markup.
- Training data is in `localStorage` (`min-traningsbok-v1`). Never clear or corrupt it, and keep backup and restore working.
