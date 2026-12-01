# Fifty-Two: iPhone, Android and web app

The React Native (Expo) version of the Fifty-Two café site. One codebase builds the iPhone app, the Android app and a website.
The original single-file website lives one folder up (`../index.html`); its brief, brand rules and the facts to verify are in `../CLAUDE.md`.

## Run it

```bash
cd mobile
npm install
npx expo start          # then press w for web, or scan the QR code with the Expo Go app on your phone
```

- **On your phone:** install **Expo Go** (App Store / Play Store), make sure the phone and computer are on the same Wi-Fi, and scan the QR code.
- **Web build:** `npx expo export --platform web` writes a static site to `dist/`. Any static host works (Netlify, Vercel, S3 + CloudFront). It is a single-page app, so the host must serve `index.html` for unknown paths.
- **Live site (GitHub Pages):** `bash tools/deploy-pages.sh` builds the web app and publishes it to https://sreenatgh4757.github.io/fifty-two-website/ (about a minute after the push).
- **Store builds:** `npx eas-cli@latest build` (needs an Expo account and Apple / Google developer accounts).

## Checks

```bash
npx tsc --noEmit                   # types
npx expo lint                      # lint (includes React Compiler rules)
npx expo export --platform web && node tools/smoke-web.mjs   # 18 end-to-end checks in Chrome at iPhone 14 size
```

## How it's put together

| Path | What it is |
|---|---|
| `src/app/(tabs)/` | Home, Menu, Order and Find us tabs. The Story tab opens `/story` full screen |
| `src/app/item/[id].tsx` | Item sheet: a native sheet on iOS/Android, a bottom panel over a backdrop on web (Esc closes it) |
| `src/app/story.tsx` | 3D "bean to cup" story: scroll drives captions on the native thread and the 3D scene |
| `src/story/scene.ts` | The three.js scene, ported from the website. `StoryCanvas.tsx` (expo-gl) and `StoryCanvas.web.tsx` (canvas) host it |
| `src/data/menu.ts` | Categories, items, prices, shop details. **Prices, hours and phone need owner verification** |
| `src/lib/hours.ts` | Opening hours and the live "Open now" status, in UK time on any phone |
| `src/store/order.ts` | The order list (zustand, saved on the device). Stale saved data is cleaned on load |
| `src/theme.ts` | Brand tokens: colours, Poppins type scale, spacing, radii |
| `assets/illustrations`, `assets/story`, `assets/images` | Baked from the website by `npm run bake`. Re-run after changing an SVG in `../index.html` or a texture in `tools/story-textures.js` |
| `assets/photos` | The owner's photos and clip, copied from `../img` by the bake |

No payment is taken: the Order screen is a list to show at the counter.

## Known limits

- The 3D story is verified in Chrome. On iOS/Android it runs on expo-gl with simpler lighting; **test it on a real phone** (especially a mid-range Android) before launch, and lower `BEANS` in `src/story/scene.ts` if it stutters. If WebGL fails, the screen falls back to the cup photo.
- Food illustrations are drawings. Replace them with real photos when the owner supplies them (see `src/components/Illustration.tsx`).
