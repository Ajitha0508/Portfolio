# Antony Ajitha Mary — Personal Portfolio

A vibrant, responsive, zero-build-step portfolio built with **pure HTML, CSS, and JavaScript**, highlighting AI/RAG systems, full-stack web projects, internships, education, certifications, and achievements.

## Run Locally

```bash
node server.js
```

Then open **http://localhost:3000** in your browser.  
*(You can also double-click `index.html` directly without a server.)*

## Folder Structure

- `index.html` — Semantic page markup & content
- `styles.css` — Light theme palette (crisp white + coral, violet & electric blue), responsive grid, animations & print stylesheet
- `script.js` — Navigation, scroll reveal, keyboard-accessible project filter tabs, native `<dialog>` case-study modal, photo slot preview, Save/Print PDF, clipboard copy & contact form
- `server.js` — Zero-dependency local Node static server
- `assets/` — Custom 3D editorial artwork for each project (`codemind-ai.jpg`, `fog-parking.jpg`, `diagno-ai.jpg`)

## Add Your Profile Photo

1. Copy your portrait image into the `assets/` folder.
2. Rename it to **`profile.jpg`**.
3. Refresh `http://localhost:3000` — it will automatically replace the `AA` monogram frame.

You can also click **Preview Photo** directly in the hero slot to test how a photo looks before saving it permanently.

## Free Deployment Options

- **GitHub Pages:** Push this folder to a GitHub repository → *Settings → Pages → Deploy from branch `main`*.
- **Netlify Drop:** Drag and drop the `Portfolio` folder onto [app.netlify.com/drop](https://app.netlify.com/drop).
- **Render / Vercel:** Deploy as a Static Site with no build command and publish directory `.`.
