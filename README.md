# Portfolio

**The source for <https://subhranshu28-tech.github.io> — a single-file, dependency-free portfolio site.**

![HTML](https://img.shields.io/badge/html-single%20file-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/css-inline-1572B6?logo=css3&logoColor=white)
![No build](https://img.shields.io/badge/build-none-2ea44f)

This repository contains the static site behind my portfolio. Everything — markup, styles, and interactions — lives in one `index.html`, with an avatar image in `assets/`. There is no framework, package manager, or build step: GitHub Pages serves the files directly.

## What's inside

- A responsive, dark-themed landing page
- Project showcase cards linking to the repositories
- Tech-stack, about, and contact sections
- Social preview metadata (Open Graph / Twitter cards)
- `.nojekyll` so GitHub Pages serves the files without Jekyll processing

## Run locally

Because the site is plain HTML, any static file server works:

```bash
# Python (already available in most environments)
python3 -m http.server 8080

# or Node
npx serve .
```

Then open <http://localhost:8080>. Opening `index.html` directly also works, though a local server better matches GitHub Pages behavior.

## Project layout

```
subhranshu28-tech.github.io/
├── index.html          # The entire site
├── assets/avatar.png   # Avatar / social preview image
├── .nojekyll           # Disable Jekyll on GitHub Pages
└── README.md
```

## Editing

- **Content:** edit the sections in `index.html`.
- **Colors and spacing:** the design tokens are CSS custom properties at the top of the inline `<style>` block.
- **Avatar / social image:** replace `assets/avatar.png`, keeping the same filename so the metadata and favicon continue to resolve.

## Deployment

The site is deployed with **GitHub Pages** from the `main` branch root:

1. Push changes to `main`.
2. GitHub Pages serves `index.html` at <https://subhranshu28-tech.github.io>.
3. The `.nojekyll` file keeps asset paths intact.

No CI, bundling, or environment variables are required.

## Notes and limitations

- The site is intentionally framework-free, so larger content changes mean editing HTML directly.
- Some images or badges may be loaded from third-party hosts; the page needs network access for those.
- There is no automated test suite; verify changes in a browser at a couple of viewport sizes.
