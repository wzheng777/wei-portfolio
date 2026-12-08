import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Line, Text, PerformanceMonitor, QuadraticBezierLine, RoundedBox, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import type { Line2 } from 'three-stdlib'
import { scrollState } from '../lib/motion'
import avatarUrl from '../assets/wei-avatar.webp'
import fontUrl from '../assets/space-grotesk-semibold.ttf?url'

/* Soft clay studio palette: periwinkle stage, cream slabs, bold orange, navy phone, green glow from Wei's laptop */
const C = {
  bg: '#B3BFE9',
  cream: '#FBF6EC',
  cream2: '#F1EADC',
  slabEdge: '#E2D6BF',
  orange: '#F26B1D',
  navy: '#1E2747',
  navy2: '#2B3561',
  blue: '#3A4570',
  silver: '#C9CEDB',
  green: '#1FAE55',
  orbit: '#7F8DD0',
}

function rng(seed: number) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

function softTexture(rgb: string, a0: number) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, `rgba(${rgb},${a0})`)
  grad.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function roundedPath(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

/* ---------- the Android platform stack (bottom to top) and the phone ---------- */
const LAYERS = ['Bootloader', 'Linux kernel', 'System services / HAL', 'Framework', 'Apps']
const SLAB_W = 4.4
const SLAB_D = 3.0
const SLAB_H = 0.26
const STEP = 0.38
const SLAB_Z = 0.3 // front edge sits at SLAB_Z + SLAB_D / 2 = 2.2
const stackTop = STEP * LAYERS.length - (STEP - SLAB_H) // 2.06

const PHONE_W = 1.6
const PHONE_H = 3.2
const PHONE_D = 0.17
const PHONE_Y = stackTop + PHONE_H / 2 + 0.02
const PHONE_TOP = PHONE_Y + PHONE_H / 2

function appScreenTexture() {
  const W = 512, H = 1024
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')!
  g.fillStyle = '#FBF6EC'; g.fillRect(0, 0, W, H)
  // status bar + punch-hole camera
  g.fillStyle = '#1E2747'
  roundedPath(g, 196, 30, 120, 30, 15); g.fill()
  g.fillStyle = '#3A4570'
  roundedPath(g, 40, 36, 70, 18, 9); g.fill()
  roundedPath(g, 400, 36, 72, 18, 9); g.fill()
  // header card (navy) with an orange action
  g.fillStyle = '#1E2747'; roundedPath(g, 32, 96, 448, 220, 36); g.fill()
  g.fillStyle = '#FBF6EC'; roundedPath(g, 68, 140, 250, 26, 13); g.fill()
  g.fillStyle = '#9AA8E0'; roundedPath(g, 68, 184, 170, 18, 9); g.fill()
  g.fillStyle = '#F26B1D'; roundedPath(g, 68, 232, 140, 48, 24); g.fill()
  // tile row
  const tiles = ['#F26B1D', '#B3BFE9', '#1FAE55']
  tiles.forEach((col, i) => {
    g.fillStyle = col; roundedPath(g, 32 + i * 154, 352, 140, 140, 34); g.fill()
  })
  // list cards
  for (let i = 0; i < 3; i++) {
    const y = 528 + i * 126
    g.fillStyle = '#F1EADC'; roundedPath(g, 32, y, 448, 106, 30); g.fill()
    g.fillStyle = i === 1 ? '#1FAE55' : '#B3BFE9'
    g.beginPath(); g.arc(86, y + 53, 30, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#1E2747'; roundedPath(g, 140, y + 30, 230 - i * 30, 20, 10); g.fill()
    g.fillStyle = '#A7A58F'; roundedPath(g, 140, y + 62, 300 - i * 40, 14, 7); g.fill()
  }
  // bottom nav bar
  g.fillStyle = '#F1EADC'; roundedPath(g, 32, 912, 448, 80, 40); g.fill()
  ;['#F26B1D', '#1E2747', '#1E2747', '#1E2747'].forEach((col, i) => {
    g.fillStyle = col; g.beginPath(); g.arc(104 + i * 101, 952, 18, 0, Math.PI * 2); g.fill()
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Crisp label: drei <Text> (troika SDF) with the site's Space Grotesk, self-hosted. */
function Label({ text, position, color = C.navy, size = 0.19, anchorX = 'left' }: { text: string; position: [number, number, number]; color?: string; size?: number; anchorX?: 'left' | 'center' | 'right' }) {
  return (
    <Text font={fontUrl} fontSize={size} color={color} anchorX={anchorX} anchorY="middle" position={position}>
      {text}
    </Text>
  )
}

function Stack({ quality, reduced }: { quality: 'high' | 'low'; reduced: boolean }) {
  const slabColors = ['#E4D8C2', '#E9DECB', '#EFE6D6', '#F5EDE0', C.cream]
  const n = quality === 'high' ? 16 : 8
  const pulses = useMemo(() => {
    const r = rng(5)
    return Array.from({ length: 16 }, () => ({
      x: (r() - 0.5) * (SLAB_W - 0.8),
      z: SLAB_Z + (r() - 0.5) * (SLAB_D - 0.8),
      p: r(),
      speed: 0.12 + r() * 0.1,
    }))
  }, [])
  const core = useRef<THREE.InstancedMesh>(null)
  const halo = useRef<THREE.InstancedMesh>(null)
  const o = useMemo(() => new THREE.Object3D(), [])
  useFrame((_, dt) => {
    const step = reduced ? 0 : Math.min(dt, 0.05)
    for (let i = 0; i < n; i++) {
      const p = pulses[i]
      p.p = (p.p + step * p.speed) % 1
      // rise from the bootloader slab, fading into the bottom of the phone
      const y = 0.1 + p.p * (stackTop + 0.25)
      const fade = Math.min(1, p.p / 0.12, (1 - p.p) / 0.2)
      o.position.set(p.x, y, p.z)
      o.scale.setScalar(Math.max(0.001, fade))
      o.updateMatrix()
      core.current?.setMatrixAt(i, o.matrix)
      halo.current?.setMatrixAt(i, o.matrix)
    }
    if (core.current) { core.current.count = n; core.current.instanceMatrix.needsUpdate = true }
    if (halo.current) { halo.current.count = n; halo.current.instanceMatrix.needsUpdate = true }
  })
  return (
    <group>
      {/* floor disc under the stack */}
      <mesh position={[0, -0.06, SLAB_Z]}>
        <cylinderGeometry args={[4.6, 4.8, 0.12, 64]} />
        <meshStandardMaterial color="#DDE2F6" roughness={0.95} />
      </mesh>
      {LAYERS.map((name, i) => {
        const y = SLAB_H / 2 + i * STEP
        return (
          <group key={name}>
            <RoundedBox args={[SLAB_W, SLAB_H, SLAB_D]} radius={0.12} smoothness={4} position={[0, y, SLAB_Z]}>
              <meshStandardMaterial color={slabColors[i]} roughness={0.92} metalness={0} />
            </RoundedBox>
            {/* labels sit on the left of the front face so the longest one ("System services / HAL") never runs off screen */}
            <mesh position={[-SLAB_W / 2 + 0.32, y, SLAB_Z + SLAB_D / 2 + 0.005]}>
              <boxGeometry args={[0.04, SLAB_H * 0.55, 0.02]} />
              <meshStandardMaterial color={C.orange} roughness={0.8} />
            </mesh>
            <Label text={name} size={0.17} position={[-SLAB_W / 2 + 0.42, y, SLAB_Z + SLAB_D / 2 + 0.01]} />
          </group>
        )
      })}
      <instancedMesh ref={core} args={[undefined, undefined, 16]} frustumCulled={false}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshBasicMaterial color={C.green} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={halo} args={[undefined, undefined, 16]} frustumCulled={false}>
        <sphereGeometry args={[0.15, 12, 12]} />
        <meshBasicMaterial color={C.green} transparent opacity={0.25} depthWrite={false} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

function Phone({ reduced }: { reduced: boolean }) {
  const screen = useMemo(appScreenTexture, [])
  const tilt = useRef<THREE.Group>(null)
  useFrame((state, dt) => {
    const g = tilt.current
    if (!g) return
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3)
    const ry = -0.22 + (reduced ? 0 : state.pointer.x * 0.1)
    const rx = 0.02 + (reduced ? 0 : -state.pointer.y * 0.04)
    g.rotation.y += (ry - g.rotation.y) * k
    g.rotation.x += (rx - g.rotation.x) * k
  })
  const sw = PHONE_W - 0.12
  const sh = PHONE_H - 0.12
  return (
    <group position={[0, PHONE_Y, SLAB_Z]} ref={tilt} rotation={[0.02, -0.22, 0]}>
      <RoundedBox args={[PHONE_W, PHONE_H, PHONE_D]} radius={0.08} smoothness={5}>
        <meshStandardMaterial color={C.navy} roughness={0.6} metalness={0.05} />
      </RoundedBox>
      {/* screen */}
      <mesh position={[0, 0, PHONE_D / 2 + 0.004]}>
        <planeGeometry args={[sw, sh]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      {/* soft rounded corners overlay via a dark bezel strip is the body itself; side buttons */}
      <mesh position={[PHONE_W / 2 + 0.015, 0.55, 0]}>
        <boxGeometry args={[0.03, 0.5, 0.06]} />
        <meshStandardMaterial color={C.navy2} roughness={0.6} />
      </mesh>
      <mesh position={[PHONE_W / 2 + 0.015, -0.15, 0]}>
        <boxGeometry args={[0.03, 0.3, 0.06]} />
        <meshStandardMaterial color={C.navy2} roughness={0.6} />
      </mesh>
    </group>
  )
}

/* ---------- floating app cards orbiting the phone, reacting to the pointer ---------- */
function appCardTexture(kind: number) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = kind === 3 ? '#1E2747' : '#FBF6EC'
  roundedPath(g, 6, 6, 244, 244, 52); g.fill()
  if (kind === 0) {
    g.fillStyle = '#F26B1D'; roundedPath(g, 40, 40, 176, 110, 26); g.fill()
    g.fillStyle = '#1E2747'; roundedPath(g, 40, 172, 130, 18, 9); g.fill()
    g.fillStyle = '#B3BFE9'; roundedPath(g, 40, 202, 90, 14, 7); g.fill()
  } else if (kind === 1) {
    ;['#B3BFE9', '#1FAE55', '#F26B1D', '#1E2747'].forEach((col, i) => {
      g.fillStyle = col; roundedPath(g, 46 + (i % 2) * 88, 46 + Math.floor(i / 2) * 88, 76, 76, 22); g.fill()
    })
  } else if (kind === 2) {
    g.strokeStyle = '#F26B1D'; g.lineWidth = 16; g.lineCap = 'round'
    g.beginPath(); g.moveTo(50, 180); g.lineTo(100, 120); g.lineTo(140, 150); g.lineTo(206, 70); g.stroke()
    g.fillStyle = '#1E2747'; roundedPath(g, 50, 206, 156, 14, 7); g.fill()
  } else {
    g.strokeStyle = '#1FAE55'; g.lineWidth = 14
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(128, 150, 30 + i * 30, Math.PI * 1.2, Math.PI * 1.8); g.stroke() }
    g.fillStyle = '#1FAE55'; g.beginPath(); g.arc(128, 150, 12, 0, Math.PI * 2); g.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function FloatingCards({ reduced }: { reduced: boolean }) {
  const textures = useMemo(() => [0, 1, 2, 3].map(appCardTexture), [])
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const cards = useMemo(() => [
    { r: 2.6, y: PHONE_Y + 0.9, a: 0.6, s: 0.18 },
    { r: 3.1, y: PHONE_Y - 0.3, a: 2.4, s: -0.14 },
    { r: 2.8, y: PHONE_Y + 1.6, a: 4.1, s: 0.12 },
    { r: 3.4, y: PHONE_Y + 0.3, a: 5.4, s: -0.1 },
  ], [])
  useFrame((state, dt) => {
    cards.forEach((c, i) => {
      const m = refs.current[i]
      if (!m) return
      if (!reduced) c.a += dt * c.s
      const px = reduced ? 0 : state.pointer.x * 0.35
      const py = reduced ? 0 : state.pointer.y * 0.2
      const bob = reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.9 + i) * 0.08
      m.position.set(Math.cos(c.a) * c.r + px * (1 + i * 0.2), c.y + bob + py * (i % 2 ? 1 : -1), SLAB_Z + Math.sin(c.a) * c.r * 0.7)
      m.quaternion.copy(state.camera.quaternion)
    })
  })
  return (
    <>
      {cards.map((_, i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el }}>
          <planeGeometry args={[0.62, 0.62]} />
          <meshBasicMaterial map={textures[i]} transparent alphaTest={0.05} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  )
}

/* ---------- satellite + GNSS downlink to the ground reference station ---------- */
const ORBIT_R = 5
const ORBIT_H = PHONE_TOP + 0.7

function Satellite({ reduced }: { reduced: boolean }) {
  const g = useRef<THREE.Group>(null)
  const link = useRef<Line2>(null)
  const ring = useMemo(() => Array.from({ length: 129 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a) * ORBIT_R, ORBIT_H, Math.sin(a) * ORBIT_R)
  }), [])
  useFrame((state, dt) => {
    const t = reduced ? -0.9 : state.clock.elapsedTime * 0.05 - 0.9
    if (!g.current) return
    g.current.position.set(Math.cos(t) * ORBIT_R, ORBIT_H, Math.sin(t) * ORBIT_R)
    g.current.lookAt(STATION_POS.x, STATION_TOP, STATION_POS.z)
    const l = link.current
    if (l) {
      const p = g.current.position
      l.geometry.setPositions([p.x, p.y - 0.1, p.z, STATION_POS.x, STATION_TOP, STATION_POS.z])
      l.computeLineDistances()
      if (!reduced) (l.material as unknown as { dashOffset: number }).dashOffset -= dt * 1.2
    }
  })
  return (
    <>
      <Line points={ring} color={C.orbit} lineWidth={1.2} transparent opacity={0.8} />
      <Line ref={link} points={[[0, ORBIT_H, 0], [0, PHONE_TOP, 0]]} color={C.orange} lineWidth={2} dashed dashSize={0.18} gapSize={0.14} transparent opacity={0.9} />
      <group ref={g} scale={0.75}>
        <RoundedBox args={[0.45, 0.45, 0.6]} radius={0.08} smoothness={3}>
          <meshStandardMaterial color={C.cream} metalness={0} roughness={0.8} />
        </RoundedBox>
        {[-1, 1].map((s) => (
          <RoundedBox key={s} args={[1.3, 0.03, 0.42]} radius={0.014} smoothness={2} position={[s * 0.95, 0, 0]}>
            <meshStandardMaterial color={C.navy} metalness={0} roughness={0.6} />
          </RoundedBox>
        ))}
        <mesh position={[0, 0, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.2, 0.18, 20, 1, true]} />
          <meshStandardMaterial color={C.orange} metalness={0} roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </>
  )
}

/** Distant GNSS constellation: a few tilted rings of small dots. */
function Constellation({ reduced }: { reduced: boolean }) {
  const g = useRef<THREE.Group>(null)
  const ref = useRef<THREE.InstancedMesh>(null)
  const N = 36
  useEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < N; i++) {
      const ringI = i % 3
      const a = (i / N) * Math.PI * 2 * 3
      const r = 9 + ringI * 1.6
      const v = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)
      v.applyEuler(new THREE.Euler(0.5 + ringI * 0.35, ringI * 1.1, 0))
      o.position.copy(v).add(new THREE.Vector3(0, ORBIT_H - 1, 0))
      o.updateMatrix()
      ref.current?.setMatrixAt(i, o.matrix)
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [])
  useFrame((_, dt) => { if (!reduced && g.current) g.current.rotation.y += dt * 0.02 })
  return (
    <group ref={g}>
      <instancedMesh ref={ref} args={[undefined, undefined, N]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.9} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

/* ---------- Wei's character (laptop version): billboard with pointer tilt and contact shadow ---------- */
const AV_H = 3.3
const AV_W = AV_H * (496 / 1092)
/** Centre of the green glow behind the laptop screen, in image UV (u from left, v from bottom). */
const LAPTOP_UV: [number, number] = [174 / 496, 1 - 373.5 / 1092]
const AV_POS = new THREE.Vector3(-3.2, 0, 1.9)
/** Position of Wei's laptop screen (updated every frame). */
const laptopPos = new THREE.Vector3()
laptopPos.set(AV_POS.x + (LAPTOP_UV[0] - 0.5) * AV_W, LAPTOP_UV[1] * AV_H, AV_POS.z)

function Avatar({ reduced }: { reduced: boolean }) {
  const tex = useTexture(avatarUrl)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const pivot = useRef<THREE.Group>(null)
  const shadow = useMemo(() => softTexture('24,33,63', 0.45), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, dt) => {
    const g = pivot.current
    if (!g || !g.parent) return
    g.parent.worldToLocal(tmp.copy(state.camera.position))
    const yaw = Math.atan2(tmp.x - AV_POS.x, tmp.z - AV_POS.z) + (reduced ? 0 : state.pointer.x * 0.22)
    const pitch = reduced ? 0 : -state.pointer.y * 0.05
    const k = reduced ? 1 : 1 - Math.exp(-dt * 5)
    g.rotation.y += (yaw - g.rotation.y) * k
    g.rotation.x += (pitch - g.rotation.x) * k
    g.updateMatrixWorld()
    tmp.set((LAPTOP_UV[0] - 0.5) * AV_W, LAPTOP_UV[1] * AV_H, 0.03)
    g.localToWorld(tmp)
    g.parent.worldToLocal(tmp)
    laptopPos.copy(tmp)
  })
  return (
    <>
      <mesh position={[AV_POS.x, 0.005, AV_POS.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[AV_W * 1.6, AV_W * 0.75]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={pivot} position={AV_POS} rotation-order="YXZ">
        <mesh position={[0, AV_H / 2, 0]} renderOrder={2}>
          <planeGeometry args={[AV_W, AV_H]} />
          <meshBasicMaterial map={tex} transparent alphaTest={0.04} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </>
  )
}


/* ---------- DGNSS signal path: ground reference station -> backend server -> phone + browser ---------- */
const STATION_POS = new THREE.Vector3(2.8, stackTop, -1.85)
const STATION_TOP = 1.95
const SERVER_POS = new THREE.Vector3(3.35, stackTop, -0.45)
const SERVER_TOP = 1.42
const BROWSER_POS = new THREE.Vector3(3.35, stackTop + 2.85, -1.0)
const PHONE_RIGHT_MID = new THREE.Vector3(PHONE_W / 2 + 0.02, PHONE_Y + 0.35, SLAB_Z + 0.05)

function GroundStation() {
  const legs = useMemo(() => [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6
    return { x: Math.cos(a), z: Math.sin(a) }
  }), [])
  return (
    <group position={STATION_POS} scale={0.95}>
      {legs.map((l, i) => {
        // leg runs from the apex (0, 1.0, 0) down to the foot (l.x*0.5, 0, l.z*0.5)
        const foot = new THREE.Vector3(l.x * 0.5, 0, l.z * 0.5)
        const apex = new THREE.Vector3(0, 1.0, 0)
        const mid = foot.clone().add(apex).multiplyScalar(0.5)
        const dir = apex.clone().sub(foot)
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
        return (
          <mesh key={i} position={mid} quaternion={q}>
            <cylinderGeometry args={[0.035, 0.05, dir.length(), 10]} />
            <meshStandardMaterial color={C.navy} roughness={0.7} />
          </mesh>
        )
      })}
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 0.6, 12]} />
        <meshStandardMaterial color={C.silver} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[0.34, 0.36, 0.12, 32]} />
        <meshStandardMaterial color={C.cream} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.7, 0]} scale={[1, 0.55, 1]}>
        <sphereGeometry args={[0.27, 28, 16]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.66, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.35, 0.025, 8, 40]} />
        <meshStandardMaterial color={C.orange} roughness={0.6} />
      </mesh>
    </group>
  )
}

