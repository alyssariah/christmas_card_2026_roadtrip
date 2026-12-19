// Terrain height on the CPU, read from the same terrain.png the GPU uses to raise the land, so
// the route, pins, car and trailer can sit on the mountains. See scripts/build-relief.mjs.
import relief from './data/relief.json'

// Scene units of height for relief.maxElevation (4400 m). Horizontally one unit is ~125 km, so
// this is roughly a 28× vertical exaggeration: enough to read as mountains from the follow camera.
export const TERRAIN_HEIGHT = 1

export type HeightAt = (x: number, z: number) => number

const samplers = new WeakMap<object, HeightAt>()

type Pixels = HTMLImageElement | ImageBitmap | HTMLCanvasElement

function isPixels(image: unknown): image is Pixels {
  return image instanceof HTMLImageElement || image instanceof ImageBitmap || image instanceof HTMLCanvasElement
}

/** Bilinear height lookup (scene units above the land surface) at a scene (x, z). */
export function heightSampler(image: unknown): HeightAt {
  if (!isPixels(image)) throw new Error('terrain: texture image is not loaded pixel data')
  const cached = samplers.get(image)
  if (cached) return cached

  const { width: w, height: h } = image
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('terrain: 2D canvas unavailable')
  ctx.drawImage(image, 0, 0)
  const data = ctx.getImageData(0, 0, w, h).data
  const heights = new Float32Array(w * h)
  for (let p = 0; p < w * h; p++) heights[p] = (data[p * 4] / 255) * TERRAIN_HEIGHT

  const at = (i: number, j: number) => heights[Math.min(h - 1, Math.max(0, j)) * w + Math.min(w - 1, Math.max(0, i))]
  // Texel centres sit at (i + 0.5) / w, matching how the GPU samples the displacement map.
  const sample: HeightAt = (x, z) => {
    const fx = ((x - relief.x0) / relief.width) * w - 0.5
    const fy = ((z - relief.z0) / relief.depth) * h - 0.5
    const i = Math.floor(fx)
    const j = Math.floor(fy)
    const ax = fx - i
    const ay = fy - j
    const top = at(i, j) * (1 - ax) + at(i + 1, j) * ax
    const bottom = at(i, j + 1) * (1 - ax) + at(i + 1, j + 1) * ax
    return top * (1 - ay) + bottom * ay
  }
  samplers.set(image, sample)
  return sample
}
