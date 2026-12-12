# KRIZTLE — Biodegradable Bottle Launching Ceremony · Digital Invitation

A single-page digital invitation for **KRIZTLE Universe LLP — PLA 1000 ML Launching Ceremony,
Monday 14 December 2026, 12:00 PM IST**. Pure HTML5, CSS3 and vanilla JavaScript. No framework, no
build step, no npm. Open `index.html` in a browser, or upload the folder to any static host.

```
kriztle-invitation/
├── index.html      markup, SEO + Open Graph tags
├── style.css       21 commented sections (fonts → reduced-motion)
├── script.js       CONFIG object at the top, then one function per feature
├── README.md
└── assets/
    ├── branding/    kriztle-logo-white.svg / -emerald.svg / -original.svg, zero-micro-plastic-badge.svg, spring-of-silent-valley.svg, favicon.png
    ├── products/    bottle-500ml, bottle-1000ml, four-bottle-showcase  (.webp + .png fallback)
    ├── backgrounds/ main-leaf-background, programme-background, cinematic-forest, product-podium (.webp)
    ├── guests/      inauguration-guest.png, launching-guest.png
    ├── venue/       venue-qr.png
    ├── audio/       background-music.mp3  (96 kbps, ~1.4 MB, loops)
    ├── og/          og-image.jpg  (1200 × 630)
    └── video/       PLACE-VIDEO-HERE.txt   ← drop opening-video.mp4 here
```

---

## 1. Things you must do before sharing

| # | Task | Why |
|---|------|-----|
| 1 | **Add the opening film** as `assets/video/opening-video.mp4` | It was not among the files received, so the invitation currently opens straight on the hero. Nothing else needs changing: the site detects the file. See `assets/video/PLACE-VIDEO-HERE.txt`. |
| 2 | ~~Replace `https://YOUR-DOMAIN.example`~~ **Done: set to `https://kriztle.vercel.app/`** (if the address changes, update it in `index.html` and `CONFIG.siteUrl`) | WhatsApp and social crawlers require an *absolute* URL for the preview image. |
| 3 | *(Optional)* set `siteUrl` in `CONFIG` (`script.js`) | Otherwise the share message uses whatever address the page is opened at, which is correct once deployed. |
| 4 | **Check the Get Directions link** (see §3) | The QR code leads to a short link; its Google Maps destination could not be verified from here. |

One-line replacement for step 2 (run inside the folder):

```bash
# macOS
sed -i '' 's#https://YOUR-DOMAIN.example#https://your-real-address.com#g' index.html
# Linux / Git Bash
sed -i 's#https://YOUR-DOMAIN.example#https://your-real-address.com#g' index.html
```

Then confirm the preview with a WhatsApp/Facebook debugger. WhatsApp caches link previews, so if you
change the image later, share the link with a harmless suffix such as `?v=2`.

---

## 2. Verified against the original invitation PDF

The PDF is flattened artwork (no text layer), so every word was read from the page images and
cross-checked at full resolution.

| Item | Source of truth |
|------|-----------------|
| Event | **Biodegradable Bottle Launching Ceremony** · PLA 1000 ML |
| Date / time | 14 December 2026, Monday · 12:00 PM |
| Venue | KRIZTLE Universe LLP, Company Compound |
| Programme order | Welcome Address → Presidential Address → Inauguration → Biodegradable Proof Creation Launching → Keynote Address → Felicitations (7 names) → Vote of Thanks (updated 12 Dec from the revised programme image) |
| Contacts | +91 8921042849 · +91 9947777140 · corporateenquiry@kriztle.in · kriztle.in |

### Discrepancies and judgement calls (please review)

1. **Opening video not supplied.** Only the PDF, five images and the brief arrived. No `opening-video.mp4`,
   first/last frames, separate logo file, "cinematic forest", "programme background" or the
   droplet/leaf/splash/mist decorations.
2. **Logos** are now the official vector files you supplied, converted losslessly to SVG: the wordmark
   (original navy, plus white and emerald single-colour versions for dark and ivory sections), the
   "Zero Micro Plastic · 100% Biodegradable" badge and the "Spring of Silent Valley" mark. The wordmark
   already contains "DRINK NATURE", so the tagline is not repeated as separate text.
3. **Backgrounds**: `main-leaf-background` and `programme-background` are cropped from the PDF's own leaf
   artwork; `cinematic-forest` is your "Dew-Kissed Leaves in Sunlight" image; `product-podium` is your
   podium image. The separate decoration assets were not supplied, so none are used.
4. **Guest portraits** are the original photographs cropped from the PDF, unaltered. The heads overlap
   the PDF's rounded card, so each is shown on a deep-emerald plate with a thin gold frame.
5. **Wording kept as printed** (including `eco friendly`, the capital `M` in `Marking`, `Patterkulam`,
   `District Industries Center`). Only stray spaces before punctuation (`Tomorrow !`, `bottle ,`) and a
   double space (`Councillor  Narukara`) were tidied. Edit `index.html` if the printer's text should change.
6. **"First time in India"** appears on the PDF cover (printed `india`); it is shown capitalised in the
   product section. Remove that line if the claim is not cleared for use.
7. **"YOU ARE CORDIALLY INVITED"** (hero) comes from your brief, not the PDF. The PDF's own wording,
   *"Cordially Invite you to the"*, is used in the invitation section.
