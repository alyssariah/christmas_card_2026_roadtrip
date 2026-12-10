# Christmas card 2026 · Road trip

A scroll-driven 3D map card. A little car with a Christmas tree on the roof drives from home through each stop as you scroll; every stop shows a photo, caption and story, and its tree pin lights up once the car arrives.

Stops: Nashville → Dallas → Tucson → Sedona → Grand Canyon → Lone Rock → Yellowstone → Glacier → Banff (starting from home in Pittsburgh).

Built with React 19, three.js 0.187, React Three Fiber 9, drei 10, @react-three/postprocessing 3, d3-geo, Vite 8, TypeScript 7, Tailwind 4. Fonts and map data are bundled.

The tree version of the card lives separately in `../christmas_card_2026`.

## Fill in the stops

Everything you'll edit is in **`src/stops.ts`**:

1. Put each photo in `public/photos/` (JPG, about 1400px on the long edge).
2. For each stop set `photo` (`"photos/your_file.jpg"`), `title`, `story`, `caption`, and optionally `date` (`"2026-06"`).
3. Delete `placeholder: true` from each stop you finish.
4. `home` sets the starting point; set it to `null` to start at the first stop.
5. Edit `card` at the bottom for the intro button text, closing line and who it's from.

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
- `src/Scene.tsx` – map, route, car, tree pins, snow, camera
- `src/geo.ts` – map projection (lat/lon → scene)
- `src/data/basemap.json` – US/Canada/Mexico outlines and state lines, built by `npm run basemap` from us-atlas and world-atlas (Natural Earth)
