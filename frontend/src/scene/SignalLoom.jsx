import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { netScroll } from './netScroll'

const MINT = '#8CC6A5'
const CREAM = '#F3E2C8'
const AMBER = '#E6B84D'
const EMERALD = '#347A61'
const DEEP = '#1B4D3E'

const GATE_Z = [0.8, -0.6, -2.2]
const MARKER_POS = new THREE.Vector3(0.45, 0.18, -0.6)
const _proj = new THREE.Vector3()

function calmCurve(i) {
  const y0 = ((i % 5) - 2) * 0.5 + (i > 4 ? 0.22 : 0)
  const x0 = (((i * 0.37) % 1) - 0.5) * 2.6
  const pts = []
  for (let k = 0; k <= 8; k++) {
    const z = -6 + k * 1.05
    pts.push(
      new THREE.Vector3(
        x0 + Math.sin(k * 0.8 + i * 1.7) * 0.3,
        y0 + Math.cos(k * 0.65 + i * 2.1) * 0.22,
        z,
      ),
    )
  }
  return new THREE.CatmullRomCurve3(pts)
}

const AMBER_PTS = [
  [-1.7, 0.55, -6],
  [-1.2, 0.38, -4.2],
  [-0.7, 0.28, -2.5],
  [-0.05, 0.2, -1.2],
  [0.45, 0.18, -0.6],
  [0.72, 0.2, 0.2],
  [1.0, 0.28, 1.2],
  [1.25, 0.42, 2.4],
].map(([x, y, z]) => new THREE.Vector3(x, y, z))

