# Gopal Gudipati: Portfolio

**Live:** https://gopal-gudipati-portfolio.vercel.app/

A personal portfolio website built with plain HTML, CSS, and JavaScript — no build step, no framework. Showcases backend development expertise, featured projects, and an interactive Spider-Man / Venom cursor companion.

---

## ✨ Highlights (Dec 2026)

| Feature | Status |
|---|---|
| **Venom cursor & dark-mode companion** | Theme toggle switches the cursor to a pixel-art Venom head (2-frame tongue flick) and swaps the companion pet from Spider‑Man (light) to Venom (dark). Cursor animates ~1.15 s then reverts; reduced‑motion shows a static cursor. |
| **Scroll progress line removed** | The yellow top‑line that tracked scroll position has been deleted from all pages for a cleaner header. |
| **Back‑to‑top still works** | Keeps the floating back‑to‑top button; it appears after 600 px of scroll. |
| **Service‑worker v27** | Cache bumped to `gopal-portfolio-v27` with both cursor SVGs precached. |
| **Mobile‑first touch behavior** | Tap‑to‑call the pet on mobile; no cursor swap on touch devices. |
| **Keyboard safe** | pressing Enter on the toggle changes theme without the Venom cursor effect. |
| **View‑Transition‑aware** | Clicks pass through the view‑transition snapshots so the theme toggle works mid‑wave. |

---

## 📁 Sections (in order)

1. **Hero** – Availability badge, live GitHub activity strip under the portrait.
2. **About** – “I turn messy problems into reliable backends.” with skill tags.
3. **Projects** – Filterable grid of featured work; each card has live‑demo and code links.
4. **Experience** – Internship at Leadrat Real Estate CRM.
5. **Skills** – Backend‑first categorisation: Databases, Security & Testing, Linux & Tools, Frontend Development, AI & Machine Learning, Programming Languages.
6. **Play** – “Cyber‑Heist, in miniature.” a 60‑second client‑side puzzle teaser.
7. **Education** – Master of Technology (GITAM University) and Bachelor of Technology (Food Technology).
8. **Contact** – Email, phone, GitHub, LinkedIn, Gmail compose form.

---

## 🛠️ Run locally

No build step. Plain HTML, CSS, and JavaScript.

```bash
# Option 1: just open the file
open index.html        # or double‑click it

# Option 2: local server (recommended)
python -m http.server 8000
# then visit http://localhost:8000
```

---

## 🚀 Deploy

### GitHub Pages

1. Create a repo named `GOPAL715.github.io` (or any name).
2. Push `index.html`, `styles.css`, `script.js`, `favicon.svg`, and the PDF.
3. Repo → Settings → Pages → Source: **Deploy from a branch** → `main` / root → Save.
4. Site goes live at `https://gopal715.github.io/`.

### Vercel

```bash
npx vercel login
npx vercel --prod
```

Deploy this directory with the included `vercel.json`. The configuration serves static files without a build step. Ensure **Deployment Protection** is disabled for public access.

### Netlify

Drag this folder onto [app.netlify.com/drop](https://app.netlify.com/drop), done.

---

## 📝 Editing

All content lives in `index.html`; colours/fonts are in `styles.css` (`:root` tokens at the top). Interactions — theme toggle, light/dark swap, Venom cursor, filters, mobile menu, copy‑email, scroll animations — are in `script.js`.

The downloadable résumé (`Gopal-Gudipati-Resume.pdf`) is regenerated from the same content as this site; keep the project cards in both in sync when adding new work.

`dist/` is a git‑ignored local copy of the deployable files; refresh it by copying `index.html`, `styles.css`, `script.js`, `sw.js`, `venom-cursor.svg`, `venom-cursor-bite.svg`, `favicon.svg`, and the PDF into it.

---

## 📦 Recent commits

| Commit | Message |
|---|---|
| `dabaa49` | Remove the scroll progress line from the header |
| `e5a9868` | Limit Venom cursor to dark‑mode switch and shorten it |
| `ccec8fe` | Turn cursor and dark‑mode companion into Venom on theme toggle |
| `77abbf8` | Label code blocks with learning comments across HTML, CSS and JavaScript |
| `c396d72` | Add learning comments labeling HTML, CSS and JavaScript blocks across site files |

---

## 🔗 Links

- GitHub: [@GOPAL715](https://github.com/GOPAL715)
- LinkedIn: [v‑s‑s‑s‑gopal‑gudipati](https://www.linkedin.com/in/v-s-s‑s‑gopal‑gudipati/)
- Email: `gopalgudipati8@gmail.com`

---