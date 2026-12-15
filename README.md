# Cloud Workshop

Green pixel-art rebrand of the Maker Atölye site (gh-pages branch).

- Brand name: **Cloud Workshop** everywhere it was the site name (header logo, page titles, badges, footer). Internal storage keys and lesson content were left unchanged, so saved progress in browsers carries over.
- Palette: deep forest green `#17752e` / `#102716`, leaf green `#2fbf4f`, pale mint `#e8f4df`, pixel-gold coin accent `#e8a00c`. Both light and dark themes were recoloured.
- Pixel art: `assets/pixel-cloud.svg` (logo + favicon), `assets/pixel-skyline.svg` animated skyline under the header, floating pixel cloud in the hero stage, square corners, thick borders and hard drop shadows on buttons/cards (game-UI style), checkerboard pixel background.
- Font: Press Start 2P loaded locally from `fonts/` (latin + latin-ext, Turkish included) for the logo/headings chrome only; body text stays in the original local Baloo 2 / Nunito so the site still works offline on a school network. Reduced-motion preferences disable the animations.
- Modules unchanged and working: Scratch lessons (`scratch3/`), Küp Dünyası 3D page (`kup3d.html`, also recoloured green), badges and progress (stored in the browser).

Run locally: `python -m http.server 8765` then open http://127.0.0.1:8765/

Deploy: push this folder to the `gh-pages` branch of the GitHub Pages repo.