function Loom() {
  const groupRef = useRef()
  const markerRef = useRef()
  const amberMatRef = useRef()
  const calmMatsRef = useRef([])
  const gateMatsRef = useRef([])
  const packetRef = useRef()
  const mintPacketsRef = useRef([])

  const calmCurves = useMemo(() => Array.from({ length: 10 }, (_, i) => calmCurve(i)), [])
  const calmGeos = useMemo(
    () => calmCurves.map((c) => new THREE.TubeGeometry(c, 90, 0.011, 6, false)),
    [calmCurves],
  )
  const amberGeo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(AMBER_PTS)
    return { curve: c, geo: new THREE.TubeGeometry(c, 120, 0.02, 8, false) }
  }, [])

  const satellites = useMemo(() => {
    const out = []
    GATE_Z.forEach((z, gi) => {
      for (let j = 0; j < 3; j++) {
        const a = (j / 3) * Math.PI * 2 + gi * 0.8
        out.push({
          p: new THREE.Vector3(Math.cos(a) * 1.9, Math.sin(a) * 1.18, z),
          cream: (gi + j) % 4 === 0,
        })
      }
    })
    return out
  }, [])

  useEffect(() => {
    const geos = [...calmGeos, amberGeo.geo]
    return () => geos.forEach((g) => g.dispose())
  }, [calmGeos, amberGeo])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const s = netScroll.t
    const cam = state.camera
    const g = groupRef.current

    const targetZ = 5.4 - s * 1.8
    cam.position.z += (targetZ - cam.position.z) * (1 - Math.exp(-delta * 3))
    cam.position.x += (state.pointer.x * 0.22 - cam.position.x) * (1 - Math.exp(-delta * 2.5))
    cam.position.y += (state.pointer.y * 0.14 - cam.position.y) * (1 - Math.exp(-delta * 2.5))
    cam.lookAt(0, 0, -0.6)

    if (g) {
      const k = 1 - Math.exp(-delta * 2.5)
      g.rotation.y += (state.pointer.x * 0.06 - g.rotation.y) * k
      g.rotation.x += (-state.pointer.y * 0.04 - g.rotation.x) * k
      g.position.y = Math.sin(t * 0.4) * 0.03
    }

    calmMatsRef.current.forEach((m) => {
      if (m) m.emissiveIntensity = 0.25 * (1 - s * 0.5)
    })

    gateMatsRef.current.forEach((m, i) => {
      if (!m) return
      if (i === 1) {
        m.emissiveIntensity = 0.45 + s * 0.4
        m.opacity = 0.75 + s * 0.25
      } else {
        m.emissiveIntensity = 0.2 * (1 - s * 0.3)
        m.opacity = 0.45 - s * 0.15
      }
    })

    if (amberMatRef.current) {
      amberMatRef.current.emissiveIntensity = 0.5 + s * 1.1
    }

    if (packetRef.current) {
      const tt = (t * 0.07) % 1
      packetRef.current.position.copy(amberGeo.curve.getPointAt(tt))
      const nearGate = 1 - Math.min(1, Math.abs(packetRef.current.position.z + 0.6) / 1.2)
      packetRef.current.scale.setScalar(0.045 + nearGate * 0.03)
    }
    mintPacketsRef.current.forEach((p, i) => {
      if (!p) return
      const tt = (t * (0.05 + i * 0.02) + i * 0.4) % 1
      p.position.copy(calmCurves[i * 3 + 1].getPointAt(tt))
    })

    if (markerRef.current) {
      let boost = 0
      _proj.copy(MARKER_POS).project(cam)
      const d = Math.hypot(_proj.x - state.pointer.x, _proj.y - state.pointer.y)
      if (d < 0.3) boost = (1 - d / 0.3) * 0.5
      const pulse = 1 + Math.sin(t * 2.2) * 0.08 + s * 0.15
      markerRef.current.scale.setScalar(pulse + boost)
    }
  })

  return (
    <group ref={groupRef}>
      {calmGeos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial
            ref={(m) => (calmMatsRef.current[i] = m)}
            color={i === 4 ? CREAM : i % 3 === 0 ? DEEP : EMERALD}
            emissive={i === 4 ? CREAM : EMERALD}
            emissiveIntensity={0.25}
            roughness={0.45}
            metalness={0.15}
            transparent
            opacity={i === 4 ? 0.55 : 0.8}
          />
        </mesh>
      ))}
      <mesh geometry={amberGeo.geo}>
        <meshStandardMaterial
          ref={amberMatRef}
          color={AMBER}
          emissive={AMBER}
          emissiveIntensity={0.5}
          roughness={0.35}
          metalness={0.2}
        />
      </mesh>

      {GATE_Z.map((z, i) => (
        <mesh key={z} position={[0, 0, z]} scale={[1, 0.62, 1]}>
          <torusGeometry args={[1.9, i === 1 ? 0.018 : 0.012, 8, 96]} />
          <meshStandardMaterial
            ref={(m) => (gateMatsRef.current[i] = m)}
            color={i === 1 ? MINT : EMERALD}
            emissive={i === 1 ? MINT : EMERALD}
            emissiveIntensity={i === 1 ? 0.45 : 0.2}
            roughness={0.3}
            metalness={0.4}
            transparent
            opacity={i === 1 ? 0.9 : 0.45}
          />
        </mesh>
      ))}

      <mesh ref={markerRef} position={MARKER_POS}>
        <octahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial
          color={AMBER}
          emissive={AMBER}
          emissiveIntensity={1.2}
          roughness={0.25}
          metalness={0.3}
        />
      </mesh>

      {satellites.map((s, i) => (
        <mesh key={i} position={s.p}>
          <sphereGeometry args={[0.035, 10, 10]} />
          <meshStandardMaterial
            color={s.cream ? CREAM : MINT}
            emissive={s.cream ? CREAM : MINT}
            emissiveIntensity={0.5}
            roughness={0.4}
          />
        </mesh>
      ))}

      <mesh ref={packetRef}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color={AMBER} transparent opacity={0.95} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} ref={(m) => (mintPacketsRef.current[i] = m)} scale={0.03}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial color={MINT} transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  )
}

export default function SignalLoom() {
  const wrapRef = useRef(null)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      rootMargin: '80px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapRef} className="h-full w-full" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ fov: 40, position: [0, 0, 5.4] }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        frameloop={inView ? 'always' : 'never'}
      >
        <ambientLight intensity={0.45} color={CREAM} />
        <directionalLight position={[-3, 4, 5]} intensity={1.4} color="#EAFFF6" />
        <directionalLight position={[4, -2, -3]} intensity={0.7} color={EMERALD} />
        <pointLight position={MARKER_POS.toArray()} intensity={1.6} color={AMBER} distance={3.5} />
        <Loom />
      </Canvas>
    </div>
  )
}
