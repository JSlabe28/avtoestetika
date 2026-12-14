# Avto Estetika: agent instructions

Static site for a car detailing business in Žiri. Plain HTML, CSS and JavaScript, no build step.
The goal is bookings: look professional, stay minimal, load fast.

| File | What it holds |
|---|---|
| `index.html` | Hero slider, services, price list, booking form |
| `galerija.html` | Before/after sliders, photo grid, filters, enlarged view |
| `slog.css` | All styling, both themes |
| `skripta.js` | Theme switch, sliders, form, gallery |
| `linija.js` | The logo line that draws itself on the home page |
| `slike/`, `pisave/` | Prepared photos, fonts |

Preview with `python3 -m http.server 8000 --bind 127.0.0.1`. A push to `main` publishes the site.

## Adding pictures

Never copy a phone photo straight into `slike/`. Originals are 2–7 MB and can contain the location
where they were taken. Export resized copies without metadata and keep the originals outside the repo.

### A photo for the gallery grid

1. Use a portrait photo at least 1400 px wide. The grid crops it to 4:5 from the centre, so the
   subject must not sit at the edge.
2. Pick the next free name: `zunanjost-N` (exterior) or `notranjost-N` (interior).
3. Export widths 400, 540, 700 and 1400, each as AVIF and WebP. With ImageMagick, from the repo root:

   ```sh
   for w in 400 540 700 1400; do
     magick original.jpg -auto-orient -resize ${w}x -strip -quality 58 slike/zunanjost-5-$w.avif
     magick original.jpg -auto-orient -resize ${w}x -strip -quality 78 slike/zunanjost-5-$w.webp
   done
   ```

   Expect about 10–60 KB for the 400 and 540 AVIF files and under 450 KB for the 1400 one.
4. In `galerija.html`, copy a whole `<button>` inside `<div class="mreza">` and change:
   - the file name in `data-velika` and in every `src` and `srcset`
   - `data-vrsta-dela`: `zunanjost` or `notranjost`. It must match a `data-filter` value, or the
     filter will not find the photo.
   - `height`, if the photo is not 3:4 (700 × height ÷ width of the original)
   - `alt`
5. Alternate exterior and interior, and prefer multiples of three so the last desktop row is full.

### A before/after pair for a slider

Both photos must show the same part from roughly the same spot. The headlight has to sit in exactly the
same place in both, so cropping alone is not enough: warp "before" onto "after". Change only the
framing. Never retouch or relight either photo, the comparison has to be honest.

1. Mark at least 6 matching points in both photos around the headlight: the tip, the corners, the
   centres of the reflectors.
2. Compute a homography from them and warp "before" into the frame of "after" (for example with
   OpenCV, in a temporary script outside the repo). Refine on edges, not on brightness, because the
   lens looks different in the two photos.
3. Check the result in a checkerboard of both images. The headlight outline must run unbroken across
   the squares. The background may differ. Automatic refinement can go wrong, so always look.
4. Crop both with the same 3:2 rectangle, with the headlight nearly filling it. Check all four edges and
   corners of "before" for black slivers left by the warp.
5. Export widths 840 and 1680 as AVIF and WebP, with the quality values above:
   `zaromet-N-prej-840.avif`, `zaromet-N-potem-840.avif` and so on.
6. In `galerija.html`, copy a whole `<figure>` inside `<div class="primerjave">` and replace
   `zaromet-1` with the new name in every path. Leave the rest of the slider markup as it is.

Dragging left shows *Prej*, dragging right shows *Potem*. Keep it that way everywhere.

### Replacing the hero pair

`linija.js` traces the headlight in `zaromet-1`. If that pair changes, the points in `ZAROMET` must be
measured again on the new 1680 × 1120 "after" image: start and end at the same tip, go clockwise.

### Naming and alt text

- File names: lowercase, no č/š/ž, no spaces.
- **Never name the car make or model** in file names, captions or alt text. Earlier names were wrong.
- Alt text is Slovenian and says what is visible: "Notranjost vozila po čiščenju". In the enlarged
  view it is also the caption.

## Styling

The look is dark navy, one strong blue, real photos and a lot of space. The slider and the logo line
are the two memorable elements. Keep everything else quiet.

**Colour.** Use the variables at the top of `slog.css`, not raw hex values. The only exception is white
and pale blue on top of photos, blue areas and the footer, which look the same in both themes. Dark is the
default (`:root`), light is `:root[data-tema="svetla"]`. A new variable needs a value in both.

| Variable | Use |
|---|---|
| `--ozadje`, `--dvignjeno` | Page background, alternate section background |
| `--besedilo`, `--tiho` | Main text, secondary text |
| `--poudarek` | Links, prices, logo, focus ring |
| `--gumb`, `--gumb-lebdi` | Button fill, hover |
| `--blok` | Large blue areas (hero, gallery call to action) |
| `--crta`, `--obroba` | Dividers, borders of controls |
| `--napaka` | Form errors |
| `--modra`, `--crnilo` | Controls on top of photos or blue areas, the same in both themes |

**Type.** Archivo only, self-hosted. Headings use width 118% and weight 650, body 100% and 400. The
font files hold only weights 400–650, widths 100–118% and Latin characters; anything else falls back.

**Spacing and shape.** Sections use `.razdelek` with `.ovoj` inside, which sets the side margins
(`--rob`) and vertical rhythm (`--razmik`). Corners: 4px for photos, 6px for controls. No shadows,
no gradients, no rounded card boxes.

**Components.** Reuse `.gumb`, `.gumb-bel` (on blue), `.gumb-obroba`, `.povezava`, `.uvod`, `.paket`.
Class names are Slovenian without č/š/ž.

**Motion.** Only the slider intro and the logo line move by themselves. No fade-ins on scroll.
Everything must also work with `prefers-reduced-motion`.

**Responsive.** Breakpoints: 60rem (one column) and 40rem (phone). Tap targets at least 44px high.

**The logo line.** `linija.js` measures the page, so it follows content changes. It relies on
`.vstop`, `.friz`, `.paketi` and `.avto-linija`; do not rename or remove them. The line runs in the side
margins, so keep text out of them.

## Text

Slovenian, sentence case. Prices, packages, contact details and wording come from the owner: do not
reword or add claims, reviews or guarantees without asking. A price appears in three places in
`index.html`: the package, its `data-storitev`, and the matching `<option>`. The last two must be
identical or choosing a package will not fill in the form.

## Before you finish

- Check both pages at 390px and 1440px, in both themes. Nothing scrolls sideways and the line
  touches no text.
- Drag the slider, try each filter, open a photo.
- Do not send the booking form: it reaches the owner's real inbox.
- Commit as `type(scope): text`, lowercase, for example `feat(gallery): add two interior photos`.
