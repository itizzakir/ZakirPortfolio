# Md Zakir Hussain | Developer Portfolio

## Overview

Portfolio of Md Zakir Hussain, a Full Stack Java Developer. Built with React, Vite, GSAP (ScrollTrigger, SplitText), Lenis smooth scrolling, a small WebGL shader and EmailJS. Content lives in `src/constants/portfolio.js`.

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually:

```bash
http://localhost:5173
```

## Commands

```bash
npm run dev       # Start local development server
npm run build     # Create production build in dist/
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint
```

## Environment Variables

Create a `.env` file from `.env.example`:

```bash
VITE_EMAILJS_SERVICE_ID=
VITE_EMAILJS_TEMPLATE_ID=
VITE_EMAILJS_PUBLIC_KEY=
```

If EmailJS variables are not configured, the contact form gracefully falls back to opening the visitor's email client with a prefilled message.

## Deployment on Vercel

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Use these settings:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add the EmailJS environment variables if contact form delivery is required.
5. Deploy.

`vercel.json` is included with SPA rewrites and long-lived asset caching.

## Deployment on Render

This repository includes `render.yaml` for a static site deployment.

Manual Render settings:

- Service Type: `Static Site`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Rewrite Rule: `/*` to `/index.html`

Add the EmailJS environment variables in Render's environment settings if needed.

## Screenshots

Add screenshots after deployment:

```text
public/screenshots/hero.png
public/screenshots/projects.png
public/screenshots/contact.png
```

## Personal Links

- Portfolio: https://zakir-s-portfolio.vercel.app/
- GitHub: https://github.com/itizzakir
- LinkedIn: https://linkedin.com/in/itizzakir
- Email: itizzakir@gmail.com

## Notes

- The hero profile uses the public GitHub avatar URL for Md Zakir Hussain.
- Resume download currently points to `public/resume-md-zakir-hussain.html`, which can be replaced with a PDF at any time.
- The portfolio is configured as a single-page app with React Router DOM and deployment rewrites.
