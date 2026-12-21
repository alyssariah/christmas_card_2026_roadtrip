import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Html, Line, useTexture } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import basemap from './data/basemap.json'
import relief from './data/relief.json' // extent of relief.jpg in scene units (npm run relief)
import satelliteUrl from './data/satellite.jpg' // NASA Blue Marble, December, same extent as relief.json (npm run satellite)
import terrainUrl from './data/terrain.png' // red = height, green = land mask
import { toXZ, toWorld } from './geo'
import { heightSampler, TERRAIN_HEIGHT, type HeightAt } from './terrain'
import { home, stops } from './stops'
import { overviewBand, scroll, scrollToScreen } from './scroll'

const clamp = THREE.MathUtils.clamp
const damp = THREE.MathUtils.damp
const LAND_TOP = 0.08
const ROUTE_Y = LAND_TOP + 0.04 // flat route height; draped onto the terrain when drawn
const TERRAIN_SEGMENTS = 512 // land grid resolution across the map (each way)

// Route points: home (optional) then every stop.
const places = [...(home ? [home] : []), ...stops]
const OFFSET = home ? 0 : 1 // screen t → route index
const LAST = places.length - 1
const N = stops.length
const routePts = places.map((p) => toWorld(p.lon, p.lat, ROUTE_Y))
const curve = new THREE.CatmullRomCurve3(routePts, false, 'catmullrom', 0.2)
const routeProgress = () => clamp(scroll.t - OFFSET, 0, LAST) // in stops along the route

// The car moves by curve parameter (one unit per stop) but the tube is built by arc length,
// so convert to keep the gold line ending at the car even when legs differ a lot in length.
const ARC_DIVISIONS = LAST * 200
const arcLengths = curve.getLengths(ARC_DIVISIONS)
function arcFraction(u: number) {
  const x = clamp(u, 0, 1) * ARC_DIVISIONS
  const i = Math.floor(x)
  const len = i >= ARC_DIVISIONS ? arcLengths[ARC_DIVISIONS] : THREE.MathUtils.lerp(arcLengths[i], arcLengths[i + 1], x - i)
  return len / arcLengths[ARC_DIVISIONS]
}

const bbox = new THREE.Box3().setFromPoints(routePts)
const routeCenter = bbox.getCenter(new THREE.Vector3())
const WIDE_DIR = new THREE.Vector3(0, 0.82, 0.57).normalize()

// The intro and closing wide shot: finds where to aim the camera, and how far back along WIDE_DIR
// to put it, so that every point lands inside the clear band between the titles and the buttons.
// Points are the trees and the tops of their name tags; screen size is in px.
const LABEL_HALF_WIDTH = 50 // px, about half the widest name tag
function fitOverview(points: THREE.Vector3[], fov: number, width: number, height: number) {
  const cam = new THREE.PerspectiveCamera(fov, width / height, 0.1, 1000)
  const vHalf = Math.tan((fov * Math.PI) / 360)
  const hHalf = vHalf * (width / height)
  const sinElevation = WIDE_DIR.y // WIDE_DIR is a unit vector, so this is the sine of its tilt
  const left = (16 + LABEL_HALF_WIDTH) / width
  const right = 1 - ((width >= 768 ? 48 : 16) + LABEL_HALF_WIDTH) / width // the stop dots sit on the right from md up
  const top = overviewBand.top
  const bottom = Math.max(overviewBand.bottom, top + 0.2)
  const look = routeCenter.clone()
  let dist = 40
  const v = new THREE.Vector3()
  for (let i = 0; i < 10; i++) {
    cam.position.copy(look).addScaledVector(WIDE_DIR, dist)
    cam.lookAt(look)
    cam.updateMatrixWorld()
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (const p of points) {
      v.copy(p).project(cam)
      const sx = (v.x + 1) / 2
      const sy = (1 - v.y) / 2 // from the top, like the band
      minX = Math.min(minX, sx)
      maxX = Math.max(maxX, sx)
      minY = Math.min(minY, sy)
      maxY = Math.max(maxY, sy)
    }
    // Slide the aim so the points centre in the band (on-screen size scales with 1/dist), then zoom to fit.
    look.x += ((minX + maxX) / 2 - (left + right) / 2) * 2 * dist * hHalf
    look.z += ((minY + maxY) / 2 - (top + bottom) / 2) * ((2 * dist * vHalf) / sinElevation)
    dist *= Math.max((maxX - minX) / (right - left), (maxY - minY) / (bottom - top))
  }
  return { look, dist }
}

