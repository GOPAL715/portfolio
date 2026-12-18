# Gopal Gudipati: Portfolio

Personal portfolio website for **Gopal Gudipati**, Backend Developer / Software Developer.

**Live:** https://gopal-gudipati-portfolio.vercel.app/

- M.Tech Computer Science & Engineering (GITAM University)
- Software Developer Intern at Leadrat Real Estate CRM (Jun 2026 to Present)
- Stack: Java · Spring Boot · REST APIs · React 19 · TypeScript · PostgreSQL · Supabase · WebSockets

## Sections

Hero (availability badge, live GitHub strip) · About · Projects (filterable, live-demo links,
collapsible More projects) · Experience · Skills (filterable, backend-first order) ·
**Play the Proof** (60-second Cyber-Heist puzzle teaser, client-side) · Education & Certifications ·
Contact (email / phone / GitHub / LinkedIn / Gmail + mailto-composer hire form)

Also: live GitHub activity strip under the hero (GitHub API with static fallback), PWA (`manifest.webmanifest` + `sw.js` offline shell), `og-image.png` social card,
`sitemap.xml`/`robots.txt`, Person JSON-LD, and Vercel Analytics-ready
(`/_vercel/insights/script.js`, enable under the Vercel project's Analytics tab).

Featured projects (updated Dec 2026): **Cyber-Heist** (server-authoritative multiplayer puzzle game,
Spring Boot + React 19 + WebSocket duels, live), **StayNest** (property rental platform, live),
**Smart Todo** (production React + Supabase task app with pg_cron reminder scheduler, live),
**AI FitTrack** ([live demo](https://fitness-tracker-sepia-nine.vercel.app), [public code](https://github.com/GOPAL715/Fitness-Tracker)), and the M.Tech ML research project.

Links included: GitHub [@GOPAL715](https://github.com/GOPAL715) and
[LinkedIn](https://www.linkedin.com/in/v-s-s-s-gopal-gudipati/).

## Run locally

No build step, plain HTML, CSS, and JavaScript.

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
Drag this folder onto [app.netlify.com/drop](https://app.netlify.com/drop), done.

## Editing

All content lives in `index.html`; colours/fonts are in `styles.css`
(`:root` tokens at the top); interactions (filters, scroll animations,
mobile menu, copy-email, and the light/dark theme toggle, light palette lives
under `:root[data-theme="light"]` in `styles.css`) are in `script.js`.

The downloadable résumé (`Gopal-Gudipati-Resume.pdf`) is regenerated from the
same content as this site, keep the project cards in both in sync when adding
new work. `dist/` is a gitignored local copy of the deployable files; refresh
it by copying `index.html`, `styles.css`, `script.js`, `favicon.svg`, and the
PDF into it.