8. **"IST"** after 12:00 PM comes from your brief; the PDF prints only "12:00 PM".
9. **Product labels**: the brief names the bottles "500 ML" and "1000 ML"; that mapping was followed
   (square bottle = 500 ML, wave bottle = 1000 ML). The only environmental wording shown is what is
   printed on the bottle label and the invitation. No certifications or guarantees were added.
10. **Address**: the PDF gives only "Company Compound", so no street address, coordinates or map
    preview were invented.

---

### Revised programme (12 December)

The programme was replaced with the new order supplied on 12 Dec. Please confirm one line: the fourth entry
reads **"Biodegradable Proof Creation Launching"** in the revised image; it is shown exactly as printed, but
"Proof" may be a typo (for example "Product"). Edit it in `index.html` (two places: guest section and
timeline). The earlier "Presidential Address" portrait (Adv. M. Rahmathulla) now carries that entry's title,
and Shri. Shanavas M (Presidential Address) has no portrait in the files received.

---

## 3. Venue QR code and directions

The QR code on page 3 of the PDF decodes to:

```
https://scan.page/glHkS7
```

This is a short link from a QR-hosting service. The environment used to build this site could not
open it, so it was **not confirmed that it ends at a Google Maps pin**. The *Get Directions* buttons
open exactly that link in a new tab, which is what the printed QR does.

To make it open Google Maps directly, scan the QR with a phone, copy the Maps address it lands on, and
paste it into `CONFIG.venue.directionsUrl` in `script.js`. Set it to `''` to disable the buttons
(they then show as disabled). A map preview is deliberately not included until a location is verified.

---

## 4. Opening film

* Autoplays muted with `playsinline`, never loops, plays **once per browser session**
  (`sessionStorage` key `kriztle-intro-seen`).
* Locks page scroll while playing, offers **Skip Intro** and a **sound toggle**, fades into the hero.
* Dismisses itself automatically if the file is missing, cannot load, or autoplay is blocked.
* Skipped entirely for visitors who prefer reduced motion, and when the link has a `#section` anchor.
* Shape handling: the film is shown whole (`contain`, never distorted); if its shape is within 12% of the
  screen's it fills the screen (`cover`).
* **To replay while testing:** open `index.html?intro=1`.

---

## 4b. Background music

The music **starts automatically**, as early as browsers allow. Browsers refuse sound until the guest has
touched the page, so the site tries on load and, if refused, starts on the guest's **first tap, click or key
press** (scrolling alone does not count). It waits for the opening film to finish so the two never overlap.
A round button at the bottom-left pauses or resumes it; if a guest pauses it, it stays off for that visit.
It fades in and out, loops, and pauses when the tab is hidden.
Volume and fade length are in `CONFIG.music`. Replace `assets/audio/background-music.mp3` to change the track.

**Licence:** the file came from a "royalty free" video-download source. Please confirm its licence and
whether it requires credit before the public launch.

---

## 5. Where to change things

Everything editable is in the `CONFIG` object at the top of `script.js`: event title, date/time zone,
venue, directions URL, site URL, contact details, share message, opening-video settings.

Colours are CSS variables in `:root` (`style.css`). Three derived tones exist only so small text stays
readable on ivory: `--gold-ink`, `--gold-line`, `--green-ink`. The brand gold itself is too light for
small text on ivory.

| Feature | Function in `script.js` |
|---|---|
| Opening film | `initOpeningVideo()`, `closeOpeningVideo()` |
| Countdown to `2026-12-14T12:00:00+05:30` | `initCountdown()` |
| Reveal animations | `initScrollAnimations()` |
| Header after hero, section highlight | `initNavigation()` |
| Gold progress line | `initScrollProgress()` |
| Forest parallax | `initParallax()` |
| `.ics` file (no end time, as none is published) | `downloadCalendarEvent()` |
| Native share → WhatsApp / copy fallback | `shareInvitation()`, `copyInvitationLink()` |

---

## 6. Deploying (static hosting)

The folder is the whole site. There is nothing to build.

* **Netlify:** app.netlify.com/drop → drag the `kriztle-invitation` folder in. Done.
* **Vercel:** `npm i -g vercel`, then run `vercel --prod` inside the folder (framework: "Other", no build command).
* **Cloudflare Pages:** Create project → *Direct upload* → upload the folder.
* **GitHub Pages:** push the folder to a repository → *Settings → Pages* → deploy from branch, root `/`.
* **Render:** New → *Static Site*, publish directory `.`, build command empty.
* **Any web server / cPanel:** upload the contents into `public_html` (or a sub-folder).

HTTPS is required for the Web Share API and one-tap link copying; every host above provides it.
After deploying, redo step 2 of §1, then open the link on a phone and test: opening film, countdown,
Add to Calendar, Share, Get Directions, and the phone/email links.

---

## 7. Compatibility and accessibility notes

* Mobile-first, tested without horizontal overflow from 320 px to 1920 px. Touch targets are at least 44 px; safe-area insets are respected.
* Content stays visible with JavaScript disabled (the countdown and opening film simply do not appear).
* `prefers-reduced-motion`: no intro film, no parallax, no reveal transitions.
* Semantic landmarks, skip link, visible keyboard focus, focus-trapped share dialog, polite live-region notifications, minute-by-minute (not per-second) countdown announcements for screen readers.
* Fonts (Cormorant Garamond, Manrope) load from Google Fonts with `display=swap`; if blocked, elegant serif/sans fallbacks are used.
* A missing `opening-video.mp4` shows as one 404 in the browser console until the file is added; that is the only console message.
