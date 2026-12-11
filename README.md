# Steven Pham — Portfolio

A single-page portfolio site: plain HTML, CSS, and JavaScript. No build step, no dependencies.

## Files
- `index.html` — the whole site (styles in the `<style>` block at the top, script at the bottom)
- `img/` — project photos and renders
- `Steven_Pham_Resume.pdf` — the résumé the "Résumé" buttons open

## Run it locally
1. Open this folder in VS Code (File → Open Folder).
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` → **Open with Live Server**. Edits reload in the browser on save.

You can also just double-click `index.html`, but Live Server is better because it auto-reloads.

## How the pages work
Project pages are sections in the same file, switched by the URL hash:
`#hifi-player`, `#apex`, `#quickjot`. No hash = the home page.
Look for `<div data-view="...">` in `index.html` to find each page.

## Edit common things
- **Colors / fonts:** the `:root { ... }` block at the top of `<style>`. The site is dark-only; the background glow colors are the `--glow-1` … `--glow-5` variables.
- **Text:** search for the sentence you want to change.
- **Replace a photo:** drop a new file in `img/` and update the matching `src="img/..."`.
- **New résumé:** replace `Steven_Pham_Resume.pdf` (keep the same filename).

## Put it online (free)
**GitHub Pages:** create a repo, push these files, then Settings → Pages → Deploy from branch `main`, folder `/ (root)`. Your site will be at `https://<username>.github.io/<repo>/`.
**Netlify:** drag this folder onto app.netlify.com/drop.
