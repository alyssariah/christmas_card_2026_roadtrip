// Builds src/data/satellite.jpg: NASA's Blue Marble Next Generation (December, with topography)
// reprojected into the scene's map projection, covering exactly the same area as relief.jpg so
// the two textures are interchangeable. Run after `npm run relief`: npm run satellite
// (needs Node 22.18+ for the .ts import, and macOS `sips` for the crop and JPEG steps).
//
// Source: NASA Earth Observatory, Blue Marble: Next Generation, December 2004, 2 km/px.
// Credit: NASA Earth Observatory (Reto Stöckli). Downloaded once into .cache/bmng/.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import { projection } from '../src/geo.ts'

const URL =
  'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography/december/world.topo.200412.3x21600x10800.jpg'
const CACHE = '.cache/bmng'
const SOURCE = `${CACHE}/world.topo.200412.3x21600x10800.jpg`
const PX_PER_DEG = 60 // 21600 px / 360°

// Crop to the land in the basemap (lon −168…−53, lat 14.5…72) plus a margin, so the decode
// stays around 100 MB instead of ~1 GB for the whole planet.
const LON0 = -170, LON1 = -50, LAT0 = 12, LAT1 = 74
const CROP_X = Math.round((LON0 + 180) * PX_PER_DEG)
const CROP_Y = Math.round((90 - LAT1) * PX_PER_DEG)
const CROP_W = Math.round((LON1 - LON0) * PX_PER_DEG)
const CROP_H = Math.round((LAT1 - LAT0) * PX_PER_DEG)

// Same extent and width as relief.jpg (see scripts/build-relief.mjs).
const relief = JSON.parse(readFileSync('src/data/relief.json', 'utf8'))
const W = 4096
const H = Math.round((W * relief.depth) / relief.width)

if (!existsSync(SOURCE)) {
  console.log('downloading Blue Marble (December), ~24 MB…')
  const res = await fetch(URL)
  if (!res.ok) throw new Error(`download failed: HTTP ${res.status}`)
  mkdirSync(CACHE, { recursive: true })
  writeFileSync(SOURCE, Buffer.from(await res.arrayBuffer()))
}

const cropFile = `${CACHE}/crop.png`
execFileSync('sips', ['-c', String(CROP_H), String(CROP_W), '--cropOffset', String(CROP_Y), String(CROP_X), '-s', 'format', 'png', SOURCE, '--out', cropFile], { stdio: 'ignore' })
const src = PNG.sync.read(readFileSync(cropFile))
if (src.width !== CROP_W || src.height !== CROP_H) throw new Error(`crop is ${src.width}×${src.height}, expected ${CROP_W}×${CROP_H}`)
console.log(`source crop ${CROP_W}×${CROP_H}, texture ${W}×${H}`)

const px = (x, y, ch) => {
  const xi = Math.min(CROP_W - 1, Math.max(0, x)), yi = Math.min(CROP_H - 1, Math.max(0, y))
  return src.data[(yi * CROP_W + xi) * 4 + ch]
}

const out = new PNG({ width: W, height: H })
for (let j = 0; j < H; j++) {
  const z = relief.z0 + ((j + 0.5) * relief.depth) / H
  for (let i = 0; i < W; i++) {
    const x = relief.x0 + ((i + 0.5) * relief.width) / W
    const ll = projection.invert([x, z])
    const o = (j * W + i) * 4
    out.data[o + 3] = 255
    if (!ll) continue
    // Bilinear sample of the equirectangular source (pixel centres at +0.5).
    const fx = (ll[0] - LON0) * PX_PER_DEG - 0.5
    const fy = (LAT1 - ll[1]) * PX_PER_DEG - 0.5
    if (fx < -1 || fy < -1 || fx > CROP_W || fy > CROP_H) continue // outside the crop: ocean/off-map, masked anyway
    const ix = Math.floor(fx), iy = Math.floor(fy)
    const ax = fx - ix, ay = fy - iy
    for (let ch = 0; ch < 3; ch++) {
      const top = px(ix, iy, ch) * (1 - ax) + px(ix + 1, iy, ch) * ax
      const bottom = px(ix, iy + 1, ch) * (1 - ax) + px(ix + 1, iy + 1, ch) * ax
      out.data[o + ch] = Math.round(top * (1 - ay) + bottom * ay)
    }
  }
}

writeFileSync('.cache/satellite.png', PNG.sync.write(out))
execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', '.cache/satellite.png', '--out', 'src/data/satellite.jpg'], { stdio: 'ignore' })
console.log('wrote src/data/satellite.jpg')
