# Christmas card 2026 · Road trip

A scroll-driven 3D map card. A little car with a Christmas tree on the roof, towing a camper trailer, drives through each stop as you scroll; every stop shows a photo, caption and story, and its tree pin lights up once the car arrives.

Stops: Pittsburgh → Nashville → Hot Springs → Dallas → Redington Pass → Kartchner Caverns → Sedona → Grand Canyon → Lees Ferry → Horseshoe Bend → Alstrom Point → Lone Rock Beach → Antelope Canyon → Deer Creek → Grand Teton → Yellowstone → Bozeman → Glacier → Glacier (Canada) → Banff → Brooklyn.

Built with React 19, three.js 0.187, React Three Fiber 9, drei 10, @react-three/postprocessing 3, d3-geo, Vite 8, TypeScript 7, Tailwind 4. Fonts and map data are bundled.

The tree version of the card lives separately in `../christmas_card_2026`.

## Fill in the stops

Everything you'll edit is in **`src/stops.ts`**:

1. Put photos in `public/photos/<stop>/` (JPG, about 1400px on the long edge, metadata stripped so no GPS ships).
2. For each stop list its `photos` (each with a `caption`, which is also the alt text) and set `title`, `story`, and optionally `date` (`"2026-06"`). The card shows a swipeable gallery; the first photo shows first.
3. `home` adds a separate starting pin; it's `null` now, so the trip starts at the first stop (Pittsburgh).
4. Edit `card` at the bottom for the intro button text, closing line and who it's from.

Add, remove or reorder stops freely: the route, pins, cards and progress dots all follow the list. Coordinates are set for each place; nudge `lat`/`lon` if you stayed somewhere specific.

Quick resize on a Mac: `sips -Z 1400 public/photos/*.jpg`

## Run

Needs Node 22.12+ (`nvm use 22`).

    npm ci
    npm run dev      # http://localhost:5173/christmas_card_2026_roadtrip/
    npm run build

## Deploy

Pushes to `main` deploy to GitHub Pages via `.github/workflows/deploy.yml`. Name the repo `christmas_card_2026_roadtrip` to match `base` in `vite.config.ts`, and set Settings → Pages → Source to **GitHub Actions**.

## Where things are

- `src/stops.ts` – the content
- `src/App.tsx` – page layout, stop cards, scroll tracking
- `src/Scene.tsx` – map, route, car and trailer, tree pins, snow, camera
- `src/geo.ts` – map projection (lat/lon → scene)
- `src/data/satellite.jpg` – the land's texture: NASA's [Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/) for December (with topography, 2 km/px), reprojected into the scene's map projection by `npm run satellite`. The ~24 MB source downloads once into `.cache/bmng/`. Needs macOS (`sips`) for the crop and JPEG steps, and `relief.json` from `npm run relief`.
- `src/data/terrain.png` + `relief.json` – a height/land-mask image that raises the land into 3D (height scale: `TERRAIN_HEIGHT` in `src/terrain.ts`), and the texture extent, both baked in the scene's projection by `npm run relief` from the open [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) elevation data. Tiles download once into `.cache/` (git-ignored, ~17 MB). The same script also writes `relief.jpg`, the earlier winter shaded-relief texture (colours, shading and snow at the top of `scripts/build-relief.mjs`); it's no longer shown, but swapping it back in is a one-line change in `src/Scene.tsx`. Needs macOS (`sips`) for the JPEG step. The data credits on the closing screen are required by the elevation licences and by NASA.
- `src/data/basemap.json` – US/Canada/Mexico outlines and state lines, built by `npm run basemap` from us-atlas and world-atlas (Natural Earth)
