# AutoVerse

The interactive automotive encyclopedia. Walk into a neon 3D garage, orbit 38 machines in cinematic 3D, tear each one down to its pistons, and settle rivalries head to head.

The experience is modeled on the garage screens of AAA racing games: a full-screen 3D stage with a game-style HUD (AV Index power rating, star class, per-car accent color, components dock) rendered as a real website.

## Stack

| Layer | Technology |
|---|---|
| UI | React 18 + TypeScript + Vite |
| 3D | React Three Fiber + `@react-three/drei` (Three.js) + postprocessing |
| Animation | Framer Motion (UI) + clock-based easing inside `useFrame` (3D) |
| State | Zustand (persisted to `localStorage`) |
| Styling | Tailwind CSS + design tokens in `src/index.css` |

## Running locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # serve the built dist/
```

Asset and QA tooling (headless Chrome via `playwright-core`, uses your installed Google Chrome):

```bash
npm run models:search                                   # rank CC-licensed Sketchfab models per car -> scripts/model-candidates.md
SKETCHFAB_TOKEN=x npm run models:fetch -- --all         # download + optimize + register real models
npm run model -- <input.glb> <car-id> ["Attribution"]   # manually optimize + register one model
npm run photos                                          # self-host remote thumbnails into public/photos/
npm run thumbs [-- --all | --ids a,b,c]                 # render garage cards into public/thumbs/
npm run registry                                        # build the global make/model registry (NHTSA vPIC)
node scripts/snap.mjs [--click "text"] [--scroll "#sel"] [routes...]  # visual smoke test -> .snaps/
```

`thumbs` and `snap` need the preview server running (`npm run build && npm run preview`).

## Routes

| Route | Description |
|---|---|
| `/` | Landing: 3D garage hero, brand marquee, filterable fleet grid |
| `/car/:id` | The garage: full-screen 3D stage with HUD, teardown, spec sheet |
| `/compare?a=<id>&b=<id>` | Twin 3D bays, performance duel, spec diff with winners |
| `/collection` | Hearted machines with aggregate stats |
| `/registry` | Every make and model on record (NHTSA vPIC), searchable |
| `/registry/:make/:model` | Generated garage page for any registry car |

Cars are deep-linkable. Arrow keys switch cars inside the garage; Escape reassembles a teardown; Cmd/Ctrl+K opens the command palette from anywhere.

## Architecture

```
src/
  lib/catalog.ts      # the data-access layer: queries, search scoring, accents, ratings
  lib/partIcons.ts    # part-name -> icon mapping
  lib/sound.ts        # WebAudio engine-rev / tick synthesis
  data/cars.ts        # the fleet: 38 cars, specs, recursive part trees
  store/index.ts      # persisted favorites / prefs + explode path
  components/
    layout/Shell.tsx        # nav + command palette host
    ui/                     # CommandPalette, CarCard, CarImage, CountUp
    3d/GarageStage.tsx      # the shared neon garage scene (walls, tubes, sign, floor)
    3d/CarModel.tsx         # GLB loading, per-part regrouping, explode animation
    3d/StageBoundary.tsx    # error boundary: a bad model degrades, never blanks the app
  pages/                    # Landing, CarDetail, Compare, Collection
scripts/
  optimize-model.mjs  # GLB compression pipeline (npm run model)
  fetch-photos.mjs    # thumbnail self-hosting (npm run photos)
  render-thumbs.mjs   # garage-render cards (npm run thumbs)
  snap.mjs            # headless-Chrome visual smoke test
public/
  photos/   # self-hosted car photography (22 cars)
  thumbs/   # rendered garage cards (16 cars)
  models/   # optimized real GLBs (populated by npm run model)
```

Pages never import `cars` directly; everything goes through `lib/catalog.ts` so the catalog can be swapped for a real HTTP API without touching components.

### Per-car accent

`carAccent(id)` lifts each car's paint color (`CAR_PAINT`) into a display-safe range and drives the whole garage: neon ring, rim light, sign, HUD highlights (via the `--car-accent` CSS variable). Near-greyscale paints fall back to the brand volt (`#D8FF3D`).