// ── Map ──────────────────────────────────────────────────────────────────────
// Height map shared by everything that sits on the land.
function useTerrain(): { texture: THREE.Texture; heightAt: HeightAt } {
  const texture = useTexture(terrainUrl)
  const heightAt = useMemo(() => heightSampler(texture.image), [texture])
  return { texture, heightAt }
}

// Ground level (top of the land) at a scene position.
const groundY = (heightAt: HeightAt, x: number, z: number) => LAND_TOP + heightAt(x, z)

function Land() {
  // Coastline walls from the flat outlines; their top caps are hidden under the terrain.
  const walls = useMemo(() => {
    const shapes: THREE.Shape[] = []
    for (const poly of basemap.land.coordinates as number[][][][]) {
      const ring = poly[0]
      if (ring.length < 4) continue
      shapes.push(new THREE.Shape(ring.map(([lon, lat]) => {
        const [x, z] = toXZ(lon, lat)
        return new THREE.Vector2(x, -z)
      })))
    }
    const g = new THREE.ExtrudeGeometry(shapes, { depth: LAND_TOP, bevelEnabled: false, curveSegments: 1 })
    g.rotateX(-Math.PI / 2) // shape (x, -z) → world (x, height, z)
    return g
  }, [])
  // The land surface: a grid over the relief's extent, raised by terrain.png on the GPU and
  // cut to the coastline by its land mask. Its UVs line up with satellite.jpg and terrain.png.
  const surface = useMemo(() => {
    const segZ = Math.round((TERRAIN_SEGMENTS * relief.depth) / relief.width)
    const g = new THREE.PlaneGeometry(relief.width, relief.depth, TERRAIN_SEGMENTS, segZ)
    g.rotateX(-Math.PI / 2)
    g.translate(relief.x0 + relief.width / 2, LAND_TOP, relief.z0 + relief.depth / 2)
    return g
  }, [])
  const map = useTexture(satelliteUrl, (t) => {
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
  })
  const { texture: terrain } = useTerrain()
  // ExtrudeGeometry groups: 0 = top/bottom caps (hidden), 1 = coastline walls.
  return (
    <>
      <mesh geometry={walls}>
        <meshStandardMaterial attach="material-0" visible={false} />
        <meshStandardMaterial attach="material-1" color="#c9d3df" roughness={1} />
      </mesh>
      <mesh geometry={surface}>
        <meshStandardMaterial
          map={map}
          displacementMap={terrain}
          displacementScale={TERRAIN_HEIGHT}
          alphaMap={terrain}
          alphaTest={0.5}
          roughness={1}
          polygonOffset
          polygonOffsetFactor={1}
          polygonOffsetUnits={1}
        />
      </mesh>
    </>
  )
}

const DRAPE_STEP = 0.05 // max segment length when draping lines over the terrain

