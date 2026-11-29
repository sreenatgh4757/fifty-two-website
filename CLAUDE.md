# Fifty-Two café website: project brief for Claude Code

Read this whole file before changing anything.

## 1. What this is

A **mobile-only, app-style website** for **Fifty-Two**, a café, bar and lounge at **52 St Swithun's Road, Bournemouth BH1 3RJ**. Its tagline is "coffee with character", and its coffee comes from **Bad Hand Coffee** (Shaka blend).

- The screen flow follows the big coffee and food apps:
  - **Starbucks:** home feed with a featured drink card, category menu, item detail, order, store.
  - **Swiggy / Zomato:** round category tiles, ADD button that turns into a − 1 + stepper, floating basket bar, veg markers, sticky category tabs, search.
- It keeps **Fifty-Two's own brand**. Do **not** copy Starbucks' green, siren logo or exact layouts.
- Design at **390 × 844** (iPhone 14). On bigger screens the app is a centred 480px column.
- One static page: `index.html` plus `img/`. No build step, no framework.
- **`mobile/`** holds the React Native (Expo) version: iPhone, Android and web from one codebase, same brand, data and 3D story. See `mobile/README.md`. Menu data, hours and shop facts are duplicated in `mobile/src/data/menu.ts` and `mobile/src/lib/hours.ts`: change both when the owner confirms them.

## 2. Run it locally

ES modules and the import map don't load from `file://`, so serve over http:

- VS Code **Live Server** extension: right-click `index.html`, then **Open with Live Server**. Or:
- `npx serve .`, or `python3 -m http.server 8080`
- Test in Chrome DevTools device mode (iPhone 14). For a real phone, open `http://<computer-LAN-IP>:8080` on the same Wi-Fi.

## 3. Hard rules

1. **Mobile only.** Everything must work at 390px wide, with no sideways page scroll and tap targets of at least 44px.
2. **Font: Poppins** (400/500/600/700) for all UI. The only exceptions are two tiny font subsets used inside the 3D cup texture (Cormorant Garamond for "FIFTY-TWO" and Mrs Saint Delafield for "coffee with character"), because they reproduce the real printed cup.
3. **Don't invent facts.** Prices, hours, phone number and dietary labels come from the owner. Anything marked **VERIFY** (section 8) must be confirmed.
4. **Accessibility.** Text contrast of at least 4.5:1. Use real `<a>`, `<button>`, `<input>` and `<label>` elements. The sheet closes with Esc, the backdrop or a drag down, and returns focus. `prefers-reduced-motion` turns animations off.
5. **Performance.** Home must stay light. three.js is only downloaded when someone opens the Story tab (dynamic `import()`). Keep images as WebP at about 1100px wide or less.
6. **No fake ordering or payment.** The "Your order" screen is a list to show at the counter. The page says plainly that the website doesn't take payment. Only connect real online ordering if the owner asks.

## 4. Brand tokens (`:root` in index.html)

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#FFFFFF` | Screens |
| `--bg2` | `#F6F3EF` | Soft sections, search field, desktop surround |
| `--ink` | `#1D1613` | Main text |
| `--ink2` | `#5B524C` | Secondary text |
| `--ink3` | `#766C65` | Meta text (5:1 on white) |
| `--espresso` | `#24170F` | Dark hero and story cards (from the shop fascia) |
| `--copper` | `#A4572B` | Primary buttons, active tab, prices (white text 5.3:1) |
| `--copper-hi` | `#E7A97A` | Copper on dark backgrounds |
| `--tint` | `#F7EDE4` | Illustration tiles, chips |
| `--green` / `--green-bg` | `#1C7436` / `#E6F2E8` | V / VE badges, "Open now" |

- **Radius:** 28 / 22 / 16 / 12. **Shadow:** soft and warm (`--shadow`).
- **The "52" mark:** a circle with a handwritten 52, redrawn from the neon sign on the terrace. It is SVG symbol `#s-52` and is used in the header, the splash and the footer.

