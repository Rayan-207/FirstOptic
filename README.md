# First Optic website

Plain ES modules, no build step. Run `node serve.mjs`, then open http://localhost:3000. No install needed. Online, serve the folder over HTTPS (the camera needs HTTPS or localhost).

| File | Purpose |
|---|---|
| `index.html` | Shell, SEO data for the three stores |
| `styles.css` | All styling; `--tint` (the lens colour) is the only accent |
| `js/app.js` | Pages, scroll opening, catalogue, product viewer, bag, booking |
| `js/data.js` | **Products, prices, stores. Edit this first.** |
| `js/i18n.js` | French, Arabic, English copy |
| `js/outline.js` | Frame shapes from real measurements (mm) |
| `js/frames3d.js` | Three.js models, materials, studio lighting |
| `js/tryon.js` | Camera, face tracking, frame placement, face-shape estimate |

## This is the test version
Prices, models and stock are samples. For the real launch, set `TEST = false` in `js/data.js` (it marks WhatsApp messages as tests) and remove the `noindex` line in `index.html`.

## Windows shortcuts
`deploy.bat` puts the site on Vercel. `share.bat` gives a temporary link to the copy on your PC. `push.bat` sends changes to GitHub.

## Replace the sample catalogue
Each product in `data.js` takes `w, h, bridge, temple` (printed inside the temple arm, e.g. 52-20-145), a `shape`, and its colours. The 3D model, drawing and try-on follow from those.
Add `brand: 'Name'` to make a brand searchable.

## Use a scanned 3D model
Add `glb: 'models/name.glb'` to a product. Units in millimetres, bridge at 0,0,0, front facing +Z. Name meshes `frame…` and `lens…` so colours can change. Keep each file under about 1 MB. If it fails to load, the generated model is used.

## Try-on engine
MediaPipe Face Landmarker loads first. If the page may not download it, clmtrackr takes over. To avoid outside servers, host the MediaPipe files yourself and change the paths at the top of `tryon.js`.

## Moving to Next.js
`data.js`, `outline.js`, `frames3d.js` and `tryon.js` do not depend on the page and move over as they are; `app.js` becomes the routes and components. Do this when you add a database, since product pages then get their own URLs for search engines.
