# Utkarsh Agarwal — Portfolio

A static, scroll-driven portfolio (no server, no build step):

1. **Hero**: 121 image frames that play like a 3D video as you scroll, with nav and a status strip
2. **About**: story, "at a glance" table, four capability cards
3. **Skills**: an orbiting skills map (hover a skill to see which of your projects use it)
4. **Projects**: your 3D drag-to-rotate gallery with filter chips; tap a card for the project popup and "View full project"
5. **Case studies**, **Journey** timeline, **Record** (education, hackathons, certifications), **Contact**

## Folder layout

```
index.html
css/style.css
js/projects.js    <- YOUR PROJECTS (text, links, tech, filter groups)
js/skills.js      <- skills map data (edit the SKILLS list)
js/sequence.js    <- scroll-video engine (FRAME_COUNT / EXT at the top)
js/gallery.js     <- 3D project gallery
js/main.js        <- nav, popup, filters, contact form
frames/           <- ezgif-frame-001.jpg ... ezgif-frame-121.jpg
images/projects/  <- optional screenshots: eduverse.jpg, papertech.jpg, ...
assets/           <- Utkarsh_Agarwal_CV.pdf
```

## Things you can edit

- **Frames**: `frames/` holds 121 images named `ezgif-frame-001.jpg` to `ezgif-frame-121.jpg`. If you change the count
  or the naming, edit `FRAME_COUNT`, `PREFIX`, `PAD` (digits in the number) and `EXT` at the top of `js/sequence.js`.
- **Projects and links**: `js/projects.js`. `live` is the "View full project" link, `groups` controls the filter chips.
- **Skills**: the `SKILLS` list at the top of `js/skills.js`.
- **About / Journey / Record / Case studies**: plain text in `index.html`.
- **Contact form**: opens the visitor's email app (mailto). For a real inbox form, use Formspree and change the submit handler in `js/main.js`.

## Test locally

Don't double-click index.html. Run `npx serve .` (or `python -m http.server 8000`) in this folder and open the printed address. Three.js and fonts load from the internet.

## Publish (free)

Push this folder to GitHub (index.html at the repo root), then import the repo on Vercel (Framework: Other, no build command) or create a Static Site on Render (publish directory `.`). Every `git push` redeploys.
