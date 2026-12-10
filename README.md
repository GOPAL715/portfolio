# Gopal Gudipati — Portfolio

Personal portfolio website for **Gopal Gudipati**, Backend Developer / Software Developer.

- M.Tech Computer Science & Engineering (GITAM, GPA 8.1)
- Software Developer Intern at Leadrat Real Estate CRM (Jun 2026 – Present)
- Stack: Java · Spring Boot · REST APIs · React 19 · TypeScript · PostgreSQL

## Sections

Hero · About · Skills (filterable) · Experience · Projects (filterable, with live-demo links) ·
Education & Certifications · Contact (email / GitHub / LinkedIn / Gmail)

Links included: GitHub [@GOPAL715](https://github.com/GOPAL715) and
[LinkedIn](https://www.linkedin.com/in/v-s-s-s-gopal-gudipati/).

## Run locally

No build step — plain HTML, CSS, and JavaScript.

```bash
# Option 1: just open the file
open index.html        # or double-click it

# Option 2: local server (recommended)
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

### GitHub Pages
1. Create a repo named `GOPAL715.github.io` (or any name).
2. Push `index.html`, `styles.css`, `script.js`, and `favicon.svg`.
3. Repo → Settings → Pages → Source: **Deploy from a branch** → `main` / root → Save.
4. Site goes live at `https://gopal715.github.io/`.

### Vercel
```bash
npx vercel login
npx vercel --prod
```
Deploy this directory with the Vercel CLI. The included configuration serves the static files without a build step. Ensure production Deployment Protection is disabled for public access.

### Netlify
Drag this folder onto [app.netlify.com/drop](https://app.netlify.com/drop) — done.

## Editing

All content lives in `index.html`; colours/fonts are in `styles.css`
(`:root` tokens at the top); interactions (filters, scroll animations,
mobile menu, copy-email, and the light/dark theme toggle — light palette lives
under `:root[data-theme="light"]` in `styles.css`) are in `script.js`.