function BackendServer({ reduced }: { reduced: boolean }) {
  const leds = useRef<THREE.MeshBasicMaterial[]>([])
  useFrame((state) => {
    if (reduced) return
    leds.current.forEach((m, i) => {
      if (m) m.opacity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 3 + i * 1.3))
    })
  })
  return (
    <group position={SERVER_POS} scale={0.75}>
      <RoundedBox args={[0.95, SERVER_TOP, 0.8]} radius={0.1} smoothness={4} position={[0, SERVER_TOP / 2, 0]}>
        <meshStandardMaterial color={C.cream} roughness={0.9} />
      </RoundedBox>
      {[0, 1, 2].map((i) => {
        const y = 0.28 + i * 0.4
        return (
          <group key={i}>
            <RoundedBox args={[0.78, 0.28, 0.04]} radius={0.05} smoothness={3} position={[0, y, 0.4]}>
              <meshStandardMaterial color={i === 1 ? C.navy2 : C.navy} roughness={0.7} />
            </RoundedBox>
            {[0, 1].map((k) => (
              <mesh key={k} position={[-0.27 + k * 0.13, y, 0.425]}>
                <sphereGeometry args={[0.035, 10, 10]} />
                <meshBasicMaterial ref={(m) => { if (m) leds.current[i * 2 + k] = m }} color={k ? C.orange : C.green} transparent toneMapped={false} />
              </mesh>
            ))}
            <mesh position={[0.2, y, 0.425]}>
              <boxGeometry args={[0.22, 0.03, 0.01]} />
              <meshStandardMaterial color={C.silver} roughness={0.6} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function webUiTexture() {
  const W = 640, H = 440
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')!
  g.fillStyle = '#FBF6EC'; roundedPath(g, 0, 0, W, H, 36); g.fill()
  g.fillStyle = '#E9E1D1'; g.beginPath(); g.moveTo(0, 70); g.lineTo(0, 36); g.quadraticCurveTo(0, 0, 36, 0); g.lineTo(W - 36, 0); g.quadraticCurveTo(W, 0, W, 36); g.lineTo(W, 70); g.closePath(); g.fill()
  ;['#F26B1D', '#E2B23C', '#1FAE55'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(36 + i * 30, 35, 10, 0, Math.PI * 2); g.fill() })
  g.fillStyle = '#FBF6EC'; roundedPath(g, 140, 18, 360, 34, 17); g.fill()
  g.fillStyle = '#1E2747'; roundedPath(g, 36, 100, 90, 22, 11); g.fill()
  g.fillStyle = '#B3BFE9'
  ;[0, 1, 2].forEach((i) => { roundedPath(g, 400 + i * 70, 102, 52, 18, 9); g.fill() })
  g.fillStyle = '#1E2747'; roundedPath(g, 36, 150, 340, 30, 15); g.fill()
  g.fillStyle = '#9AA8E0'; roundedPath(g, 36, 196, 260, 18, 9); g.fill()
  g.fillStyle = '#F26B1D'; roundedPath(g, 36, 236, 120, 40, 20); g.fill()
  ;['#B3BFE9', '#F1EADC', '#1FAE55'].forEach((col, i) => {
    g.fillStyle = col; roundedPath(g, 36 + i * 196, 310, 176, 100, 24); g.fill()
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function BrowserWindow({ reduced }: { reduced: boolean }) {
  const tex = useMemo(webUiTexture, [])
  const g = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!g.current) return
    g.current.quaternion.copy(state.camera.quaternion)
    if (!reduced) g.current.position.y = BROWSER_POS.y + Math.sin(state.clock.elapsedTime * 0.8) * 0.06
  })
  return (
    <group ref={g} position={BROWSER_POS}>
      <RoundedBox args={[1.5, 1.08, 0.1]} radius={0.1} smoothness={3}>
        <meshStandardMaterial color={C.cream} roughness={0.9} />
      </RoundedBox>
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[1.42, 1.0]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  )
}

type Bez = { setPoints: (a: THREE.Vector3, b: THREE.Vector3, m: THREE.Vector3) => void; material: { dashOffset: number } } | null
type BezRef = React.RefObject<React.ComponentRef<typeof QuadraticBezierLine> | null>

/** Dashed correction-data streams: station -> server -> phone, server -> browser. */
function SignalPath({ reduced, showBrowser }: { reduced: boolean; showBrowser: boolean }) {
  const a = useRef<React.ComponentRef<typeof QuadraticBezierLine>>(null)
  const b = useRef<React.ComponentRef<typeof QuadraticBezierLine>>(null)
  const c = useRef<React.ComponentRef<typeof QuadraticBezierLine>>(null)
  const pts = useMemo(() => {
    const stationOut = new THREE.Vector3(STATION_POS.x + 0.35, stackTop + 0.08, STATION_POS.z + 0.45)
    const serverIn = new THREE.Vector3(SERVER_POS.x + 0.1, stackTop + SERVER_TOP, SERVER_POS.z - 0.3)
    const serverLeft = new THREE.Vector3(SERVER_POS.x - 0.45, stackTop + SERVER_TOP * 0.55, SERVER_POS.z + 0.1)
    const serverTop = new THREE.Vector3(SERVER_POS.x + 0.05, stackTop + SERVER_TOP, SERVER_POS.z - 0.1)
    const browserIn = new THREE.Vector3(BROWSER_POS.x + 0.2, BROWSER_POS.y - 0.64, BROWSER_POS.z + 0.08)
    return {
      stationOut, serverIn, serverLeft, serverTop, browserIn,
      midA: stationOut.clone().lerp(serverIn, 0.5).add(new THREE.Vector3(0.75, 0.1, 0.2)),
      midB: serverLeft.clone().lerp(PHONE_RIGHT_MID, 0.5).add(new THREE.Vector3(0, 0.15, 0.35)),
      midC: serverTop.clone().lerp(browserIn, 0.5).add(new THREE.Vector3(0.35, 0, 0)),
    }
  }, [])
  useFrame((_, dt) => {
    for (const r of [a, b, c] as BezRef[]) {
      const l = r.current as unknown as Bez
      if (l && !reduced) l.material.dashOffset -= dt * 1.1
    }
  })
  return (
    <>
      <QuadraticBezierLine ref={a} start={pts.stationOut} end={pts.serverIn} mid={pts.midA} color={C.orange} lineWidth={2.2} dashed dashSize={0.14} gapSize={0.1} />
      <QuadraticBezierLine ref={b} start={pts.serverLeft} end={PHONE_RIGHT_MID} mid={pts.midB} color={C.orange} lineWidth={2.4} dashed dashSize={0.16} gapSize={0.1} />
      {showBrowser && <QuadraticBezierLine ref={c} start={pts.serverTop} end={pts.browserIn} mid={pts.midC} color={C.orange} lineWidth={2.2} dashed dashSize={0.14} gapSize={0.1} />}
    </>
  )
}

/** Green signal from Wei's laptop screen to the phone: building and deploying apps. */
function LaptopLink({ reduced }: { reduced: boolean }) {
  const line = useRef<React.ComponentRef<typeof QuadraticBezierLine>>(null)
  const glow = useRef<THREE.Sprite>(null)
  const glowTex = useMemo(() => softTexture('60,230,120', 0.55), [])
  const end = useMemo(() => new THREE.Vector3(-PHONE_W / 2 + 0.1, PHONE_Y + 0.1, SLAB_Z + PHONE_D), [])
  const mid = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    mid.copy(laptopPos).add(end).multiplyScalar(0.5)
    mid.y += 0.9
    const l = line.current as unknown as { setPoints: (a: THREE.Vector3, b: THREE.Vector3, m: THREE.Vector3) => void; material: { dashOffset: number } } | null
    if (l) {
      l.setPoints(laptopPos, end, mid)
      if (!reduced) l.material.dashOffset -= dt * 1.4
    }
    glow.current?.position.copy(laptopPos)
  })
  return (
    <>
      <QuadraticBezierLine ref={line} start={laptopPos} end={end} mid={[0, 3, 0]} color={C.green} lineWidth={2.6} dashed dashSize={0.16} gapSize={0.1} />
      <sprite ref={glow} scale={0.7} renderOrder={3}>
        <spriteMaterial map={glowTex} transparent depthWrite={false} toneMapped={false} />
      </sprite>
    </>
  )
}

/* ---------- camera rig: scroll travels from the stack up to the orbit ---------- */
function Rig({ group, reduced }: { group: React.RefObject<THREE.Group | null>; reduced: boolean }) {
  const { camera, size } = useThree()
  const pos = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.2, 3.6, 10.4),
    new THREE.Vector3(-6.5, 6.5, 6.5),
    new THREE.Vector3(-7, 10, -3),
    new THREE.Vector3(2, 15, 4.5),
  ]), [])
  const look = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, 2.3, 0.4),
    new THREE.Vector3(-0.4, 2.4, 0.4),
    new THREE.Vector3(0, 3.5, 0),
    new THREE.Vector3(0, 2.5, 0),
  ]), [])
  const tPos = useMemo(() => new THREE.Vector3(), [])
  const tLook = useMemo(() => new THREE.Vector3(), [])
  const cur = useRef<THREE.Vector3 | null>(null)
  // Portrait: frame the hero subject (stack + phone + Wei) in the free band between nav and hero copy.
  const band = useRef({ top: 72, bottom: 400 })
  useEffect(() => {
    const el = document.getElementById('hero-copy')
    if (!el) return
    const measure = () => { band.current = { top: 76, bottom: el.getBoundingClientRect().top + window.scrollY - 14 } }
    measure()
    document.fonts?.ready.then(measure)
    window.setTimeout(measure, 1600) // after the intro animation settles
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])
  const pf = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3() }), [])
  const pfDir = useMemo(() => new THREE.Vector3(-0.32, 0.2, 1).normalize(), [])
  useFrame((state, dt) => {
    const p = reduced ? 0 : scrollState.progress
    pos.getPoint(p, tPos)
    look.getPoint(p, tLook)
    const wide = size.width >= 1024
    const portrait = size.width < size.height
    const early = Math.max(0, 1 - p * 4)
    if (portrait && early > 0) {
      const vh = size.height
      const vw = size.width
      const tan = Math.tan(THREE.MathUtils.degToRad(20))
      // small viewports: stop the band at the top of the name so the stack never sits on the eyebrow line
      const nameTop = vw < 420 ? (document.getElementById('hero-title')?.getBoundingClientRect().top ?? band.current.bottom) - 10 : band.current.bottom
      const bandBottom = Math.min(band.current.bottom, nameTop)
      const bandPx = Math.max(60, bandBottom - band.current.top)
      void bandBottom
      const centerPx = band.current.top + bandPx / 2
      // same front-left angle as desktop, distance fitted to the content box (incl. orbit + satellite overhead)
      const left = AV_POS.x - AV_W / 2 - 0.2
      const right = STATION_POS.x + 0.6
      const contentW = right - left
      const contentH = ORBIT_H + 0.45
      const wx = (left + right) / 2
      const fit = 0.96
      const dH = (contentH * fit * vh) / (2 * tan * bandPx)
      const dW = (contentW * fit * vh) / (2 * tan * vw)
      const d = Math.max(dH, dW, 6)
      const wy = contentH / 2 - 0.25
      const wz = 0.6
      const ndcY = 1 - (2 * centerPx) / vh
      const dir = pfDir
      pf.look.set(wx, wy - ndcY * d * tan, wz)
      pf.pos.copy(pf.look).addScaledVector(dir, d)
      tPos.lerp(pf.pos, early)
      tLook.lerp(pf.look, early)
    }
    if (!reduced) {
      tPos.x += state.pointer.x * 0.8
      tPos.y += state.pointer.y * 0.4
    }
    const k = reduced || !cur.current ? 1 : 1 - Math.exp(-dt * 3)
    if (!cur.current) cur.current = tLook.clone()
    camera.position.lerp(tPos, k)
    cur.current.lerp(tLook, k)
    camera.lookAt(cur.current)
    // On wide screens the scene sits right of the hero copy, then drifts to centre.
    if (group.current) {
      const x = (wide ? 3.3 : 0) * early
      group.current.position.x += (x - group.current.position.x) * k
    }
  })
  return null
}

