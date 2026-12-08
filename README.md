# Wei Zheng: 3D portfolio

Personal portfolio for **Wei Zheng, P.Eng.**, a senior software engineer who builds mobile apps (native and React Native), works on the Android platform underneath them (AOSP/BSP), and builds the backend services, React web apps and DGNSS correction services that connect devices to satellite data.

![Hero at 1440 px](screenshots-review/hero-desktop.jpg)

## Concept: one DGNSS signal path through the whole stack

A soft-clay 3D diorama in a pastel studio that follows a correction signal from orbit to the screen:

- **Overhead:** a small satellite on an orbit ring sends an orange dashed downlink to a **GNSS ground reference station** (antenna dome on a tripod mast).
- **Backend:** the station feeds a compact **server node** with pulsing status lights, standing for backend services.
- **Clients:** the server streams correction data as animated dashed lines to a **smartphone** and to a floating **browser window** with a simple React-style web UI (the browser window is hidden on small phones to keep the scene clear).
- **The platform:** the phone stands on a stack of five cream slabs, the Android platform stack. Top to bottom: **Apps, Framework, System services / HAL, Linux kernel, Bootloader** (crisp 3D labels in Space Grotesk), with green pulses rising into the phone.
- **Wei's character** (a stylized 3D illustration holding an open laptop) stands beside the stack. A green dashed signal runs from his laptop to the phone, as if deploying a build to the device.
- **Scroll:** the camera travels from the stack up toward the orbit. Without WebGL, a static drawing of the same path is shown; with reduced motion, the scene stays still.

Palette: periwinkle background `#B3BFE9`, cream panels and slabs, navy text and phone, bold orange accents, green signal glow.

## Stack

- React 19, Vite, TypeScript, Tailwind CSS v4
- three.js via @react-three/fiber and @react-three/drei (procedural geometry, troika text labels through drei's `<Text>`)
- GSAP (hero intro, magnetic buttons, timeline trace)

All résumé content lives in one file, `src/data/resume.ts`.

## Run

```bash
npm install
npm run dev                        # http://localhost:5173
npm run build && npm run preview   # http://localhost:4173
node scripts/review.mjs            # screenshots + axe + overflow/keyboard checks -> screenshots-review/
```

`node scripts/review.mjs` needs Playwright's Chromium once: `npx playwright install chromium`. The build output is a static site in `dist/`.

## Deploy notes

The site is fully static; no server code is needed.

### Vercel
- Import the repo. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.

### Netlify
- New site from Git. Build command `npm run build`, publish directory `dist`.

### GitHub Pages (live)
**Live site: https://wzheng777.github.io/wei-portfolio/**

- Every push to `main` (and a manual run from the Actions tab) builds and deploys the site through `.github/workflows/deploy.yml`: `npm ci`, `npm run build`, then the official `upload-pages-artifact` and `deploy-pages` actions. Pages is set to the "GitHub Actions" build type.
- Pages serves project sites from `https://<user>.github.io/<repo>/`, so the build runs with `VITE_BASE=/wei-portfolio/`. `vite.config.ts` reads it as `base: process.env.VITE_BASE ?? '/'`, so local dev and hosts that serve from the root keep the default `/`.
- To build for Pages locally: `VITE_BASE=/wei-portfolio/ npm run build`.

### Your own Linux server (nginx)
```bash
npm ci && npm run build
sudo mkdir -p /var/www/wei-portfolio
sudo cp -r dist/* /var/www/wei-portfolio/
```
nginx server block:
```nginx
server {
    listen 80;
    server_name example.com;          # your domain
    root /var/www/wei-portfolio;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```
Then `sudo nginx -t && sudo systemctl reload nginx`. Add HTTPS with certbot if you have a domain.

## Accessibility and performance

- The 3D canvas is lazy-loaded after the hero text paints, with a styled loader, and is `aria-hidden`. Wei's character has alt text in the DOM.
- DPR is capped at 2; `PerformanceMonitor` and `AdaptiveDpr` lower it on slow devices.
- Without WebGL, a static SVG of the phone on the Android stack plus the laptop avatar is shown.
- `prefers-reduced-motion` renders a still scene (no pulses, orbit, tilt or scroll camera).
- Keyboard navigation with visible focus, skip link, 4.5:1 contrast, no horizontal scroll from 360 px.

## Credits

- Fonts: [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [Archivo](https://fonts.google.com/specimen/Archivo) (SIL Open Font License 1.1), self-hosted via @fontsource. The 3D labels use a static semibold instance of Space Grotesk (`src/assets/space-grotesk-semibold.ttf`).
- Libraries: React, three.js, @react-three/fiber, @react-three/drei (all MIT), GSAP (standard "no charge" license).
- 3D scene: procedural, no external models or textures.
- Avatar: stylized 3D character generated from Wei's photo; background removed with [rembg](https://github.com/danielgatis/rembg) (isnet-general-use). Source and cut-outs are in `avatar/`; the site uses `src/assets/wei-avatar.webp`.
- Design-system research: UI/UX Pro Max (`design-system/`).
