// Builds src/data/basemap.json from us-atlas + world-atlas (run: npm run basemap).
// Keeps the US, Canada and Mexico mainland, drops far-off islands, rounds coordinates.
import { readFileSync, writeFileSync } from 'node:fs'
import { feature, mesh } from 'topojson-client'

const world = JSON.parse(readFileSync('node_modules/world-atlas/countries-50m.json', 'utf8'))
const us = JSON.parse(readFileSync('node_modules/us-atlas/states-10m.json', 'utf8'))

const KEEP = new Set(['840', '124', '484']) // USA, Canada, Mexico
const inRegion = (ring) => {
  let minLon = 999, maxLon = -999, minLat = 999
  for (const [lon, lat] of ring) { minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon); minLat = Math.min(minLat, lat) }
  return maxLon > -135 && minLon < -50 && minLat < 60
}
const r = (n) => Math.round(n * 1000) / 1000
const roundRing = (ring) => ring.map(([a, b]) => [r(a), r(b)])

const countries = feature(world, world.objects.countries).features.filter((f) => KEEP.has(String(f.id)))
const polygons = []
for (const f of countries) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const p of polys) if (inRegion(p[0])) polygons.push(p.map(roundRing))
}

const states = mesh(us, us.objects.states, (a, b) => a !== b)
const stateLines = states.coordinates.map(roundRing)
const borders = mesh(world, world.objects.countries, (a, b) => a !== b && KEEP.has(String(a.id)) && KEEP.has(String(b.id)))
const borderLines = borders.coordinates.map(roundRing).filter(inRegion)

const out = { land: { type: 'MultiPolygon', coordinates: polygons }, states: { type: 'MultiLineString', coordinates: stateLines }, borders: { type: 'MultiLineString', coordinates: borderLines } }
writeFileSync('src/data/basemap.json', JSON.stringify(out))
console.log('polygons', polygons.length, 'state lines', stateLines.length, 'border lines', borderLines.length)
