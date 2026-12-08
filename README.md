# Wei Zheng: 3D portfolio

Personal portfolio for **Wei Zheng, P.Eng.**, a senior software engineer who builds mobile apps and works on the Android platform underneath them (AOSP/BSP, bootloaders, BLE, GNSS data and cloud services).

![Hero at 1440 px](screenshots-review/hero-desktop.jpg)

## Concept: apps on the Android platform

A soft-clay 3D diorama in a pastel studio:

- **Centre:** a rounded, procedural smartphone standing on a stack of five cream slabs, the Android platform stack. Top to bottom: **Apps, Framework, System services / HAL, Linux kernel, Bootloader** (labels are crisp 3D text in Space Grotesk). Gentle green pulses rise through the layers into the phone.
- **Around the phone:** a few floating app cards and icons that drift with the pointer.
- **Wei's character** (a stylized 3D illustration holding an open laptop) stands beside the stack. A green dashed signal runs from his laptop screen to the phone, as if deploying to the device.
- **Overhead:** a small satellite on an orbit ring sends an orange dashed downlink to the phone (GNSS data).
- **Scroll:** the camera travels from the stack up toward the orbit.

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

### GitHub Pages
- Pages serves project sites from `https://<user>.github.io/<repo>/`, so the asset paths need a base. Either:
  - set `base: '/wei-portfolio/'` in `vite.config.ts` (match the repo name), or
  - build with `npx vite build --base=/wei-portfolio/`.
- If the site is served from a user/organization page (`<user>.github.io`) or a custom domain, keep the default `base: '/'`.
- Publish the `dist/` folder (for example with the official GitHub Actions "Deploy static site to Pages" workflow, or `npx gh-pages -d dist`). Not enabled here.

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
