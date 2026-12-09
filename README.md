# Utkarsh Agarwal — Portfolio

Static site (no server, no build step): a scroll-driven 200-frame "3D video" intro,
then a 3D project gallery. Click a card to open the project popup, which has a
"View full project" button.

## Folder layout

```
index.html
css/style.css
js/projects.js    <- YOUR PROJECTS (titles, text, links, tech)
js/sequence.js    <- scroll-video engine (frame count / format settings at the top)
js/gallery.js     <- 3D project gallery
js/main.js        <- popup, navigation, contact form
frames/           <- ezgif-frame-001.jpg ... ezgif-frame-121.jpg  (currently PLACEHOLDERS)
images/projects/  <- optional screenshots: eduverse.jpg, papertech.jpg, ...
assets/           <- Utkarsh_Agarwal_CV.pdf (linked as "View resume")
```

## 1. Replace the placeholder frames with your 200 images

Delete everything in `frames/` and drop your images in, named `frame_0001.jpg`
to `frame_0200.jpg` (4 digits). Windows PowerShell rename helper — run it
inside the folder that holds your images, in their correct order:

```powershell
$i = 1
(Get-ChildItem *.jpg) |
  Sort-Object { [regex]::Replace($_.Name, '\d+', { $args[0].Value.PadLeft(10,'0') }) } |
  ForEach-Object { Rename-Item $_.FullName ("ezgif-frame-{0:D4}.jpg" -f $i); $i++ }
```

Different count or format? Edit the top of `js/sequence.js`
(`FRAME_COUNT`, `EXT`: "jpg" | "webp" | "png").

**Image size matters.** Browsers decode every frame into memory, so 200 full
4K photos can crash phones. Aim for about 1600 px wide and 80–200 KB per frame
(JPG quality ~75, or WebP). With ImageMagick:
`magick mogrify -resize 1600x -quality 75 *.jpg`

## 2. Set your project links

Open `js/projects.js`. For each project fill `live` (the "View full project"
link) and optionally `code` (GitHub). Empty `live` shows "Link coming soon".
Add screenshots to `images/projects/<slug>.jpg` (optional).

## 3. Test locally

Open a terminal in this folder and run `npx serve .` (or `python -m http.server`),
then open the address it prints. Don't double-click index.html: the browser blocks
some features on file:// pages.

## 4. Publish (free)

Because this is a static site, any static host works. Easiest options:

**Vercel (recommended)**
1. Put this folder in a GitHub repository (index.html must be at the repo root).
2. vercel.com -> Add New -> Project -> import the repo.
3. Framework Preset: Other. Leave Build Command and Output Directory empty. Deploy.
4. You get https://<name>.vercel.app. Every `git push` redeploys automatically.

**Netlify (no Git needed)**: go to app.netlify.com/drop and drag this folder in.

**Cloudflare Pages / Render (Static Site) / GitHub Pages** also work: no build
command, publish directory is the folder root.

## Notes

- The contact form opens the visitor's email app (mailto). For a real inbox form,
  create a free Formspree form and post to it instead (edit the submit handler in `js/main.js`).
- Three.js loads from cdnjs. To self-host, download three.min.js (r128) into `js/`
  and change the script tag in index.html.
