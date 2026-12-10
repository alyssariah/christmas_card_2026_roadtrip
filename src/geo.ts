import { geoConicConformal } from 'd3-geo'
import * as THREE from 'three'

// Lambert conformal conic fitted to the lower 48 + southern Canada, in scene units.
// The map lies flat on the XZ plane; north is -Z.
const MAP_W = 40
const MAP_H = 28

export const projection = geoConicConformal()
  .parallels([33, 48])
  .rotate([98, 0])
  .fitExtent(
    [
      [-MAP_W / 2, -MAP_H / 2],
      [MAP_W / 2, MAP_H / 2],
    ],
    {
      type: 'Feature',
      properties: {},
      geometry: { type: 'MultiPoint', coordinates: [[-124.5, 25], [-67, 25], [-124.5, 52], [-67, 52]] },
    },
  )

export function toXZ(lon: number, lat: number): [number, number] {
  const p = projection([lon, lat])!
  return [p[0], p[1]]
}

export function toWorld(lon: number, lat: number, y = 0) {
  const [x, z] = toXZ(lon, lat)
  return new THREE.Vector3(x, y, z)
}
