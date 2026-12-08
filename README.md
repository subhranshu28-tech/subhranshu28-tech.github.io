# Subhranshu — Portfolio

A fast, accessible portfolio for a full-stack engineer. Built as a static site
with plain HTML, CSS, and JavaScript — no framework, no build step, no runtime
dependencies.

**Live URL:** <https://subhranshu28-tech.github.io/>

---

## What is inside

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure, copy, project cards, metadata |
| `styles.css` | Design tokens, layout, components, responsive rules |
| `app.js` | Theme, command palette, filters, case-study dialogs, clock, counters |
| `assets/` | Avatar, favicon, social image, self-hosted fonts |
| `manifest.webmanifest` | Installable web app metadata |
| `robots.txt`, `sitemap.xml` | Search engine basics |

### Features

- Dark and light themes, remembered in `localStorage`
- `⌘K` / `Ctrl+K` command palette with keyboard navigation
- Accessible case-study dialogs for the four featured projects
- Filterable project grid (All, Web, AI & data, Mobile, Systems)
- Scroll reveal, animated counters, live IST clock, scroll progress
- Self-hosted variable fonts; no external font or analytics requests
- Responsive down to small phones, with `prefers-reduced-motion` support
- SEO metadata, Person JSON-LD, Open Graph image, web manifest

---

## Run locally

From this folder:

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>. Any static server works — there is nothing to
install or compile.

---

## Deploy to GitHub Pages

This site is designed to live at the root of the existing
`subhranshu28-tech.github.io` repository.

1. Copy these files into the repository root (replace the old `index.html`).
2. Keep or add an empty `.nojekyll` file at the root.
3. Commit and push to `main`.
4. In **Settings → Pages**, publish from **Deploy from a branch** → `main` →
   `/ (root)`.

The absolute URLs in `index.html`, `robots.txt`, and `sitemap.xml` already point
at `https://subhranshu28-tech.github.io/`. If you move to a custom domain, update
those URLs plus the `canonical`, Open Graph, and JSON-LD values.

---

## Editing guide

### Copy and sections

All page copy lives in `index.html`. The four featured projects are the
`<article class="feature">` blocks; the smaller projects are the
`<a class="project-card">` blocks in `#project-grid`.

### Case studies

The full case-study content is the `cases` object near the bottom of `app.js`.
Each entry has a title, subtitle, meta rows, brief, build notes, stack, links,
and a note. The buttons in `index.html` reference it with
`data-case="campus"`, `data-case="dropits"`, and so on.

### Colours and type

Design tokens are at the top of `styles.css` under `:root` (dark) and
`[data-theme="light"]`. The accent is `--accent-solid: #c9f26f`; type is
Bricolage Grotesque for display, Inter for body, JetBrains Mono for labels, and
Instrument Serif for the italic accents.

### Social image

`assets/og.png` is rendered from `assets/og.svg`. To change the text, edit the
SVG and re-render at 1200×630:

```bash
rsvg-convert -w 1200 -h 630 assets/og.svg -o assets/og.png
```

### Fonts

The four font files in `assets/fonts/` are self-hosted and open source
(Bricolage Grotesque, Instrument Serif, Inter, JetBrains Mono — SIL Open Font
License). Keep the `@font-face` declarations at the top of `styles.css` in sync
if you replace them.

---

## Notes

- The avatar is loaded locally from `assets/avatar.png` (with a WebP version for
  modern browsers).
- The primary contact routes are WhatsApp and phone, with GitHub as the
  developer-facing channel.
- The QR code in the Dropits mock is decorative, generated deterministically in
  `app.js`; it is not a live share link.
- If you change the phone or WhatsApp number, update it in the contact section of
  `index.html`, the JSON-LD `telephone` field, and the command-palette actions in
  `app.js`.

---

Built and maintained by **Subhranshu**.