function lineGeometry(lines: number[][][], lift: number, heightAt: HeightAt) {
  const pos: number[] = []
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const [x1, z1] = toXZ(line[i - 1][0], line[i - 1][1])
      const [x2, z2] = toXZ(line[i][0], line[i][1])
      // Split long straight borders so they follow the ground instead of cutting through hills.
      const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, z2 - z1) / DRAPE_STEP))
      for (let k = 0; k < steps; k++) {
        const xa = x1 + ((x2 - x1) * k) / steps, za = z1 + ((z2 - z1) * k) / steps
        const xb = x1 + ((x2 - x1) * (k + 1)) / steps, zb = z1 + ((z2 - z1) * (k + 1)) / steps
        pos.push(xa, groundY(heightAt, xa, za) + lift, za, xb, groundY(heightAt, xb, zb) + lift, zb)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  return g
}

function Borders() {
  const { heightAt } = useTerrain()
  const states = useMemo(() => lineGeometry(basemap.states.coordinates as number[][][], 0.008, heightAt), [heightAt])
  const borders = useMemo(() => lineGeometry(basemap.borders.coordinates as number[][][], 0.01, heightAt), [heightAt])
  return (
    <>
      <lineSegments geometry={states}>
        <lineBasicMaterial color="#8ea3c2" transparent opacity={0.55} />
      </lineSegments>
      <lineSegments geometry={borders}>
        <lineBasicMaterial color="#5f7799" />
      </lineSegments>
    </>
  )
}

// ── Route: faint dashed full path, gold path drawn up to the car ─────────────
function Route() {
  const tube = useRef<THREE.Mesh>(null)
  const { heightAt } = useTerrain()
  const segs = LAST * 90
  const geo = useMemo(() => {
    // Built on the flat route, then each vertex lifted by the ground height under it.
    const g = new THREE.TubeGeometry(curve, segs, 0.035, 6, false)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + heightAt(pos.getX(i), pos.getZ(i)))
    g.computeVertexNormals()
    return g
  }, [segs, heightAt])
  const pts = useMemo(() => curve.getPoints(LAST * 60).map((v) => new THREE.Vector3(v.x, v.y + heightAt(v.x, v.z), v.z)), [heightAt])
  const shown = useRef(0)
  useFrame((_, dt) => {
    shown.current = damp(shown.current, routeProgress() / LAST, 4, dt)
    const total = geo.index ? geo.index.count : 0
    geo.setDrawRange(0, Math.floor((total * arcFraction(shown.current)) / 6) * 6)
  })
  return (
    <>
      {/* Bright enough to read over the dark satellite land as well as the snow. */}
      <Line points={pts} color="#ffffff" lineWidth={2.2} dashed dashSize={0.25} gapSize={0.18} transparent opacity={0.85} />
      <mesh ref={tube} geometry={geo}>
        <meshStandardMaterial color="#ffcc66" emissive="#ffb43d" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
    </>
  )
}

// ── Stops: little Christmas trees that light up once the car arrives ─────────
// Consecutive stops closer than this share one label spot: only the member nearest the
// current scroll position shows its label, so names don't print on top of each other.
const LABEL_CLEARANCE = 0.55 // scene units
const labelGroups: number[][] = []
stops.forEach((s, i) => {
  const group = labelGroups[labelGroups.length - 1]
  const prev = i > 0 ? stops[i - 1] : null
  const near = prev && toWorld(s.lon, s.lat).distanceTo(toWorld(prev.lon, prev.lat)) < LABEL_CLEARANCE
  if (near && group) group.push(i)
  else labelGroups.push([i])
})
const labelGroupOf = (index: number) => labelGroups.find((g) => g.includes(index)) ?? [index]
function showsLabel(index: number) {
  const group = labelGroupOf(index)
  if (group.length === 1) return true
  const current = scroll.t - 1 // stop i is centred on screen t = i + 1
  const nearest = group.reduce((best, m) => (Math.abs(m - current) < Math.abs(best - current) ? m : best))
  return nearest === index
}

