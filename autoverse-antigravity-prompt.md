# AutoVerse — Premium 3D Car Exploration Web App

> **One-line pitch:** A cinematic, dark-themed web app where users search any car in the world, view it in ultra-high-quality 3D, and click to "explode" it apart layer by layer down to individual components.
>
> **Audience:** Car enthusiasts, automotive engineers/students, designers, and curious shoppers who want to *understand* a car, not just look at photos of it.
>
> **Vibe reference:** Tesla configurator × high-end automotive magazine × an interactive engineering teardown.

---

## 1. Tech Requirements (stack-agnostic, with hard constraints)

You may pick any frontend stack you like (React, Next.js, SvelteKit, plain Vite, etc.) **as long as** all of the following are satisfied:

**Mandatory:**
- **3D engine:** Three.js or React Three Fiber (`@react-three/fiber` + `@react-three/drei`). No other 3D engine.
- **Model format:** GLTF / GLB only. Use `GLTFLoader` (or drei's `useGLTF`).
- **Routing:** File-based or convention-based routing with at least three routes: `/`, `/compare`, `/favorites`. All three must be real, navigable pages.
- **Styling:** Utility-first CSS (Tailwind preferred) or CSS modules. Must support the glassmorphism spec in §3.
- **Animation:** Framer Motion (or the equivalent in your chosen framework) for UI micro-animations and page transitions.
- **State persistence:** `localStorage` for favorites and recent searches. No backend, no auth.
- **Responsive:** Must work end-to-end on mobile (≥375px), tablet, and desktop. Touch gestures must orbit/zoom the 3D canvas.
- **Performance:** Lazy-load GLB models. Show a loading state. Dispose of Three.js geometries/materials on unmount.

**Forbidden:**
- No paid APIs, no auth, no backend, no database. Everything runs client-side.
- No placeholder "Lorem ipsum" — use the mock catalog in §14.

---

## 2. Design System

### Color tokens (use these exact values)
| Token | Value | Usage |
|---|---|---|
| `--bg` | `#0a0a0a` | Full-page matte black background |
| `--bg-elev` | `#111111` | Slightly raised surfaces (sidebar, drawer) |
| `--accent` | `#00AAFF` | Neon electric blue — highlights, glows, active states |
| `--accent-glow` | `rgba(0, 170, 255, 0.35)` | Outer glow / box-shadow color |
| `--text` | `#FFFFFF` | Primary text |
| `--text-dim` | `rgba(255,255,255,0.65)` | Secondary text |
| `--text-mute` | `rgba(255,255,255,0.40)` | Tertiary / placeholder |
| `--border` | `rgba(255,255,255,0.08)` | Hairline dividers |
| `--glass-bg` | `rgba(20, 20, 20, 0.55)` | Glassmorphism panel fill |
| `--glass-border` | `rgba(255,255,255,0.12)` | Glassmorphism panel border |

### Typography
- **Display / headings:** A modern geometric sans (e.g., `Space Grotesk`, `Sora`, or `Geist`). Tight tracking, weights 500–700.
- **Body / UI:** `Inter` or `Geist Sans`. 14–16px base.
- **Numerics (specs):** Tabular figures (`font-variant-numeric: tabular-nums`). Mono accent (e.g., `JetBrains Mono`) for material tags and breadcrumbs.

### Glassmorphism spec (apply to ALL floating UI overlays)
```css
background: var(--glass-bg);
backdrop-filter: blur(20px) saturate(140%);
-webkit-backdrop-filter: blur(20px) saturate(140%);
border: 1px solid var(--glass-border);
border-radius: 16px;
box-shadow: 0 8px 32px rgba(0,0,0,0.45);
```

### Motion language
- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` (smooth, cinematic).
- Durations: micro 150ms, standard 300ms, scene 600–900ms (loading/explode).
- Search dropdown: fade + 6px slide-up.
- Sidebar: slide from right, 320ms.
- Part labels: fade-in 200ms with 50ms stagger.
- Hover glow on parts: 120ms.

---

## 3. Information Architecture

```
/                 Homepage / Hero — search + 3D viewer + explode
/compare          Side-by-side 3D comparison of two cars + spec diff
/favorites        Grid of saved cars (from localStorage)
```

Top nav (persistent across all routes):
- Left: **AutoVerse** wordmark (bold display font).
- Center: `Explore` · `Compare` · `Favorites` · `About` (About is a simple modal or a small `/about` route — your call).
- Right: search icon (opens full-screen search overlay on click).

---

## 4. Page 1 — Homepage / Hero (`/`)

### Layout (full-screen, no scroll)
- **Background layer:** Full-viewport `<canvas>` rendering the 3D scene. Always edge-to-edge. `position: fixed; inset: 0; z-index: 0`.
- **Top center (z:10):** Glassmorphism search bar.
  - Width: 560px desktop, 90vw mobile.
  - Placeholder: `"Search any car in the world..."`
  - Left-side magnifier icon, right-side `⌘K` hint chip.
- **Below search bar:** Horizontally scrollable filter chips (`Brand`, `Year`, `Type`, `Country of Origin`). Each chip is a glass pill; clicking opens a popover with options.
- **Center (when no car selected):** Animated placeholder — either a slow-rotating low-poly wireframe car silhouette (electric-blue lines on black) OR a subtle particle field that drifts. Pick one and execute it well.
- **Bottom-left card (z:10):** Selected car info — small glass card showing brand logo (text/SVG), car name, year, engine type. Empty state: hidden.
- **Bottom-right hint stack (z:10):** Three small glass icon chips with labels:
  - 🔄 `Drag to rotate`
  - 🔍 `Scroll to zoom`
  - 💥 `Click a part to explode`
- **Top nav** (see §3) overlays everything at z:20.

---

## 5. Search Behavior

- Live autocomplete as the user types (debounce 120ms). Match against `name`, `brand`, `year` from the mock catalog (§14).
- Dropdown is a glass panel directly under the search bar. Sections, in order:
  1. **Recent searches** — pulled from `localStorage` key `autoverse:recent` (max 5).
  2. **Popular cars** — first 5 cars in catalog flagged `popular: true`.
  3. **By brand** — group results by brand when query matches a brand name.
- Each row: thumbnail (48×32 image), car name (bold), year + brand (dim), arrow icon on right.
- Keyboard: `↑/↓` to move, `Enter` to select, `Esc` to close. `⌘K` / `Ctrl+K` opens search from anywhere.
- **On select:** trigger a cinematic loading transition (~900ms) where the new car "assembles" — render the GLB with a custom shader or simple opacity+scale stagger that makes parts fly in from random offsets and snap into place. While loading, dim background and show a thin accent-blue progress bar at the top.

---

## 6. 3D Viewer (the heart of the app)

- Three.js / R3F scene rendered into the full-viewport canvas.
- **Camera:** Perspective, 45° FOV, sensible default distance per model bounding box.
- **Controls:** `OrbitControls` (drei `<OrbitControls />`). `enableDamping: true`, `dampingFactor: 0.08`.
- **Auto-rotate:** Enabled by default at `autoRotateSpeed: 0.6`. Pauses on user interaction (`pointerdown`), resumes after 4s of idle.
- **Zoom:** Scroll wheel + pinch on touch. Clamp `minDistance`/`maxDistance` per model.
- **Lighting (three-point studio rig):**
  - **Key:** Directional, intensity 1.2, position `(5, 6, 5)`, casts shadows.
  - **Fill:** Directional, intensity 0.4, position `(-6, 3, 2)`.
  - **Rim:** Directional, intensity 1.5, position `(0, 4, -8)`, slight blue tint (`#88ccff`).
  - Ambient: very low (0.1) — keep contrast cinematic.
- **Ground:** Subtle reflective floor plane beneath the car. Use drei's `<MeshReflectorMaterial />` with `blur={[400, 100]}`, `mixBlur={1}`, `resolution={1024}`, `mirror={0.4}`. Slight contact-shadow underneath.
- **Environment toggle (top-right of canvas, glass segmented control):**
  - **Studio** — neutral gray HDRI (drei `<Environment preset="studio" />`).
  - **Outdoor Showroom** — `preset="warehouse"` or `"city"`.
  - **Night City** — `preset="night"` with a subtle blue fog.
- **Tone mapping:** ACESFilmic, exposure 1.0.
- **Renderer:** `antialias: true`, `physicallyCorrectLights: true`, `outputColorSpace: SRGBColorSpace`.

---

## 7. Click-to-Explode Part Feature (the killer interaction)

This is the feature the whole app is judged on. Get it right.

### Hover state
- Raycast on `pointermove`. When hovering a mesh that maps to a known part:
  - Apply an outline (use `postprocessing` `OutlineEffect` or a simple emissive boost) in `--accent`.
  - Show a floating glass tooltip near the cursor: part name (e.g., `"Engine Block"`).
  - Cursor becomes `pointer`.

### Click → Explode
On click of a top-level part (e.g., `Engine`):
1. The rest of the car fades to `opacity: 0.08` and slightly desaturates.
2. The selected part smoothly translates toward the camera and scales up (~1.6×) into the screen center over 600ms.
3. Its sub-parts (defined in the catalog tree) fan out around it in 3D space — distribute on a sphere or a horizontal ring depending on count. Animate with 80ms stagger.
4. Each sub-part gets a floating glass label connected by a thin accent-blue leader line. Label shows: **part name** (bold) + a small mono **material tag** (e.g., `Cast Iron`, `Aluminum Alloy`, `Carbon Fiber`).
5. Sub-parts are themselves clickable → recurse one more level (e.g., `Engine → Piston → Piston Ring`, `Piston Pin`, `Piston Crown`).

### Navigation
- **Breadcrumb trail (top center, glass bar):** `Car › Engine › Piston › Piston Ring`. Each segment is clickable to jump back to that level.
- **Top-left floating buttons (glass):**
  - `← Back` — goes up one level.
  - `⤺ Back to Full Car` — resets the entire view, all parts re-assemble in reverse of the explosion.
- **Empty branches:** if a part has no children in the catalog tree, the click instead just focuses on it and shows its detail panel in the right sidebar.

### Animation polish
- All transitions use the easing in §2.
- Use `THREE.AnimationMixer` or react-spring/three for tweens — never hard-cut.
- When transitioning, label fades happen *after* geometry settles.

---

## 8. Right Sidebar Panel (collapsible)

- Slides in from the right. Width: 360px desktop, full-width drawer on mobile.
- Toggle button (chevron) docked to its left edge.
- **Tabs / sections:**
  1. **Specs** (always visible when a car is loaded):
     - 0–100 km/h, Horsepower, Torque, Weight, Length × Width × Height, Fuel Type, Drivetrain.
     - Render as a tidy two-column key/value grid with tabular numerics.
  2. **Selected part** (visible when a part is focused):
     - Part name (display font, large).
     - Material tag (mono pill).
     - Function description (2–4 sentences).
     - Manufacturing process (1–2 sentences).
  3. **View options:**
     - Toggle: `Show part labels on canvas` (default on).
     - Toggle: `Auto-rotate`.
     - Environment selector (mirrors the canvas top-right control).

---

## 9. `/compare` Page

- Two side-by-side 3D viewers (each is a smaller version of §6). Each has its own search bar at the top to pick a car.
- Below the canvases: a spec comparison table. Rows = spec keys, columns = the two cars. Highlight the "winning" cell per row in `--accent` (e.g., higher HP, lower 0–100, lower weight).
- Optional toggle: **Sync orbit** — when on, dragging in one viewer rotates the other in sync (share a single `OrbitControls` target rotation between scenes).
- Mobile: stack vertically.

---

## 10. `/favorites` Page

- Grid of saved car cards (3 cols desktop, 2 tablet, 1 mobile).
- Each card: 16:9 thumbnail, brand + name, year, engine type, a heart icon (filled, click to remove), and a `View in 3D` button that routes back to `/` with that car preselected (use a query param like `/?car=<id>`).
- Empty state: friendly glass card saying `"No favorites yet — explore some cars to save them here."` with a CTA button to `/`.
- Persisted in `localStorage` under key `autoverse:favorites` as an array of car IDs.
- The bottom-left car info card on `/` should have a heart toggle that adds/removes the current car from favorites.

---

## 11. Responsive Behavior

- **Desktop (≥1024px):** Full layout as specified. Sidebar is a slide-over from the right.
- **Tablet (768–1023px):** Search bar narrower (480px). Sidebar becomes 80vw drawer.
- **Mobile (<768px):**
  - 3D canvas is always full-screen.
  - Search bar pins to top, full-width minus 16px padding.
  - Filter chips remain horizontally scrollable.
  - Bottom-left info card and bottom-right hint stack collapse into a single **bottom drawer** (swipe-up sheet) with three tabs: `Info`, `Specs`, `Controls`.
  - Hint icons reduce to a single `ⓘ` button that opens a one-time tutorial overlay.
  - Touch: one-finger drag = orbit, two-finger pinch = zoom, two-finger drag = pan (disable pan if it confuses users).
  - Breadcrumb collapses to `... › Piston Ring` with a tap-to-expand.

---

## 12. Placeholder 3D Assets

Use these free, CORS-friendly GLB URLs as stand-ins. They are NOT cars, but they are valid, well-structured GLBs from the official KhronosGroup glTF Sample Assets repo and let you wire up the entire experience end-to-end. The catalog (§14) maps each "car" to one of these so explode/hover/orbit all work today.

```
https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/2CylinderEngine/glTF-Binary/2CylinderEngine.glb
https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CesiumMilkTruck/glTF-Binary/CesiumMilkTruck.glb
https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/GearboxAssy/glTF-Binary/GearboxAssy.glb
https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/ReciprocatingSaw/glTF-Binary/ReciprocatingSaw.glb
https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Buggy/glTF-Binary/Buggy.glb
https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Sponza/glTF-Binary/Sponza.glb
```

> **Phase 2 hook (do NOT build now):** Leave a clearly-commented `// TODO: Sketchfab API` adapter module (`src/lib/modelSource.ts` or equivalent) with a single `loadCarModel(carId): Promise<string>` function that currently returns the mock GLB URL. In the future this can be swapped for a Sketchfab Download API call gated behind a `SKETCHFAB_TOKEN` env var. Document this in the README.

---

## 13. Mock Catalog Data

Create `src/data/cars.ts` (or equivalent) with **at least 12 cars** covering varied brands, years, types, and countries. Schema:

```ts
export type Material =
  | "Cast Iron" | "Aluminum Alloy" | "Carbon Fiber" | "Steel"
  | "Tempered Glass" | "Rubber" | "Magnesium" | "Titanium" | "ABS Plastic";

export type Part = {
  id: string;
  name: string;
  meshNames?: string[];          // names of meshes inside the GLB to map to this part
  material?: Material;
  description?: string;          // shown in sidebar
  manufacturing?: string;        // shown in sidebar
  children?: Part[];             // recursive sub-parts
};

export type Car = {
  id: string;
  name: string;                  // "Model S Plaid"
  brand: string;                 // "Tesla"
  year: number;
  type: "Sedan" | "SUV" | "Coupe" | "Hatchback" | "Truck" | "Hypercar" | "EV";
  country: string;               // "USA"
  engine: string;                // "Tri-Motor Electric"
  popular?: boolean;
  thumbnail: string;             // small image URL (use unsplash or a placeholder service)
  modelUrl: string;              // one of the §12 GLB URLs
  specs: {
    zeroToHundredKmh: number;    // seconds
    horsepower: number;
    torqueNm: number;
    weightKg: number;
    lengthMm: number;
    widthMm: number;
    heightMm: number;
    fuel: "Petrol" | "Diesel" | "Electric" | "Hybrid";
    drivetrain: "FWD" | "RWD" | "AWD";
  };
  parts: Part[];                 // top-level parts: Engine, Body, Wheels, Interior, ...
};
```

Required catalog coverage (mix and match — these are examples, not a strict list):
- Tesla Model S Plaid (USA, EV, 2024)
- Porsche 911 GT3 (Germany, Coupe, 2023)
- Toyota Supra (Japan, Coupe, 2024)
- Ford F-150 Lightning (USA, Truck, 2024)
- Lamborghini Revuelto (Italy, Hypercar, 2024)
- Honda Civic Type R (Japan, Hatchback, 2023)
- BMW M3 (Germany, Sedan, 2024)
- Range Rover Sport (UK, SUV, 2024)
- Hyundai Ioniq 5 N (South Korea, EV, 2024)
- Ferrari SF90 (Italy, Hypercar, 2023)
- Volvo EX90 (Sweden, SUV, 2024)
- Mazda MX-5 (Japan, Coupe, 2024)

Each car must have at least 4 top-level parts (`Engine`, `Body`, `Wheels`, `Interior`), and `Engine` must drill down at least one level (e.g., `Pistons`, `Crankshaft`, `Camshaft`, `Fuel Injectors`), with at least one sub-sub-part on `Pistons` (e.g., `Piston Ring`, `Piston Pin`, `Piston Crown`) so the recursive explode is fully demonstrable.

Because the placeholder GLBs aren't real cars, map `Part.meshNames` to the actual mesh names found inside each GLB (you can introspect with `gltf.scene.traverse`). For meshes that don't have a perfect semantic match, fake it gracefully — the explode animation should still work on whatever named meshes exist. Log a warning, don't crash.

---

## 14. Acceptance Criteria

The build is "done" when **all** of these are true:

**Homepage**
- [ ] Full-screen 3D canvas renders behind all UI.
- [ ] Glass search bar is top-center and visually matches §2 spec.
- [ ] Filter chips render and at least open a popover (filtering logic can be basic).
- [ ] Idle state shows a wireframe car or particle field.
- [ ] Bottom-left card and bottom-right hint stack render correctly when a car is loaded.

**Search**
- [ ] Typing shows a glass dropdown with thumbnail rows, grouped sections.
- [ ] `⌘K` opens search from anywhere.
- [ ] Selecting a car triggers the assemble animation, then the model appears.
- [ ] Recent searches persist across reloads.

**3D Viewer**
- [ ] Drag rotates, scroll/pinch zooms, idle auto-rotates.
- [ ] Three-point lighting visible — not flat-lit.
- [ ] Reflective floor visible beneath model.
- [ ] Environment toggle switches HDRI live.

**Explode**
- [ ] Hover highlights a part with blue outline + tooltip.
- [ ] Clicking a part fades the rest, focuses the part, fans sub-parts out with labels + material tags.
- [ ] Recursing into sub-parts works at least 2 levels deep.
- [ ] Breadcrumb updates and is clickable.
- [ ] Back / Back to Full Car both work and re-assemble smoothly.

**Sidebar**
- [ ] Collapsible from the right.
- [ ] Shows specs when car loaded, part info when part focused.
- [ ] Label/auto-rotate toggles actually affect the canvas.

**/compare**
- [ ] Two independent 3D viewers + spec diff table render.
- [ ] Winning spec cells are highlighted in `--accent`.

**/favorites**
- [ ] Heart toggle on `/` adds/removes; grid reflects state; persists across reload.
- [ ] Empty state renders correctly.

**Responsive**
- [ ] Works at 375px width: bottom drawer, full-screen canvas, touch orbit/zoom.
- [ ] No horizontal scroll on any breakpoint.

**Quality bar**
- [ ] No console errors. No memory leaks (Three.js resources disposed on route change).
- [ ] All overlays use the glassmorphism spec. No solid opaque panels.
- [ ] All animations use the easing/durations from §2.

---

## 15. Out of Scope (do NOT build in v1)

- ❌ User authentication / accounts.
- ❌ Any backend, database, or server-side rendering of 3D.
- ❌ Real Sketchfab API integration (leave the `loadCarModel` adapter stub only).
- ❌ Payments, premium tiers, sharing/social features.
- ❌ Real photoreal car models — placeholder GLBs are intentional for v1.
- ❌ AR / VR modes.
- ❌ i18n / translations.

---

## 16. Deliverables

- A working dev server (`npm run dev` or framework equivalent) that opens to `/` with the homepage fully wired up.
- A `README.md` covering: stack chosen, how to run, where to add new cars (point at `src/data/cars.ts`), and the documented Phase 2 Sketchfab hook.
- All three routes navigable from the top nav.
- The 12+ car mock catalog populated and working.

Build it cinematic. Build it fast. Make the explode feel like magic.
