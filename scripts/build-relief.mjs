// Builds src/data/relief.jpg + terrain.png + relief.json: a shaded-relief texture for the land and
// a height/land-mask image for 3D terrain, both in the scene's own map projection.
// Run: npm run relief (needs Node 22.18+ for the .ts import, and macOS `sips` for the JPEG encode).
//
// Elevation comes from the open Terrain Tiles dataset on AWS (Terrarium PNG encoding, zoom 6),
// downloaded once into .cache/terrain/. Attribution: https://github.com/tilezen/joerd/blob/master/docs/attribution.md
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { geoContains } from 'd3-geo'
import { PNG } from 'pngjs'
import { projection } from '../src/geo.ts'

const basemap = JSON.parse(readFileSync('src/data/basemap.json', 'utf8'))

// ── Settings ─────────────────────────────────────────────────────────────────
const OUT_WIDTH = 4096 // texture px; 4096 is the safe max texture size on phones
const ZOOM = 6 // ~1.7 km/px at 45°N, about the texture's own resolution
const TILE = 256
const TILE_URL = (x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${ZOOM}/${x}/${y}.png`
const CACHE = '.cache/terrain'
const EXAGGERATION = 6 // vertical exaggeration for shading; relief is invisible at this scale without it
const LIGHT_AZIMUTH = 315 // degrees clockwise from north (classic cartographic NW light)
const LIGHT_ALTITUDE = 45
const SHADE_STRENGTH = 0.75
const MAX_ELEVATION = 4400 // m; terrain.png maps 0–MAX_ELEVATION to 0–255 (Mt Whitney is 4421 m)
const TERRAIN_BLUR_PASSES = 2

// Winter palette by elevation (m): sage lowlands → warm tan uplands → stone → snow. A touch more
// saturated than it looks here, because the scene's cool blue lighting mutes it on screen.
const STOPS = [
  [0, [184, 206, 172]],
  [400, [200, 212, 170]],
  [1200, [228, 208, 168]],
  [2200, [210, 190, 162]],
  [3200, [236, 238, 241]],
]
const SNOW = [244, 247, 251]

// ── Output extent: the land's bounding box in scene units ────────────────────
let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity
for (const poly of basemap.land.coordinates) {
  for (const [lon, lat] of poly[0]) {
    const [x, z] = projection([lon, lat])
    x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z)
  }
}
const MARGIN = 0.25
x0 -= MARGIN; z0 -= MARGIN; x1 += MARGIN; z1 += MARGIN
const W = OUT_WIDTH
const H = Math.round((OUT_WIDTH * (z1 - z0)) / (x1 - x0))
const sceneX = (i) => x0 + ((i + 0.5) * (x1 - x0)) / W
const sceneZ = (j) => z0 + ((j + 0.5) * (z1 - z0)) / H

// ── Web Mercator helpers (zoom-level global pixel coordinates) ───────────────
const WORLD = TILE * 2 ** ZOOM
const mercX = (lon) => ((lon + 180) / 360) * WORLD
const mercY = (lat) => {
  const s = Math.sin((lat * Math.PI) / 180)
  return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * WORLD
}

// ── Which tiles touch land? Sample a coarse grid, keep tiles near any land sample ─
const land = { type: 'Feature', properties: {}, geometry: basemap.land }
const needed = new Set()
const STRIDE = 16
for (let j = 0; j < H; j += STRIDE) {
  for (let i = 0; i < W; i += STRIDE) {
    const ll = projection.invert([sceneX(i), sceneZ(j)])
    if (!ll || !geoContains(land, ll)) continue
    const tx = Math.floor(mercX(ll[0]) / TILE), ty = Math.floor(mercY(ll[1]) / TILE)
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) needed.add(`${tx + dx}/${ty + dy}`)
  }
}
console.log(`texture ${W}×${H}, ${needed.size} elevation tiles`)

// ── Download (cached) and decode tiles ───────────────────────────────────────
async function fetchTile(key) {
  const file = `${CACHE}/${ZOOM}/${key}.png`
  if (existsSync(file)) return readFileSync(file)
  const [x, y] = key.split('/')
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(TILE_URL(x, y))
    if (res.status === 404) return null
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer())
      mkdirSync(`${CACHE}/${ZOOM}/${x}`, { recursive: true })
      writeFileSync(file, buf)
      return buf
    }
    if (attempt === 3) throw new Error(`tile ${key}: HTTP ${res.status}`)
  }
}

const tiles = new Map() // key → Float32Array elevations (m)
const keys = [...needed]
const CONCURRENCY = 8
for (let k = 0; k < keys.length; k += CONCURRENCY) {
  await Promise.all(
    keys.slice(k, k + CONCURRENCY).map(async (key) => {
      const buf = await fetchTile(key)
      if (!buf) return
      const png = PNG.sync.read(buf)
      if (png.width !== TILE || png.height !== TILE) throw new Error(`tile ${key}: unexpected size`)
      const elev = new Float32Array(TILE * TILE)
      for (let p = 0; p < TILE * TILE; p++) {
        const d = png.data
        elev[p] = d[p * 4] * 256 + d[p * 4 + 1] + d[p * 4 + 2] / 256 - 32768
      }
      tiles.set(key, elev)
    }),
  )
  process.stdout.write(`\rtiles ${Math.min(k + CONCURRENCY, keys.length)}/${keys.length}`)
}
process.stdout.write('\n')

function elevAt(px, py) {
  const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE)
  const t = tiles.get(`${tx}/${ty}`)
  if (!t) return 0
  return t[(py - ty * TILE) * TILE + (px - tx * TILE)]
}
function sampleElevation(lon, lat) {
  const fx = mercX(lon) - 0.5, fy = mercY(lat) - 0.5
  const ix = Math.floor(fx), iy = Math.floor(fy)
  const ax = fx - ix, ay = fy - iy
  const top = elevAt(ix, iy) * (1 - ax) + elevAt(ix + 1, iy) * ax
  const bottom = elevAt(ix, iy + 1) * (1 - ax) + elevAt(ix + 1, iy + 1) * ax
  return top * (1 - ay) + bottom * ay
}

// ── Elevation + geographic position for every texture pixel ──────────────────
const elev = new Float32Array(W * H)
const lats = new Float32Array(W * H)
const lons = new Float32Array(W * H)
for (let j = 0; j < H; j++) {
  for (let i = 0; i < W; i++) {
    const p = j * W + i
    const ll = projection.invert([sceneX(i), sceneZ(j)])
    lons[p] = ll[0]
    lats[p] = ll[1]
    elev[p] = Math.max(0, sampleElevation(ll[0], ll[1]))
  }
}

// ── Shade and colour ─────────────────────────────────────────────────────────
const EARTH_R = 6371000
const metersBetween = (p, q) => {
  const toRad = Math.PI / 180
  const dLat = (lats[q] - lats[p]) * toRad
  const dLon = (lons[q] - lons[p]) * toRad * Math.cos(lats[p] * toRad)
  return EARTH_R * Math.hypot(dLat, dLon)
}
const zenith = ((90 - LIGHT_ALTITUDE) * Math.PI) / 180
const azimuth = (((360 - LIGHT_AZIMUTH + 90) % 360) * Math.PI) / 180
const flat = Math.cos(zenith)
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
function palette(e) {
  if (e <= STOPS[0][0]) return STOPS[0][1]
  for (let s = 1; s < STOPS.length; s++) {
    const [e1, c1] = STOPS[s]
    if (e <= e1) {
      const [e0, c0] = STOPS[s - 1]
      const t = (e - e0) / (e1 - e0)
      return c0.map((c, k) => c + (c1[k] - c) * t)
    }
  }
  return STOPS[STOPS.length - 1][1]
}

const out = new PNG({ width: W, height: H })
const at = (i, j) => elev[Math.min(H - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))]
for (let j = 0; j < H; j++) {
  for (let i = 0; i < W; i++) {
    const p = j * W + i
    const cell = metersBetween(p, i + 1 < W ? p + 1 : p - 1) || 1
    // Horn's method on the 3×3 neighbourhood
    const a = at(i - 1, j - 1), b = at(i, j - 1), c = at(i + 1, j - 1)
    const d = at(i - 1, j), f = at(i + 1, j)
    const g = at(i - 1, j + 1), h = at(i, j + 1), k = at(i + 1, j + 1)
    const dzdx = (EXAGGERATION * (c + 2 * f + k - (a + 2 * d + g))) / (8 * cell)
    const dzdy = (EXAGGERATION * (g + 2 * h + k - (a + 2 * b + c))) / (8 * cell)
    const slope = Math.atan(Math.hypot(dzdx, dzdy))
    const aspect = Math.atan2(dzdy, -dzdx)
    const shade = Math.cos(zenith) * Math.cos(slope) + Math.sin(zenith) * Math.sin(slope) * Math.cos(azimuth - aspect)
    const light = Math.min(1.2, Math.max(0.45, 1 + SHADE_STRENGTH * (shade - flat)))

    // Snow: the snow line drops as you go north, and the far north is white at any height.
    const e = elev[p], lat = lats[p]
    const snowLine = Math.min(3400, Math.max(300, 3400 - (lat - 32) * 110))
    const snow = Math.max(smoothstep(snowLine - 500, snowLine + 300, e), 0.85 * smoothstep(52, 62, lat))
    const base = palette(e)
    const o = p * 4
    for (let ch = 0; ch < 3; ch++) {
      const col = base[ch] + (SNOW[ch] - base[ch]) * snow
      const lit = ch === 2 ? light * 0.9 + 0.1 : light // shadows lean slightly blue, like snow at dusk
      out.data[o + ch] = Math.min(255, Math.max(0, Math.round(col * lit)))
    }
    out.data[o + 3] = 255
  }
}

// ── Terrain: height (red) + land mask (green) at half resolution, for 3D displacement ─
// Heights are averaged 2×2 then softened, so exaggerated peaks read as mountains, not spikes.
const TW = W / 2
const TH = Math.floor(H / 2)
let height = new Float32Array(TW * TH)
for (let j = 0; j < TH; j++) {
  for (let i = 0; i < TW; i++) {
    const p = 2 * j * W + 2 * i
    height[j * TW + i] = (elev[p] + elev[p + 1] + elev[p + W] + elev[p + W + 1]) / 4
  }
}
function boxBlur(src) {
  const dst = new Float32Array(src.length)
  for (let j = 0; j < TH; j++) {
    for (let i = 0; i < TW; i++) {
      let sum = 0, n = 0
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          const ii = i + di, jj = j + dj
          if (ii < 0 || jj < 0 || ii >= TW || jj >= TH) continue
          sum += src[jj * TW + ii]
          n++
        }
      }
      dst[j * TW + i] = sum / n
    }
  }
  return dst
}
for (let pass = 0; pass < TERRAIN_BLUR_PASSES; pass++) height = boxBlur(height)

// Land mask by even-odd scanline fill of the projected coastlines (holes included).
const edges = []
for (const poly of basemap.land.coordinates) {
  for (const ring of poly) {
    const pts = ring.map(([lon, lat]) => projection([lon, lat]))
    for (let k = 1; k < pts.length; k++) edges.push([pts[k - 1], pts[k]])
  }
}
const mask = new Uint8Array(TW * TH)
for (let j = 0; j < TH; j++) {
  const z = z0 + ((j + 0.5) * (z1 - z0)) / TH
  const xs = []
  for (const [[ax, az], [bx, bz]] of edges) {
    if ((az <= z) !== (bz <= z)) xs.push(ax + ((z - az) / (bz - az)) * (bx - ax))
  }
  xs.sort((a, b) => a - b)
  for (let k = 0; k + 1 < xs.length; k += 2) {
    const from = Math.max(0, Math.ceil(((xs[k] - x0) / (x1 - x0)) * TW - 0.5))
    const to = Math.min(TW - 1, Math.floor(((xs[k + 1] - x0) / (x1 - x0)) * TW - 0.5))
    for (let i = from; i <= to; i++) mask[j * TW + i] = 255
  }
}

const terrain = new PNG({ width: TW, height: TH, colorType: 2 })
for (let p = 0; p < TW * TH; p++) {
  terrain.data[p * 4] = Math.round(Math.min(1, Math.max(0, height[p] / MAX_ELEVATION)) * 255)
  terrain.data[p * 4 + 1] = mask[p]
  terrain.data[p * 4 + 2] = 0
  terrain.data[p * 4 + 3] = 255
}

mkdirSync('.cache', { recursive: true })
writeFileSync('.cache/relief.png', PNG.sync.write(out))
execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '78', '.cache/relief.png', '--out', 'src/data/relief.jpg'], { stdio: 'ignore' })
writeFileSync('src/data/terrain.png', PNG.sync.write(terrain, { colorType: 2 }))
writeFileSync('src/data/relief.json', JSON.stringify({ x0, z0, width: x1 - x0, depth: z1 - z0, maxElevation: MAX_ELEVATION }))
console.log('wrote src/data/relief.jpg, terrain.png and relief.json')