### Ratings

`avIndex(car)` folds the four performance scores into a 0-999 game-style power rating; `starRating(car)` derives the 1-5 star class. Both appear on fleet cards and in the garage HUD.

## Adding a car

Add an entry to the `cars` array in `src/data/cars.ts` following the `Car` type, then add its paint color to `CAR_PAINT` in `src/lib/catalog.ts`. Every car needs 4+ top-level parts; give the engine part `children` so the teardown drill-down works (Engine -> Engine Block -> Pistons).

If a part's `meshNames` do not match the GLB, meshes are distributed round-robin so the app never crashes on a bad mapping.

## 3D models: the real-model pipeline

Cars without a curated model share the three.js sample Ferrari GLB, differentiated by `CAR_PAINT`. Landing a real model per car is a three-step loop:

1. **Curate.** Find the car on Sketchfab with the downloadable + CC-license filters and download the GLB. Hand-pick for quality; note the author for attribution (CC-BY requires it).
2. **Optimize and register.**
   ```bash
   npm run model -- ~/Downloads/sf90.glb ferrari-sf90 "Model by AuthorName (CC-BY 4.0)"
   ```
   This compresses the GLB (draco geometry, webp textures, 2048px cap; typically 60-120 MB down to 4-15 MB), writes `public/models/ferrari-sf90.glb`, and prints the entry to paste into `src/data/models.json`. The manifest supports `rotationY` (radians, if the model faces the wrong way) and `keepPaint` (repaint the body with `CAR_PAINT` anyway).
3. **Re-render its thumbnail.** `npm run build && npm run preview`, then `npm run thumbs` renders garage thumbnails for every car in `models.json`.

Attribution from the manifest appears in the garage HUD automatically. Do not use game-ripped models; they are unlicensed.

### Teardown anatomy

Real exterior models have no engine internals, so when an ICE engine or gearbox part is torn down, the stage swaps the placeholder chunk for a real engineering model (Khronos 2CylinderEngine / GearboxAssy) floating inside the sub-part label ring.

## Thumbnails

`src/data/thumbs.json` is a generated manifest mapping car id to a local image; it always wins over the remote `thumbnail` URL in `cars.ts`, and garage renders win over photos.

- `npm run photos` downloads every still-alive remote photo into `public/photos/` at 800px so hotlink rot cannot break the grid.
- `npm run thumbs` renders cards from the garage itself (consistent front 3/4 angle, lighting, per-car accent) into `public/thumbs/` via headless Chrome. Flags: `--all`, `--ids a,b,c`. Requires the preview server running.
- Anything with neither gets the branded `CarImage` fallback tile.

Current coverage: all 38 cars (22 self-hosted photos + 16 garage renders).

Rebuild after either script so the updated manifest is bundled.

## The registry (every car on record)

The fleet is the curated tier; the registry is total coverage. `npm run registry`
pulls every make on record from the free NHTSA vPIC API (12k+ makes), keeps the
ones with model lists, and emits static chunks into `public/registry/`. The
`/registry` route searches all of it ("ferrari 488", "lada", "peugeot"); any
model opens a generated garage page with a deterministic paint colour and a
placeholder silhouette. If a registry car matches a curated fleet car, the page
links straight into its full garage. Promoting a registry car = adding it to
`src/data/cars.ts` and running the model pipeline.

Raw API responses cache in `.registry-cache/` (gitignored), so reruns are
incremental.

## Known limitations

- The explode mapping for placeholder-model cars distributes meshes round-robin, so exploded geometry is symbolic until that car's real model (and a curated `meshNames` mapping) lands.
- Sketchfab embed cars (`sketchfabId` set) use an iframe viewer: no garage environment, accent lighting, or teardown. Prefer the download pipeline above.

## localStorage

| Key | Contents |
|---|---|
| `autoverse-storage` | favorites, recent searches, auto-rotate, label visibility |