## 5. Screens and routing

Hash routes switch screens in place, using the View Transitions API where supported. Valid hashes:

- `#home`, `#menu`, `#order`, `#story`, `#visit`
- `#item-<id>`: opens the item sheet over the current screen

| Screen | id | Contents |
|---|---|---|
| Home | `#v-home` | Header with the 52 mark and live "Open now" status. Greeting by London time. Search button (jumps to the menu). Dark hero card with the 3D cup render (`img/cup.png`), floating plus steam. Round category tiles. Signature breakfast card. "Our picks" carousel with + buttons. "From bean to cup" card linking to the story. "Step inside" looping video (`img/inside.mp4`). Bad Hand Coffee card. "Inside Fifty-Two" photo carousel. Neon "Happy hour, every hour" card. Store card. Footer |
| Menu | `#v-menu` | Search, "Vegetarian & vegan" filter, sticky category tabs with a sliding indicator (scroll-spy), and sections rendered from data. Each row has an illustration tile and an ADD button that becomes a stepper |
| Item sheet | `#sheet` | Bottom sheet with a large illustration, name, price and description. "Add to your plate" extras for breakfast dishes. Quantity stepper and an "Add to order · £x" button. Drag down to close |
| Order | `#v-order` | Lines with extras, steppers, total, "Show this screen at the counter" note, clear order. Empty state |
| Story | `#v-story` | Full-screen dark 3D scroll story (bean → cup → lid → machine → espresso → milk → flat white). The tab bar hides here. A close button returns to Home |
| Find us | `#v-visit` | Shop-front photo, status, address with a copy button, Directions and Call buttons, hours with today highlighted, amenities, neon card, photo grid |

**Global elements:**
- **Tab bar:** Home, Menu, Order (with a badge), Story, Find us.
- **Basket bar:** a floating "N items · £x · View order" bar, hidden on the Order and Story screens.
- **Toast:** confirms each add.
- **Fly animation:** a copper dot flies from the tapped button to the Order tab.
- **Splash:** the 52 mark draws itself in about 1.3s.

## 6. How the code works

### Classic script

- **Data:** the `CATS` and `ITEMS` arrays hold id, cat, name, price, illustration, `diet` (`V`/`VE`), `tag` and `extras:true` (allows the "Add to your plate" add-ons). The add-ons are the `sides` items. `PICKS` lists the home carousel items. `HOURS` holds the opening hours (0 = Sunday).
- **Order state:** lines of `{key, id, extras[], qty, t}`, saved in `localStorage` under `f52-order` (wrapped in try/catch). `refresh()` repaints all ADD controls, badges and the basket bar.
- **Status:** worked out from `HOURS` using `Intl` in the Europe/London time zone, and refreshed every minute.
- **Routing:** `show(route)` keeps each screen's scroll position. `onHash()` handles `#item-*` sheets.
- **Menu scroll-spy:** `spy()` moves the tab indicator. `applyFilter()` handles search and the veg filter and hides empty sections and their tabs.
- **Story:** the classic script works out `F52.p` (0–1) from the scroll position of `#storyScroll` and fades captions (`.scap` with `data-a`/`data-b`), the big outline text, the progress rail and the ceiling backdrop.

### Module script (3D)

- `F52.startStory()` loads three.js 0.160.0 (jsDelivr, through the import map) the first time Story is opened.
- It builds:
  - the kraft cup with lid and sleeve texture,
  - 240 instanced beans,
  - a stainless and copper espresso machine,
  - the milk jug, streams and steam.
- It only renders while `F52.storyActive` is true.
- **Timeline:**

| What | Window |
|---|---|
| Beans form the cup | 0.12–0.27 |
| Cup appears | 0.245–0.30 |
| Cup spins | 0.30–0.43 |
| Lid off | 0.435–0.515 |
| Machine sweeps in | 0.49–0.58 |
| Espresso | 0.655–0.755 |
| Milk | 0.79–0.88 |
| Top-down latte art | to 1.0 |

