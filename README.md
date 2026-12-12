# Portfolio

Personal portfolio site for Sean Booker C. Orioque. Built with React and Vite.

## Files

| File | What it's for |
|---|---|
| `index.html` | SEO and Open Graph tags, plus the theme script that runs before paint |
| `src/App.jsx` | Page sections: header, hero, about, skills, experience, contact. Skills and experience are edited here |
| `src/Hero.jsx` | The hero: a paper form whose fields fly into an app card on scroll or on "Digitize". Its content (name, stack, open to) is at the top of the file |
| `src/Projects.jsx` | Project cards, filters, "See all" and the detail dialog |
| `src/projects.json` | **The project cards.** Add, remove or reorder projects here |
| `src/Reveal.jsx` | Fade-in on scroll |
| `src/style.css` | Styling. Design tokens (colors, spacing, type scale) are at the top |
| `public/img/` | Project screenshots (WebP) and `og.jpg`, the link-preview image |
| `public/fonts/` | Self-hosted fonts: Fraunces, Inter Tight, JetBrains Mono (the hero's IBM Plex Sans, IBM Plex Sans Condensed and Caveat come from `@fontsource` packages) |
| `public/resume.pdf` | Résumé served by the download buttons |

## Adding or editing a project

Add an object to `src/projects.json`:

```json
{
  "title": "Project name",
  "summary": "One or two sentences on what it does.",
  "role": "Sole developer",
  "tags": ["React", "Firebase"],
  "image": "img/my-project.webp",
  "imageSmall": "img/my-project-640.webp",
  "demo": "https://...",
  "demoLabel": "Demo video",
  "code": "https://github.com/..."
}
```

- `image`: a 1280×800 WebP screenshot (16:10) in `public/img/`. Leave it `""` to show a placeholder.
- `imageSmall`: the same screenshot at 640×400, used on the cards so they load fast. Optional; leave it `""` if you skip it.
- If an image file is missing, the card falls back to the placeholder automatically.
- `alt`: optional description of what the screenshot shows. Defaults to "Screenshot of {title}".
- `highlights`: optional list of bullet points shown in the project's detail view.
- The **first 3 projects** in the file are featured; the rest appear under "See all projects".
- `demo` and `code`: leave them `""` to hide that link.
- `demoLabel` is optional. The link text defaults to "Live demo".
- `title` must be unique (React uses it as the key).
- Cards appear in the order they're listed in the file.

To make both WebP sizes from a PNG (needs Python with Pillow):

```bash
python -c "from PIL import Image as I; n='public/img/my-project'; i=I.open(n+'.png').convert('RGB'); i.save(n+'.webp',quality=80); i.resize((640,400)).save(n+'-640.webp',quality=78)"
```

## Running it locally

```bash
npm install
npm run dev        # dev server with hot reload
npm run build      # production build into dist/
npm run preview    # serve the built dist/
```

## Deploying to GitHub Pages

`.github/workflows/deploy.yml` builds and deploys on every push to `main`.

1. In the repo's **Settings → Pages**, set "Build and deployment" source to **GitHub Actions** (one-time).
2. Push to `main`. The site goes live at `https://seanorioque.github.io/portfolio/`.

The build uses relative paths, so it also works at `https://seanorioque.github.io/` if you rename the repo to `seanorioque.github.io`. If you do, update the `og:url`, `og:image` and `canonical` URLs in `index.html` to match.

Vercel and Netlify work too: import the repo, build command `npm run build`, output directory `dist`.
