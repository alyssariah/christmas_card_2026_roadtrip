import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import basemap from './data/basemap.json'
import { toXZ, toWorld } from './geo'
import { home, stops } from './stops'
import { scroll } from './scroll'

const clamp = THREE.MathUtils.clamp
const damp = THREE.MathUtils.damp
const LAND_TOP = 0.08
const ROUTE_Y = LAND_TOP + 0.04

// Route points: home (optional) then every stop.
const places = [...(home ? [home] : []), ...stops]
const OFFSET = home ? 0 : 1 // screen t → route index
const LAST = places.length - 1
const N = stops.length
const routePts = places.map((p) => toWorld(p.lon, p.lat, ROUTE_Y))
const curve = new THREE.CatmullRomCurve3(routePts, false, 'catmullrom', 0.2)
const routeProgress = () => clamp(scroll.t - OFFSET, 0, LAST) // in stops along the route

const bbox = new THREE.Box3().setFromPoints(routePts)
const routeCenter = bbox.getCenter(new THREE.Vector3())
const routeSize = bbox.getSize(new THREE.Vector3())
const WIDE_DIR = new THREE.Vector3(0, 0.82, 0.57).normalize()

// ── Map ──────────────────────────────────────────────────────────────────────
function Land() {
  const geo = useMemo(() => {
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
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#e3ebf5" roughness={1} />
    </mesh>
  )
}

function lineGeometry(lines: number[][][], y: number) {
  const pos: number[] = []
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const [x1, z1] = toXZ(line[i - 1][0], line[i - 1][1])
      const [x2, z2] = toXZ(line[i][0], line[i][1])
      pos.push(x1, y, z1, x2, y, z2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  return g
}

function Borders() {
  const states = useMemo(() => lineGeometry(basemap.states.coordinates as number[][][], LAND_TOP + 0.005), [])
  const borders = useMemo(() => lineGeometry(basemap.borders.coordinates as number[][][], LAND_TOP + 0.006), [])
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
  const segs = LAST * 90
  const geo = useMemo(() => new THREE.TubeGeometry(curve, segs, 0.035, 6, false), [segs])
  const pts = useMemo(() => curve.getPoints(LAST * 60), [])
  const shown = useRef(0)
  useFrame((_, dt) => {
    shown.current = damp(shown.current, routeProgress() / LAST, 4, dt)
    const total = geo.index ? geo.index.count : 0
    geo.setDrawRange(0, Math.floor((total * shown.current) / 6) * 6)
  })
  return (
    <>
      <Line points={pts} color="#ffffff" lineWidth={1.5} dashed dashSize={0.25} gapSize={0.18} transparent opacity={0.45} />
      <mesh ref={tube} geometry={geo}>
        <meshStandardMaterial color="#ffcc66" emissive="#ffb43d" emissiveIntensity={1.6} toneMapped={false} />
      </mesh>
    </>
  )
}

// ── Stops: little Christmas trees that light up once the car arrives ─────────
function Pin({ index }: { index: number }) {
  const s = stops[index]
  const pos = useMemo(() => toWorld(s.lon, s.lat, LAND_TOP), [s])
  const routeIndex = index + (home ? 1 : 0)
  const star = useRef<THREE.MeshStandardMaterial>(null)
  const group = useRef<THREE.Group>(null)
  const label = useRef<HTMLDivElement>(null)
  useFrame(({ clock }, dt) => {
    const reached = routeProgress() >= routeIndex - 0.05
    const focus = Math.max(0, 1 - Math.abs(scroll.t - (index + 1)))
    if (star.current) {
      const target = reached ? 2.4 + Math.sin(clock.elapsedTime * 3 + index) * 0.6 : 0.15
      star.current.emissiveIntensity = damp(star.current.emissiveIntensity, target, 6, dt)
    }
    if (group.current) group.current.scale.setScalar(damp(group.current.scale.x, 1 + 0.35 * focus, 6, dt))
    if (label.current) label.current.style.opacity = String(reached || focus > 0.2 ? 1 : 0.55)
  })
  return (
    <group position={pos}>
      <group ref={group}>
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
        <div ref={label} className="whitespace-nowrap rounded-full bg-[#081226]/75 px-2 py-0.5 text-[11px] font-semibold text-white shadow transition-opacity">
          {s.place}
        </div>
      </Html>
    </group>
  )
}

function Home() {
  if (!home) return null
  const pos = toWorld(home.lon, home.lat, LAND_TOP)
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
function Rig() {
  const car = useRef<THREE.Group>(null)
  const { camera, size } = useThree()
  const p = useRef(routeProgress())
  const heading = useRef(0)
  const look = useRef(new THREE.Vector3().copy(routeCenter))
  const camTarget = useMemo(() => new THREE.Vector3(), [])
  const lookTarget = useMemo(() => new THREE.Vector3(), [])
  const tangent = useMemo(() => new THREE.Vector3(), [])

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
    if (car.current) {
      car.current.position.set(pos.x, LAND_TOP + Math.abs(Math.sin(clock.elapsedTime * 9)) * 0.012, pos.z)
      car.current.rotation.y = heading.current
    }

    // Camera: follow the car, wide shot on the intro and closing screens
    const ends = Math.max(clamp(1 - t, 0, 1), clamp(t - N, 0, 1))
    const followLook = new THREE.Vector3(pos.x - (wide ? 2.4 : 0), 0, pos.z + (portrait ? 2.2 : 0))
    const followCam = followLook.clone().add(portrait ? new THREE.Vector3(0, 9, 8.5) : new THREE.Vector3(0, 6, 6.2))
    // Fit the whole route on screen, leaving room for the title above it.
    const vHalf = Math.tan(((camera as THREE.PerspectiveCamera).fov * Math.PI) / 360)
    const hHalf = vHalf * aspect
    const fitW = ((routeSize.x + 3) / 2 / hHalf) * (portrait ? 1.45 : 1.1)
    const fitD = ((routeSize.z + 3) / 2 / vHalf) * (portrait ? 1.25 : 1.45)
    const dist = Math.max(fitW, fitD)
    const wideLook = routeCenter.clone().add(new THREE.Vector3(0, 0, -dist * (portrait ? 0.1 : 0.07)))
    const wideCam = wideLook.clone().addScaledVector(WIDE_DIR, dist)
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