function World({ quality, reduced }: { quality: 'high' | 'low'; reduced: boolean }) {
  const group = useRef<THREE.Group>(null)
  const showBrowser = useThree((st) => st.size.width >= 520)
  return (
    <>
      <Rig group={group} reduced={reduced} />
      <group ref={group}>
        <Stack quality={quality} reduced={reduced} />
        <Phone reduced={reduced} />
        <FloatingCards reduced={reduced} />
        <Satellite reduced={reduced} />
        <GroundStation />
        <BackendServer reduced={reduced} />
        {showBrowser && <BrowserWindow reduced={reduced} />}
        <SignalPath reduced={reduced} showBrowser={showBrowser} />
        <Avatar reduced={reduced} />
        <LaptopLink reduced={reduced} />
      </group>
      <Constellation reduced={reduced} />
    </>
  )
}

export default function Scene({ reduced }: { reduced: boolean }) {
  const maxDpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1)
  const [dpr, setDpr] = useState(maxDpr)
  const [quality, setQuality] = useState<'high' | 'low'>('high')
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={dpr}
      frameloop={reduced ? 'demand' : 'always'}
      eventSource={document.getElementById('root') ?? undefined}
      eventPrefix="client"
      camera={{ position: [-0.3, 3.4, 10.2], fov: 40, near: 0.1, far: 80 }}
      flat
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      tabIndex={-1}
    >
      <PerformanceMonitor
        onDecline={() => { setDpr(1); setQuality('low') }}
        onIncline={() => { setDpr(maxDpr); setQuality('high') }}
      />
      <AdaptiveDpr pixelated />
      <fog attach="fog" args={[C.bg, 40, 90]} />
      {/* soft studio light */}
      <hemisphereLight args={['#FFFFFF', '#9AA8E0', 1.6]} />
      <directionalLight position={[4, 9, 6]} intensity={1.5} color="#FFF4E6" />
      <directionalLight position={[-6, 4, -4]} intensity={0.6} color="#C9D2FF" />
      <World quality={quality} reduced={reduced} />
    </Canvas>
  )
}
