import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { pose } from './sculptureState'

const CREAM = '#f5dabf'
const BURGUNDY = '#6c151e'
const FOREST_DEEP = '#0a2c2a'

// A broad translucent ribbon spiralling with changing width, built as a
// rounded-rectangle cross-section swept along a Catmull-Rom centreline.
function makeRibbonGeometry(segments = 240, radial = 10) {
  const pts = []
  const turns = 2.4
  for (let i = 0; i <= 80; i++) {
    const t = i / 80
    const a = t * Math.PI * 2 * turns
    const r = 1.5 - 0.45 * Math.sin(t * Math.PI)
    const y = (t - 0.5) * 3.0
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  const frames = curve.computeFrenetFrames(segments, false)

  const count = (segments + 1) * radial
  const positions = new Float32Array(count * 3)
  const uvs = new Float32Array(count * 2)
  const indices = []

  const P = new THREE.Vector3()
  const AX = new THREE.Vector3()
  const BX = new THREE.Vector3()
  const tmp = new THREE.Vector3()

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    curve.getPoint(t, P)
    const T = frames.tangents[i]
    const twist = t * Math.PI * 0.9
    AX.copy(frames.normals[i]).applyAxisAngle(T, twist)
    BX.copy(frames.binormals[i]).applyAxisAngle(T, twist)

    const w = 0.28 + 0.5 * Math.pow(Math.sin(t * Math.PI), 0.75)
    const h = 0.045 + 0.02 * Math.sin(t * Math.PI)

    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const ca = Math.cos(a)
      const sa = Math.sin(a)
      const ex = Math.sign(ca) * Math.pow(Math.abs(ca), 0.45) * w
      const ey = Math.sign(sa) * Math.pow(Math.abs(sa), 0.45) * h
      tmp.copy(P).addScaledVector(AX, ex).addScaledVector(BX, ey)
      const o = (i * radial + j) * 3
      positions[o] = tmp.x
      positions[o + 1] = tmp.y
      positions[o + 2] = tmp.z
      const uo = (i * radial + j) * 2
      uvs[uo] = j / radial
      uvs[uo + 1] = t
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j
      const b = i * radial + ((j + 1) % radial)
      const c = (i + 1) * radial + j
      const d = (i + 1) * radial + ((j + 1) % radial)
      indices.push(a, c, d, a, d, b)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function Sculpture() {
  const groupRef = useRef()
  const { pointer, viewport } = useThree()
  const geo = useMemo(() => makeRibbonGeometry(), [])
  useEffect(() => () => geo.dispose(), [geo])

  useFrame((_, delta) => {
    const g = groupRef.current
    if (!g) return
    const k = Math.min(1, delta * 4)
    const mobile = viewport.aspect < 1.05
    const tx = mobile ? pose.x * 0.42 : pose.x
    const ty = mobile ? pose.y - 1.15 : pose.y
    const ts = (mobile ? pose.scale * 0.8 : pose.scale) * 0.92

    g.position.x += (tx - g.position.x) * k
    g.position.y += (ty - g.position.y) * k
    g.rotation.x += (pose.rotX + -pointer.y * 0.1 - g.rotation.x) * k
    g.rotation.y += (pose.rotY + pointer.x * 0.18 - g.rotation.y) * k
    const s = g.scale.x + (ts - g.scale.x) * k
    g.scale.setScalar(s)
  })

  return (
    <group ref={groupRef}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial
          color="#eef3f0"
          transmission={0.88}
          thickness={1.1}
          roughness={0.16}
          metalness={0}
          ior={1.45}
          clearcoat={0.7}
          clearcoatRoughness={0.25}
          envMapIntensity={1.4}
          attenuationColor={CREAM}
          attenuationDistance={3}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

const SPHERES = [
  { p: [1.8, 1.5, 0.7], r: 0.15, tone: 'cream' },
  { p: [-2.0, -0.9, 1.1], r: 0.1, tone: 'burgundy' },
  { p: [2.5, -1.4, -0.7], r: 0.17, tone: 'cream' },
  { p: [-1.3, 2.0, -1.1], r: 0.09, tone: 'burgundy' },
]

function Spheres() {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    ref.current.children.forEach((m, i) => {
      m.position.y = SPHERES[i].p[1] + Math.sin(t * 0.5 + i * 1.7) * 0.14
    })
  })
  return (
    <group ref={ref}>
      {SPHERES.map((s) => (
        <mesh key={`${s.p[0]}-${s.p[1]}`} position={s.p}>
          <sphereGeometry args={[s.r, 24, 24]} />
          {s.tone === 'cream' ? (
            <meshPhysicalMaterial
              color={CREAM}
              roughness={0.25}
              clearcoat={0.6}
              envMapIntensity={1.1}
            />
          ) : (
            <meshStandardMaterial
              color={BURGUNDY}
              emissive={BURGUNDY}
              emissiveIntensity={0.6}
              roughness={0.35}
            />
          )}
        </mesh>
      ))}
    </group>
  )
}

export default function HomeScene() {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 45, near: 0.1, far: 60, position: [0, 0, 7] }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.3} color={CREAM} />
      <directionalLight position={[-5, 6, 6]} intensity={1.3} color={CREAM} />
      <pointLight position={[4, -2, 3]} intensity={26} color={BURGUNDY} distance={24} decay={2} />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={[FOREST_DEEP]} />
        <Lightformer form="rect" intensity={2.4} color={CREAM} position={[-4, 4, 4]} scale={[6, 6, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#8a2a33" position={[5, -2, 3]} scale={[5, 5, 1]} />
        <Lightformer form="ring" intensity={1.8} color={CREAM} position={[0, 2, -6]} scale={4} />
      </Environment>
      <Sculpture />
      <Spheres />
    </Canvas>
  )
}
