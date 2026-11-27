# Swayam's Birthday · Midnight Gold invitation

## Version A — interactive invitation
Open `index.html` in a browser (double-click works; no build step, no backend).

**Experience**
- Envelope intro with an art-deco liner, pulsing wax seal (click the seal or the button), slow light rays and drifting light.
- Opening sequence: seal presses and lifts, flap opens in 3D, card rises, gold bloom + confetti, then the invitation reveals line by line.
- Invitation card: laurel monogram crest, gold-leaf border with a travelling highlight, faint art-deco pattern, light sweep across the name, pointer-following sheen and 3D tilt (desktop), drifting sheen (phones).
- Three-depth gold particles with parallax and occasional star glints; tapping the card scatters gold star sparkles.

**Features**
- Live countdown to 2nd December, 4:00 PM (switches to "happening now" during the party and a thank-you afterwards).
- Add to Calendar: Google Calendar link, or an `.ics` file for Apple / Outlook (with a 2-hour reminder).
- Share sheet: type a guest's name to get a personalised link (`index.html?to=Aarav`) — their envelope reads "Specially for Aarav" and the card opens with "Dear Aarav,". Copy link, native Share on phones, and a poster download.
- Music toggle (off by default, never autoplays): a soft generated ambient piece with a chime when the seal breaks. No audio files.
- Respects `prefers-reduced-motion` (no sequence, confetti, shimmer or drifting).

**Notes**
- Share links only make sense once the site is hosted (locally they point at a file path).
- `vendor/` holds GSAP 3.12.5 and canvas-confetti 1.9.3 locally. Fonts (Cormorant Garamond + Montserrat) load from Google Fonts; offline they fall back to Georgia/system fonts. Icons are inlined Lucide SVGs (ISC licence).
- Test hooks: `?open` jumps to the invitation; `?open&ui=share` / `?open&ui=cal` opens a panel; `?still&t=1.5` freezes the opening at 1.5 s.

Deploy: drag the `swayam-invitation` folder into Netlify Drop (app.netlify.com/drop), or push it to GitHub Pages / Vercel as a static site.

## Version B — static poster
- `poster/swayam-birthday-poster.png` — 2160×2700 (4:5), for WhatsApp/Instagram.
- `poster/swayam-birthday-poster.pdf` — single page, vector text, for print.
- `poster/poster.html` is the source. To re-export after edits (Chrome):
  ```
  chrome --headless=new --window-size=1080,1350 --force-device-scale-factor=2 --screenshot=swayam-birthday-poster.png poster.html
  chrome --headless=new --no-pdf-header-footer --print-to-pdf=swayam-birthday-poster.pdf poster.html
  ```

Design ideas (envelope-open reveal, one-file content) were inspired by `waddle` and `Invitation-Template` (both MIT); no code was copied from them.