- **Camera keyframes:** the `K` array.
- **Hooks for testing:** `F52.preview`, `F52.fixedTime`, `F52.manual`, `F52.renderNow()`, `F52.glReady`.

### Illustrations

The flat food and drink drawings are SVG `<symbol>`s at the top of the body:
- dishes: `i-plate-full`, `i-plate-veg`, `i-plate-vegan`, `i-benny`, `i-medi`, `i-avo`, `i-omelette`, `i-pancakes`, `i-frtoast`
- bakery: `i-croissant`, `i-painchoc`, `i-ciabatta`
- drinks: `i-espresso`, `i-americano`, `i-flatwhite`, `i-latte`, `i-cappuccino`, `i-mocha`, `i-iced-*`, `i-tea`
- `i-egg`

They are built from parts (`s-egg`, `s-bacon` and so on). **Replace them with real food photos** when the owner supplies them: change `ill()` to output an `<img>` for items that have a `photo` field.

## 7. Assets (`img/`)

| File | What it is |
|---|---|
| `cup.png` | 3D render of the Fifty-Two cup with no hand, transparent background |
| `inside.mp4` / `inside-poster.webp` | 7s portrait clip from the owner's video: approaching the shop and going through the door |
| `shopfront.webp` | Still from the owner's video: the shop front with copper FIFTY-TWO letters |
| `beans.webp` | Bad Hand Coffee Shaka bags on the counter |
| `venice.webp`, `interior.webp`, `ceiling.webp`, `bar.webp`, `bw.webp` | Inside the shop |
| `neon.webp` | Terrace with the 52 neon sign (a far car blurred) |
| `terrace.webp` | Covered terrace (cropped to remove the street and number plates) |

All photos are the owner's. Blur number plates and faces before adding new photos (see `tools/`).

## 8. Content facts and what needs checking

- **Address:** 52 St Swithun's Road, Bournemouth BH1 3RJ (confirmed by a food hygiene listing).
- **Coffee:** Bad Hand Coffee, Shaka blend (chocolate, orange, molasses). From the owner and the bag label.
- **Prices:** read from the menu board in the owner's video. **VERIFY all of them.** The mini ciabatta price was unreadable and shows "Ask in store".
- **Drink descriptions:** generic definitions (e.g. "Espresso with a thin layer of silky steamed milk"). The owner may want their own wording.
- **Hours:** Mon closed, Tue–Thu 9am–3pm, Fri–Sat 9am–9pm, Sun 9am–3pm. **VERIFY.** From a third-party listing; this drives the live "Open now" badge.
- **Phone:** 0330 016 0744. **VERIFY.** Also from a listing.
- **Dietary badges:** only Veggie Fifty-Two (V) and Vegan Fifty-Two (VE) are marked, because their names say so. Ask the owner before marking anything else.
- **Shop-front banners and chalkboard:** "Bar · Café · Lounge", "Music · WiFi · Fun", "All day breakfast", "Takeaway available", "Vegan & vegetarian options available", "Happy hour, every hour".

## 9. To-do list

1. Owner confirms prices, hours, phone and dietary labels.
2. Add the Instagram handle (possibly `cafefifty_two`: VERIFY) to Find us and the footer.
3. Real logo file: replace the `#s-52` mark and wordmark if the owner has an official version.
4. Real food and drink photos to replace the SVG illustrations.
5. SEO and sharing: Open Graph image, favicon / Apple touch icon, `CafeOrCoffeeShop` JSON-LD with address, hours and geo.
6. Optional real features, only if the owner wants them:
   - online ordering or payment (Square, Stripe, Toast and the like),
   - table booking,
   - a loyalty stamp card.
7. Test the 3D story on a mid-range Android. Lower `BEANS` if it's slow.
8. Deploy as a static site: AWS S3 + CloudFront (long cache for `img/`, short for `index.html`), or Netlify / GitHub Pages. Point the domain (cafefifty-two.com appears on listings: check who controls it).