// Neighbouring trees' tap areas overlap, and the one closest to the camera is reported first.
// Go to the tree nearest the pointer instead, so a tap opens the stop it was aimed at.
function nearestTree(e: ThreeEvent<MouseEvent>) {
  const centre = new THREE.Vector3()
  let best = e.eventObject
  let bestDistance = Infinity
  for (const { eventObject } of e.intersections) {
    if (eventObject.userData.stop === undefined) continue
    eventObject.getWorldPosition(centre).y += 0.3 // the middle of the tree, not its foot
    const distance = e.ray.distanceSqToPoint(centre)
    if (distance < bestDistance) {
      best = eventObject
      bestDistance = distance
    }
  }
  return best.userData.stop as number
}

function Pin({ index }: { index: number }) {
  const s = stops[index]
  const { heightAt } = useTerrain()
  const pos = useMemo(() => {
    const v = toWorld(s.lon, s.lat)
    return v.setY(groundY(heightAt, v.x, v.z))
  }, [s, heightAt])
  const routeIndex = index + (home ? 1 : 0)
  const star = useRef<THREE.MeshStandardMaterial>(null)
  const group = useRef<THREE.Group>(null)
  const label = useRef<HTMLDivElement>(null)
  // Clicking a tree or its name tag goes to that stop. The intro and closing screens let clicks
  // through to the map; the stop screens don't, so this only fires from the overview.
  const hover = (on: boolean) => (document.body.style.cursor = on ? 'pointer' : '')
  const go = (i = index) => {
    hover(false)
    scrollToScreen(i + 1)
  }
  useFrame(({ clock }, dt) => {
    const reached = routeProgress() >= routeIndex - 0.05
    const focus = Math.max(0, 1 - Math.abs(scroll.t - (index + 1)))
    if (star.current) {
      const target = reached ? 2.4 + Math.sin(clock.elapsedTime * 3 + index) * 0.6 : 0.15
      star.current.emissiveIntensity = damp(star.current.emissiveIntensity, target, 6, dt)
    }
    if (group.current) group.current.scale.setScalar(damp(group.current.scale.x, 1 + 0.35 * focus, 6, dt))
    if (label.current) {
      const shown = showsLabel(index)
      label.current.style.opacity = !shown ? '0' : String(reached || focus > 0.2 ? 1 : 0.55)
      label.current.style.pointerEvents = shown ? 'auto' : 'none' // a hidden tag shouldn't catch clicks
    }
  })
  return (
    <group position={pos}>
      <group
        ref={group}
        userData={{ stop: index }}
        onClick={(e) => {
          e.stopPropagation()
          go(nearestTree(e))
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          hover(true)
        }}
        onPointerOut={() => hover(false)}
      >
        {/* Invisible, finger-sized tap target: the tree itself is tiny on the overview. */}
        <mesh position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.7, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 0.1, 6]} />
          <meshStandardMaterial color="#5b3a24" />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <coneGeometry args={[0.16, 0.28, 7]} />
          <meshStandardMaterial color="#17573c" flatShading />
        </mesh>
        <mesh position={[0, 0.37, 0]}>
          <coneGeometry args={[0.11, 0.22, 7]} />
          <meshStandardMaterial color="#1d6a49" flatShading />
        </mesh>
        <mesh position={[0, 0.51, 0]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial ref={star} color="#ffe39a" emissive="#ffc44d" emissiveIntensity={0.15} toneMapped={false} />
        </mesh>
      </group>
      <Html position={[0, 0.8, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div
          ref={label}
          onClick={() => go()}
          className="cursor-pointer whitespace-nowrap rounded-full bg-[#081226]/75 px-2 py-0.5 text-[11px] font-semibold text-white shadow transition hover:bg-[#f6c96b] hover:text-[#081226]"
        >
          {s.place}
        </div>
      </Html>
    </group>
  )
}

function Home() {
  const { heightAt } = useTerrain()
  if (!home) return null
  const pos = toWorld(home.lon, home.lat)
  pos.setY(groundY(heightAt, pos.x, pos.z))
  return (
    <group position={pos}>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.24, 0.2, 0.22]} />
        <meshStandardMaterial color="#f2e6d0" />
      </mesh>
      <mesh position={[0, 0.27, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.21, 0.16, 4]} />
        <meshStandardMaterial color="#b3263a" flatShading />
      </mesh>
      <mesh position={[0, 0.08, 0.112]}>
        <planeGeometry args={[0.07, 0.08]} />
        <meshStandardMaterial color="#ffd27a" emissive="#ffb43d" emissiveIntensity={2} toneMapped={false} />
      </mesh>
      <Html position={[0, 0.62, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded-full bg-[#081226]/75 px-2 py-0.5 text-[11px] font-semibold text-white shadow">
          Home · {home.place}
        </div>
      </Html>
    </group>
  )
}

// ── The car, with a tree tied to the roof ─────────────────────────────────────
function Car({ carRef }: { carRef: RefObject<THREE.Group | null> }) {
  const wheels: [number, number, number][] = [
    [0.17, 0.07, 0.19],
    [-0.17, 0.07, 0.19],
    [0.17, 0.07, -0.19],
    [-0.17, 0.07, -0.19],
  ]
  return (
    <group ref={carRef}>
      <group scale={1.15}>
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.32, 0.13, 0.6]} />
          <meshStandardMaterial color="#c8323c" roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.25, -0.04]}>
          <boxGeometry args={[0.28, 0.12, 0.32]} />
          <meshStandardMaterial color="#cfe3ff" roughness={0.2} metalness={0.4} />
        </mesh>
        {wheels.map((p, i) => (
          <mesh key={i} position={p} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 12]} />
            <meshStandardMaterial color="#1a1a1a" />
          </mesh>
        ))}
        {/* tree strapped to the roof, trunk at the back */}
        <mesh position={[0, 0.36, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.09, 0.46, 7]} />
          <meshStandardMaterial color="#1d6a49" flatShading />
        </mesh>
        <mesh position={[0, 0.36, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.08, 6]} />
          <meshStandardMaterial color="#5b3a24" />
        </mesh>
        {[-0.08, 0.06].map((z, i) => (
          <mesh key={i} position={[0, 0.355, z]}>
            <boxGeometry args={[0.3, 0.012, 0.018]} />
            <meshStandardMaterial color="#e0b64a" />
          </mesh>
        ))}
        {[-0.1, 0.1].map((x, i) => (
          <mesh key={i} position={[x, 0.13, 0.305]}>
            <sphereGeometry args={[0.03, 10, 10]} />
            <meshStandardMaterial color="#fff6d6" emissive="#fff0b3" emissiveIntensity={3} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

// ── The camper trailer towed behind the car (dark off-road box with a pop-top) ─
function Trailer({ trailerRef }: { trailerRef: RefObject<THREE.Group | null> }) {
  return (
    <group ref={trailerRef}>
      <group scale={1.15}>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.28, 0.14, 0.36]} />
          <meshStandardMaterial color="#3a3f47" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.245, -0.01]}>
          <boxGeometry args={[0.27, 0.05, 0.32]} />
          <meshStandardMaterial color="#23272e" roughness={0.9} />
        </mesh>
        {[-0.165, 0.165].map((x, i) => (
          <mesh key={i} position={[x, 0.07, -0.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 12]} />
            <meshStandardMaterial color="#1a1a1a" />
          </mesh>
        ))}
        {/* tongue reaching forward to the hitch */}
        <mesh position={[0, 0.1, 0.25]}>
          <boxGeometry args={[0.03, 0.025, 0.16]} />
          <meshStandardMaterial color="#2b2b2b" />
        </mesh>
        {[-0.1, 0.1].map((x, i) => (
          <mesh key={i} position={[x, 0.14, -0.185]}>
            <sphereGeometry args={[0.022, 10, 10]} />
            <meshStandardMaterial color="#ff4d4d" emissive="#ff2a2a" emissiveIntensity={2} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Snow({ follow, count = 1600 }: { follow: RefObject<THREE.Vector3>; count?: number }) {
  const ref = useRef<THREE.Points>(null)
  const { positions, speeds } = useMemo(() => {
    let seed = 3
    const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (r() - 0.5) * 34
      positions[i * 3 + 1] = r() * 16
      positions[i * 3 + 2] = (r() - 0.5) * 30
      speeds[i] = 0.4 + r() * 0.8
    }
    return { positions, speeds }
  }, [count])
  const sprite = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.5, 'rgba(255,255,255,0.6)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(c)
  }, [])
  useFrame(({ clock }, dt) => {
    const pts = ref.current
    if (!pts) return
    pts.position.set(follow.current.x, 0, follow.current.z)
    const arr = pts.geometry.attributes.position.array as Float32Array
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= speeds[i] * dt
      arr[i * 3] += Math.sin(t * 0.6 + i) * 0.003
      if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 16
    }
    pts.geometry.attributes.position.needsUpdate = true
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={sprite} size={0.12} sizeAttenuation transparent depthWrite={false} opacity={0.9} />
    </points>
  )
}

// ── Drives the car and the camera from the scroll position ───────────────────
const HITCH_OFFSET = 0.36 // car centre → rear bumper, scene units
const TOW_DIST = 0.74 // car centre → trailer centre, measured along the route
const WHEELBASE_HALF = 0.25 // how far ahead/behind centre to sample the ground for pitch

// Nose-up angle for a vehicle at (x, z) facing `heading`, from the ground just ahead and behind.
function slopePitch(heightAt: HeightAt, x: number, z: number, heading: number) {
  const dx = Math.sin(heading) * WHEELBASE_HALF
  const dz = Math.cos(heading) * WHEELBASE_HALF
  return Math.atan2(heightAt(x + dx, z + dz) - heightAt(x - dx, z - dz), 2 * WHEELBASE_HALF)
}

function Rig() {
  const car = useRef<THREE.Group>(null)
  const trailer = useRef<THREE.Group>(null)
  const trailerPos = useMemo(() => new THREE.Vector3(), [])
  const { heightAt } = useTerrain()
  const { camera, size } = useThree()
  const p = useRef(routeProgress())
  const heading = useRef(0)
  const look = useRef(new THREE.Vector3().copy(routeCenter))
  const camTarget = useMemo(() => new THREE.Vector3(), [])
  const lookTarget = useMemo(() => new THREE.Vector3(), [])
  const tangent = useMemo(() => new THREE.Vector3(), [])
  // Every tree on the ground plus the top of its name tag, for framing the wide shot.
  const overviewPoints = useMemo(
    () =>
      [...stops, ...(home ? [home] : [])].flatMap((s) => {
        const g = toWorld(s.lon, s.lat)
        g.setY(groundY(heightAt, g.x, g.z))
        return [g, g.clone().setY(g.y + 1.0)]
      }),
    [heightAt],
  )
  const overview = useRef({ key: '', look: new THREE.Vector3(), dist: 0 })

  useFrame(({ clock }, dt) => {
    const t = scroll.t
    const aspect = size.width / size.height
    const portrait = aspect < 0.85
    const wide = aspect > 1.15

    // Car along the route
    p.current = damp(p.current, routeProgress(), 3.2, dt)
    const u = clamp(p.current / LAST, 0, 1)
    const pos = curve.getPoint(u)
    curve.getTangent(Math.min(u, 0.999), tangent)
    const target = Math.atan2(tangent.x, tangent.z)
    let diff = target - heading.current
    diff = Math.atan2(Math.sin(diff), Math.cos(diff))
    heading.current += diff * Math.min(1, dt * 8)
    const bounce = Math.abs(Math.sin(clock.elapsedTime * 9)) * 0.012
    const carGround = groundY(heightAt, pos.x, pos.z)
    if (car.current) {
      car.current.position.set(pos.x, carGround + bounce, pos.z)
      car.current.rotation.set(-slopePitch(heightAt, pos.x, pos.z, heading.current), heading.current, 0, 'YXZ')
    }

    // Trailer: rides the route a fixed distance behind the car (extending straight back
    // before the first stop) and pivots to point at the hitch, so it swings through bends.
    if (trailer.current) {
      const total = arcLengths[ARC_DIVISIONS]
      const s = arcFraction(u) * total - TOW_DIST
      if (s >= 0) curve.getPointAt(s / total, trailerPos)
      else curve.getPoint(0, trailerPos).addScaledVector(curve.getTangent(0), s)
      const hitchX = pos.x - Math.sin(heading.current) * HITCH_OFFSET
      const hitchZ = pos.z - Math.cos(heading.current) * HITCH_OFFSET
      const trailerHeading = Math.atan2(hitchX - trailerPos.x, hitchZ - trailerPos.z)
      trailer.current.position.set(trailerPos.x, groundY(heightAt, trailerPos.x, trailerPos.z) + bounce * 0.6, trailerPos.z)
      trailer.current.rotation.set(-slopePitch(heightAt, trailerPos.x, trailerPos.z, trailerHeading), trailerHeading, 0, 'YXZ')
    }

    // Camera: follow the car, wide shot on the intro and closing screens
    const ends = Math.max(clamp(1 - t, 0, 1), clamp(t - N, 0, 1))
    const followLook = new THREE.Vector3(pos.x - (wide ? 2.4 : 0), carGround - LAND_TOP, pos.z + (portrait ? 2.2 : 0))
    const followCam = followLook.clone().add(portrait ? new THREE.Vector3(0, 9, 8.5) : new THREE.Vector3(0, 6, 6.2))
    // Fit the whole route between the title and the buttons; refit when the screen or that band changes.
    const key = `${size.width}x${size.height}:${overviewBand.version}`
    if (overview.current.key !== key) {
      const fov = (camera as THREE.PerspectiveCamera).fov
      overview.current = { key, ...fitOverview(overviewPoints, fov, size.width, size.height) }
    }
    const wideLook = overview.current.look
    const wideCam = wideLook.clone().addScaledVector(WIDE_DIR, overview.current.dist)
    lookTarget.lerpVectors(followLook, wideLook, ends)
    camTarget.lerpVectors(followCam, wideCam, ends)

    camera.position.x = damp(camera.position.x, camTarget.x, 3, dt)
    camera.position.y = damp(camera.position.y, camTarget.y, 3, dt)
    camera.position.z = damp(camera.position.z, camTarget.z, 3, dt)
    look.current.x = damp(look.current.x, lookTarget.x, 3, dt)
    look.current.y = damp(look.current.y, lookTarget.y, 3, dt)
    look.current.z = damp(look.current.z, lookTarget.z, 3, dt)
    camera.lookAt(look.current)
  })

  return (
    <>
      <Car carRef={car} />
      <Trailer trailerRef={trailer} />
      <Snow follow={look} />
    </>
  )
}

export default function Scene() {
  return (
    <>
      <color attach="background" args={['#081226']} />
      <fog attach="fog" args={['#081226', 60, 170]} />
      <hemisphereLight args={['#b9ccff', '#203252', 0.9]} />
      <directionalLight position={[-12, 20, 10]} intensity={1.3} color="#dbe6ff" />
      <ambientLight intensity={0.25} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0d2142" roughness={0.9} />
      </mesh>
      <Land />
      <Borders />
      <Route />
      <Home />
      {stops.map((_, i) => (
        <Pin key={i} index={i} />
      ))}
      <Rig />

      <EffectComposer>
        <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.85} luminanceSmoothing={0.2} />
        <Vignette offset={0.25} darkness={0.65} />
      </EffectComposer>
    </>
  )
}
