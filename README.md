# SKYBLUE

## 1. Project Overview

SKYBLUE is a single-page static landing page for SKYBLUE, an independent football-casual clothing label based in Bandung, Indonesia. The page presents a cinematic brand film, selected products, brand culture, a lookbook gallery, and links to the label's social media and marketplace accounts.

## 2. Project Purpose

This project is an unofficial landing page concept built for demonstration and portfolio purposes. It is intended for presentation and publication through GitHub and Vercel, not as an official brand website or store. See [Disclaimer](#10-disclaimer).

## 3. Features

- Sticky six-scene brand film with one-scene-per-gesture navigation for wheel, touch, keyboard, and scrollbar input.
- Responsive film source: horizontal MP4 for landscape viewports and vertical MP4 for portrait viewports, with poster images and a fallback download link.
- Selected Pieces carousel with accessible product preview dialogs and Tokopedia product links.
- Brand culture photo collage with internal hash navigation.
- Lookbook lightbox with previous/next controls and keyboard support.
- Responsive desktop navigation, mobile menu dialog, and grouped footer with marketplace and contact information.
- Self-hosted fonts, optimized WebP imagery, and local video assets with no third-party runtime dependencies.
- Skip link, keyboard-accessible controls, focus return for dialogs, and `prefers-reduced-motion` support.

## 4. Tech Stack

- HTML5 semantic markup (`index.html`)
- CSS3 with custom properties, responsive layouts, and reduced-motion rules (`styles.css`)
- Vanilla JavaScript (`main.js`)
- Node.js built-in HTTP server for local development (`dev.mjs`)
- No frontend framework, CSS framework, bundler, transpiler, or runtime dependencies
- npm is used only to run the `dev` and `start` scripts; there is no install step
- Static hosting target: Vercel
- Assets: WebP images, MP4 video, PNG/ICO icons, and WOFF2 fonts

## 5. Project Structure

```text
.
├── index.html            # Single-page markup and dialog elements
├── styles.css            # Layout, typography, responsive and motion styles
├── main.js               # Preloader, brand story, carousel, dialogs, lightbox
├── assets/               # Logos, posters, product/editorial images, videos, icons
├── fonts/                # Self-hosted WOFF2 font files
├── dev.mjs               # Local static server with Range support for video
├── package.json          # npm scripts only; no dependencies
├── vercel.json           # Static Vercel config and security headers
├── .vercelignore         # Excludes local docs/tooling from hosted output
├── .gitignore            # Excludes secrets, logs, and local tooling from Git
└── README.md             # Project documentation
```

## 6. Installation

Requirements:

- Node.js 20.11 or newer for `dev.mjs` (`import.meta.dirname`)
- Optional: Python 3 for a quick static preview

There are no npm dependencies to install. After cloning the repository, no `npm install` step is required.

```bash
git clone <repository-url>
cd <repository-folder>
node --version
```

## 7. Local Development

Start the local static server with Range support so the MP4 video can seek:

```bash
npm run dev
```

Open <http://localhost:3000>. `npm start` runs the same command.

Use another port with:

```bash
PORT=8080 npm run dev
```

Alternative without npm:

```bash
node dev.mjs
```

`dev.mjs` serves the project root, blocks dotfiles and `/backups/`, and returns `404` for missing files. No environment variables are required. A simple Python fallback (`python3 -m http.server 3000`) can serve the page, but Range requests used for video seeking depend on the dev server.

## 8. Production Build

This is a static site with no build step, bundler, or compilation output.

- `package.json` intentionally has no `build` script; only `dev` and `start` exist.
- The deployable site is `index.html`, `styles.css`, `main.js`, `assets/`, and `fonts/`.
- `vercel.json` disables install and build commands and serves the project root (`.`) as the output directory.
- No generated `dist/` directory is needed.
- Optional syntax check before publishing:

```bash
node --check main.js
node --check dev.mjs
```

## 9. Deployment Guide

Vercel reads the configuration in `vercel.json`:

- Framework preset: Other (`"framework": null`)
- Install command: skipped (`"installCommand": ""`)
- Build command: none (`"buildCommand": ""`)
- Output directory: `.` (`"outputDirectory": "."`)
- SPA rewrites: not needed; the site is a single `index.html` with hash anchors and has no client-side path routing
- Environment variables: none required
- Security headers: CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security` are set in `vercel.json`
- `.vercelignore` keeps local documentation, tooling, and the dev server out of the deployed static files

The CSP allows the one inline preloader-fail-safe script in `index.html` through its SHA-256 hash. If that inline script changes, update the `script-src` hash in `vercel.json`.

Deployment steps (after explicit approval to publish):

1. Create/push the GitHub repository.
2. Import the repository in Vercel as a new project.
3. Confirm the settings above match `vercel.json`.
4. Deploy a preview first, then promote to production only after verification.
5. After the final domain is known, update the relative `og:image` metadata to an absolute production URL for reliable social previews.

CLI alternative (not run automatically):

```bash
npx vercel        # preview deployment
npx vercel --prod # production deployment
```

No secrets or environment variables are needed for deployment.

## 10. Disclaimer

Disclaimer

This project is an unofficial landing page concept created for demonstration and portfolio purposes.

All photographs and video assets used in this project are sourced from the SKYBLUE social media account.

Brand stories, editorial narratives, descriptions, and other written content presented on this website are fictional and independently created for this concept. They should not be interpreted as official statements or verified information from SKYBLUE.

This project is not an official SKYBLUE website and does not claim affiliation, endorsement, or authorization from the brand.

All third-party assets and trademarks remain the property of their respective owners. Their inclusion does not imply ownership or transfer of rights.
