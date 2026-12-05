import gsap from 'gsap'
import { mood } from './mood'

/**
 * The ambient data field.
 *
 * One fixed, full-viewport canvas behind everything: a slow drift of tiny
 * particles and faint grid lines, a soft cursor spotlight, oversized outlined
 * glyphs and thin diagonals for depth, and a scan line for the defense beat.
 *
 * Three.js does the work; if WebGL is unavailable a light 2D canvas stands in.
 * Every colour comes from the CSS palette tokens, so the field always agrees
 * with the theme.
 */

const MAX_DPR = 1.5
const POINTS_FINE = 3200
const POINTS_TOUCH = 1000
const POINTS_2D = 420
const GRID_CELL = 64
const SPOTLIGHT_SCALE = 0.42

/* ------------------------------------------------------------------ tokens */

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function parseColor(value) {
  const raw = value.trim()
  const hex = raw.match(/^#?([\da-f]{3}|[\da-f]{6})$/i)
  if (hex) {
    let body = hex[1]
    if (body.length === 3) body = body.split('').map((c) => c + c).join('')
    const n = parseInt(body, 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  const rgb = raw.match(/rgba?\(([^)]+)\)/)
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean).map(Number)
    return [parts[0] / 255, parts[1] / 255, parts[2] / 255]
  }
  return [0.5, 0.5, 0.5]
}

/** Read the live palette so the field follows the theme, not a hardcoded copy. */
export function readPalette() {
  const cs = getComputedStyle(document.documentElement)
  const token = (name) => parseColor(cs.getPropertyValue(name) || '')
  const dark = document.documentElement.dataset.theme !== 'light'
  return {
    ink: token('--ink'),
    soft: token('--ink-soft'),
    warn: token('--warn'),
    danger: token('--danger'),
    ok: token('--ok'),
    pool: token('--ambient-pool'),
    wash: token('--ambient-wash'),
    bg: token('--bg'),
    deep: token('--bg-deep'),
    dark,
    // the specks stay quiet on paper and quieter still on ink
    particleOpacity: dark ? 0.46 : 0.3,
    gridOpacity: dark ? 0.1 : 0.08,
    lightOpacity: dark ? 0.075 : 0.045,
    // on ink the specks take the mood's colour; on paper they stay graphite
    tintMix: dark ? 0.78 : 0.3,
  }
}

/** Blend two palettes so a theme change can ease across. */
function lerpLook(from, to, t) {
  const mix = (a, b) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ]
  return {
    ink: mix(from.ink, to.ink),
    soft: mix(from.soft, to.soft),
    warn: mix(from.warn, to.warn),
    danger: mix(from.danger, to.danger),
    ok: mix(from.ok, to.ok),
    pool: mix(from.pool, to.pool),
    wash: mix(from.wash, to.wash),
    bg: mix(from.bg, to.bg),
    deep: mix(from.deep, to.deep),
    dark: t < 0.5 ? from.dark : to.dark,
    particleOpacity: from.particleOpacity + (to.particleOpacity - from.particleOpacity) * t,
    gridOpacity: from.gridOpacity + (to.gridOpacity - from.gridOpacity) * t,
    lightOpacity: from.lightOpacity + (to.lightOpacity - from.lightOpacity) * t,
    tintMix: from.tintMix + (to.tintMix - from.tintMix) * t,
  }
}

/** The mood's `tint` is a position on this ordered ramp — 0 calm … 4 teal. */
const RAMP = ['wash', 'soft', 'warn', 'danger', 'ok']

export function rampColor(tint, palette) {
  const stops = RAMP.map((key) => palette[key])
  const i = clamp(Math.floor(tint), 0, stops.length - 2)
  const f = clamp(tint - i, 0, 1)
  const a = stops[i]
  const b = stops[i + 1]
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ]
}

/* ----------------------------------------------------------------- shaders */

const POINT_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uFlow;
  uniform float uSpeed;
  uniform float uDensity;
  uniform float uConverge;
  uniform vec2  uConvergePoint;
  uniform float uStream;
  uniform vec2  uCenter;
  uniform float uGrid;
  uniform float uCell;
  uniform vec2  uCursor;
  uniform float uRepel;
  uniform float uRadius;
  uniform float uAttract;
  uniform vec2  uAttractPoint;
  uniform float uRipple;
  uniform float uRippleAge;
  uniform vec2  uRipplePoint;
  uniform float uScan;
  uniform float uScanY;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uWidth;
  uniform float uHeight;

  attribute float aSeed;
  attribute float aDepth;

  varying float vSeed;
  varying float vDepth;
  varying float vScan;

  void main() {
    vec3 pos = position;
    float seed = aSeed;
    float phase = seed * 6.2831853;
    float t = uTime;

    // slow ambient drift (the field is a space, not a screensaver)
    float drift = 1.0 - uStream * 0.7;
    pos.x += sin(t * 0.11 * uSpeed + phase) * 16.0 * (0.4 + aDepth) * drift;
    pos.y += cos(t * 0.085 * uSpeed + phase * 1.7) * 13.0 * (0.4 + aDepth) * drift;

    // the threat: everything drifts toward one point
    vec2 toPoint = uConvergePoint - pos.xy;
    pos.xy += (toPoint / max(length(toPoint), 1.0)) *
      uConverge * (26.0 + 34.0 * sin(t * 0.55 + phase));

    // the breach: data leaves the frame
    vec2 away = pos.xy - uCenter;
    vec2 dir = away / max(length(away), 1.0);
    pos.xy += dir * uFlow * (18.0 + 46.0 * seed);
    pos.x = mod(pos.x + uWidth * 0.5, uWidth) - uWidth * 0.5;
    pos.y = mod(pos.y + uHeight * 0.5, uHeight) - uHeight * 0.5;

    // the defense: chaos snaps into an orderly grid
    vec2 cell = floor(pos.xy / uCell + 0.5) * uCell;
    pos.xy = mix(pos.xy, cell, uGrid * 0.92);

    // the cursor pushes the field aside, and bends it around the pointer
    vec2 toCursor = pos.xy - uCursor;
    float cursorDist = length(toCursor);
    float push = smoothstep(uRadius, 0.0, cursorDist) * uRepel;
    pos.xy += (toCursor / max(cursorDist, 1.0)) * push * 30.0;
    pos.xy += vec2(-toCursor.y, toCursor.x) / max(cursorDist, 1.0) * push * 11.0;

    // the drop zone pulls the field in
    vec2 toZone = pos.xy - uAttractPoint;
    float zoneDist = length(toZone);
    pos.xy -= (toZone / max(zoneDist, 1.0)) *
      smoothstep(460.0, 0.0, zoneDist) * uAttract * 95.0;

    // a dropped file sends a ripple through the field
    vec2 toRing = pos.xy - uRipplePoint;
    float ringDist = length(toRing);
    float wave = smoothstep(95.0, 0.0, abs(ringDist - uRippleAge * 760.0)) * (1.0 - uRippleAge);
    pos.xy += (toRing / max(ringDist, 1.0)) * wave * uRipple * 150.0;

    vScan = smoothstep(150.0, 0.0, abs(pos.y - uScanY)) * uScan;
    vSeed = seed;
    vDepth = aDepth;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    float size = uSize * (0.35 + 0.65 * (1.0 - aDepth)) * (0.65 + 0.7 * seed);
    gl_PointSize = size * uPixelRatio * (1.0 + vScan * 0.55);
  }
`

const POINT_FRAG = /* glsl */ `
  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform vec3  uScanColor;
  uniform float uOpacity;
  uniform float uDensity;

  varying float vSeed;
  varying float vDepth;
  varying float vScan;

  void main() {
    if (vSeed > uDensity) discard;

    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float edge = mix(0.5, 0.28, vDepth);
    float alpha = smoothstep(edge, 0.0, d);
    alpha *= alpha;

    vec3 color = mix(uColorA, uColorB, vSeed);
    color = mix(color, uScanColor, clamp(vScan, 0.0, 1.0));

    alpha *= uOpacity * mix(1.0, 0.4, vDepth);
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(color, alpha);
  }
`

const GRID_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uCell;
  uniform float uWidth;
  uniform float uHeight;
  varying float vFade;

  void main() {
    vec3 pos = position;
    float off = mod(uTime * uSpeed * uCell * 0.06, uCell);
    pos.x += off;
    pos.x = mod(pos.x + uCell, uWidth + uCell * 2.0) - uCell;

    // the centre of the frame stays clean for text
    vec2 fromCenter = abs(pos.xy - vec2(uWidth * 0.5, uHeight * 0.5)) / vec2(uWidth * 0.5, uHeight * 0.5);
    vFade = 1.0 - smoothstep(0.35, 1.15, length(fromCenter));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const GRID_FRAG = /* glsl */ `
  uniform vec3  uGridColor;
  uniform float uGridOpacity;
  varying float vFade;

  void main() {
    gl_FragColor = vec4(uGridColor, uGridOpacity * vFade);
  }
`

/* --------------------------------------------------------------- textures */

function radialTexture(THREE, size = 256, stop = 0.45) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(stop, 'rgba(255,255,255,0.28)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function ringTexture(THREE, size = 512) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth = size * 0.012
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2)
  ctx.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function glyphTexture(THREE, text, font, size = 512) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, size, size)
  ctx.font = `600 ${Math.round(size * 0.58)}px ${font}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'
  ctx.lineWidth = Math.max(2, size * 0.008)
  ctx.strokeText(text, size / 2, size / 2)
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function lockTexture(THREE, size = 512) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, size, size)
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'
  ctx.lineWidth = size * 0.022
  ctx.lineCap = 'round'
  // shackle
  ctx.beginPath()
  ctx.arc(size * 0.5, size * 0.36, size * 0.16, Math.PI, 0)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(size * 0.34, size * 0.36)
  ctx.lineTo(size * 0.34, size * 0.47)
  ctx.moveTo(size * 0.66, size * 0.36)
  ctx.lineTo(size * 0.66, size * 0.47)
  ctx.stroke()
  // body
  ctx.beginPath()
  ctx.roundRect(size * 0.24, size * 0.46, size * 0.52, size * 0.36, size * 0.05)
  ctx.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

/* -------------------------------------------------------------- the field */

function makeUniforms(THREE) {
  return {
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uSpeed: { value: 1 },
    uDensity: { value: 0.5 },
    uConverge: { value: 0 },
    uConvergePoint: { value: new THREE.Vector2(0, 0) },
    uStream: { value: 0 },
    uCenter: { value: new THREE.Vector2(0, 0) },
    uGrid: { value: 0 },
    uCell: { value: GRID_CELL },
    uCursor: { value: new THREE.Vector2(-9999, -9999) },
    uRepel: { value: 0 },
    uRadius: { value: 190 },
    uAttract: { value: 0 },
    uAttractPoint: { value: new THREE.Vector2(-9999, -9999) },
    uRipple: { value: 0 },
    uRippleAge: { value: 1 },
    uRipplePoint: { value: new THREE.Vector2(-9999, -9999) },
    uScan: { value: 0 },
    uScanY: { value: -9999 },
    uSize: { value: 2.7 },
    uPixelRatio: { value: 1 },
    uWidth: { value: 1 },
    uHeight: { value: 1 },
    uColorA: { value: new THREE.Color(1, 1, 1) },
    uColorB: { value: new THREE.Color(1, 1, 1) },
    uScanColor: { value: new THREE.Color(1, 1, 1) },
    uOpacity: { value: 0.5 },
    uGridColor: { value: new THREE.Color(1, 1, 1) },
    uGridOpacity: { value: 0.08 },
  }
}

/**
 * Mount the field. Returns a handle with destroy().
 */
export function mountField(container, THREE) {
  const fine = window.matchMedia('(pointer: fine)').matches
  const touch = !fine || window.matchMedia('(max-width: 767px)').matches
  const count = touch ? POINTS_TOUCH : POINTS_FINE

  let width = window.innerWidth
  let height = window.innerHeight

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
    // lets the visual checks read the canvas back; production keeps the buffer
    // transient for speed
    preserveDrawingBuffer: import.meta.env.DEV,
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR))
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(0, width, height, 0, -100, 100)
  camera.position.z = 10

  const uniforms = makeUniforms(THREE)
  uniforms.uWidth.value = width
  uniforms.uHeight.value = height

  /* particles */
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const depths = new Float32Array(count)
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = Math.random() * width
    positions[i * 3 + 1] = Math.random() * height
    positions[i * 3 + 2] = -Math.random() * 60
    seeds[i] = Math.random()
    depths[i] = Math.random()
  }
  const pointGeometry = new THREE.BufferGeometry()
  pointGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  pointGeometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  pointGeometry.setAttribute('aDepth', new THREE.BufferAttribute(depths, 1))
  const pointMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: POINT_VERT,
    fragmentShader: POINT_FRAG,
    transparent: true,
    depthWrite: false,
  })
  const points = new THREE.Points(pointGeometry, pointMaterial)
  scene.add(points)

  /* grid lines */
  const gridPositions = []
  const columns = Math.ceil(width / GRID_CELL) + 3
  const rows = Math.ceil(height / GRID_CELL) + 3
  for (let i = -1; i < columns; i += 1) {
    const x = i * GRID_CELL
    gridPositions.push(x, -height, 0, x, height * 2, 0)
  }
  for (let j = -1; j < rows; j += 1) {
    const y = j * GRID_CELL
    gridPositions.push(-width, y, 0, width * 2, y, 0)
  }
  const gridGeometry = new THREE.BufferGeometry()
  gridGeometry.setAttribute('position', new THREE.Float32BufferAttribute(gridPositions, 3))
  const gridMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: GRID_VERT,
    fragmentShader: GRID_FRAG,
    transparent: true,
    depthWrite: false,
  })
  const grid = new THREE.LineSegments(gridGeometry, gridMaterial)
  scene.add(grid)

  /* depth layers: oversized outlined glyphs, thin lines */
  const glyphPlan = [
    { text: 'OTP', font: '"JetBrains Mono", monospace', section: 'threat', x: 0.86, y: 0.62, size: 0.42, depth: 0.3 },
    { text: '₹', font: 'Fraunces, serif', section: 'path', x: 0.12, y: 0.3, size: 0.5, depth: 0.5 },
    { text: '', font: '', section: 'tools', x: 0.88, y: 0.28, size: 0.38, depth: 0.4, lock: true },
  ]
  const glyphs = []
  glyphPlan.forEach((plan) => {
    const texture = plan.lock ? lockTexture(THREE) : glyphTexture(THREE, plan.text, plan.font)
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const sprite = new THREE.Sprite(material)
    sprite.scale.setScalar(Math.max(width, height) * plan.size)
    sprite.position.set(width * plan.x, height * plan.y, -30 * plan.depth)
    sprite.userData = plan
    sprite.visible = false
    scene.add(sprite)
    glyphs.push(sprite)
  })

  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.06,
    depthWrite: false,
  })
  const lines = []
  for (let i = 0; i < 6; i += 1) {
    const y = (i + 0.5) * (height / 6) + (i % 2 ? 40 : -40)
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-width * 0.2, y, -14),
      new THREE.Vector3(width * 1.2, y + (i % 2 ? 120 : -120), -14),
    ])
    const line = new THREE.Line(geometry, lineMaterial)
    line.userData = { speed: 0.4 + i * 0.22, base: y }
    scene.add(line)
    lines.push(line)
  }

  /* the cursor spotlight */
  const lightTexture = radialTexture(THREE, 256, 0.3)
  const lightMaterial = new THREE.SpriteMaterial({
    map: lightTexture,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
  })
  const light = new THREE.Sprite(lightMaterial)
  light.scale.setScalar(Math.max(width, height) * SPOTLIGHT_SCALE)
  light.position.set(-9999, -9999, -40)
  scene.add(light)

  /* the ripple a dropped file sends through the field */
  const rippleMaterial = new THREE.SpriteMaterial({
    map: ringTexture(THREE),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  })
  const ripple = new THREE.Sprite(rippleMaterial)
  ripple.scale.setScalar(120)
  ripple.position.set(-9999, -9999, -5)
  ripple.visible = false
  scene.add(ripple)

  /* ---------------------------------------------------------- interaction */
  const pointer = { x: -9999, y: -9999 }
  const eased = { x: -9999, y: -9999 }
  const attract = { x: -9999, y: -9999, strength: 0, target: 0 }
  let rippleAge = 1
  let rippleStrength = 0
  let pointerSeen = false

  function toWorld(clientX, clientY) {
    return { x: clientX, y: height - clientY }
  }

  function onPointerMove(event) {
    pointerSeen = true
    const p = toWorld(event.clientX, event.clientY)
    pointer.x = p.x
    pointer.y = p.y
  }

  function zonePoint(element) {
    const rect = element.getBoundingClientRect()
    return toWorld(rect.left + rect.width / 2, rect.top + rect.height / 2)
  }

  function onPointerOver(event) {
    const zone = event.target instanceof Element ? event.target.closest('.dropzone') : null
    if (!zone) return
    const p = zonePoint(zone)
    attract.x = p.x
    attract.y = p.y
    attract.target = 1
  }

  function onPointerOut(event) {
    const zone = event.target instanceof Element ? event.target.closest('.dropzone') : null
    if (!zone) return
    if (event.relatedTarget instanceof Element && zone.contains(event.relatedTarget)) return
    attract.target = 0
  }

  function onDrop(event) {
    const zone = event.target instanceof Element ? event.target.closest('.dropzone') : null
    if (!zone) return
    const p = toWorld(event.clientX, event.clientY)
    ripple.position.set(p.x, p.y, -5)
    rippleAge = 0
    rippleStrength = 1
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerover', onPointerOver, true)
  document.addEventListener('pointerout', onPointerOut, true)
  document.addEventListener('drop', onDrop, true)

  /* -------------------------------------------------------------- palette */
  let palette = readPalette()
  let washKey = ''
  const themeTween = { t: 1 }

  /** The tint drives the particles, the grid and the CSS atmosphere at once. */
  function syncTint() {
    const tint = rampColor(mood.tint, palette)
    const key = tint.map((channel) => Math.round(channel * 255)).join(' ')
    if (key === washKey) return
    washKey = key
    uniforms.uColorA.value.setRGB(
      palette.ink[0] + (tint[0] - palette.ink[0]) * palette.tintMix,
      palette.ink[1] + (tint[1] - palette.ink[1]) * palette.tintMix,
      palette.ink[2] + (tint[2] - palette.ink[2]) * palette.tintMix,
    )
    container.style.setProperty('--ambient-tint', key)
  }

  /** Push the live palette into the shaders and the CSS. */
  function writeLook(look) {
    palette = look
    uniforms.uColorB.value.setRGB(look.ink[0], look.ink[1], look.ink[2])
    uniforms.uScanColor.value.setRGB(look.ok[0], look.ok[1], look.ok[2])
    uniforms.uGridColor.value.setRGB(look.soft[0], look.soft[1], look.soft[2])
    uniforms.uOpacity.value = look.particleOpacity
    uniforms.uGridOpacity.value = look.gridOpacity
    lightMaterial.color.setRGB(look.pool[0], look.pool[1], look.pool[2])
    rippleMaterial.color.setRGB(look.ok[0], look.ok[1], look.ok[2])
    lineMaterial.color.setRGB(look.soft[0], look.soft[1], look.soft[2])
    washKey = ''
    syncTint()
  }

  /** A theme change eases across — it never snaps. */
  function applyPalette() {
    const next = readPalette()
    const from = palette
    gsap.killTweensOf(themeTween)
    themeTween.t = 0
    gsap.to(themeTween, {
      t: 1,
      duration: 0.55,
      ease: 'power2.inOut',
      onUpdate: () => writeLook(lerpLook(from, next, themeTween.t)),
    })
  }

  const themeObserver = new MutationObserver(() => applyPalette())
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  writeLook(palette)

  /* --------------------------------------------------------------- resize */
  function resize() {
    width = window.innerWidth
    height = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_DPR))
    renderer.setSize(width, height)
    camera.left = 0
    camera.right = width
    camera.top = height
    camera.bottom = 0
    camera.updateProjectionMatrix()
    uniforms.uWidth.value = width
    uniforms.uHeight.value = height
    uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    uniforms.uCenter.value.set(width * 0.5, height * 0.5)
    uniforms.uConvergePoint.value.set(width * 0.74, height * 0.3)
    const attribute = pointGeometry.getAttribute('position')
    for (let i = 0; i < count; i += 1) {
      attribute.array[i * 3] = Math.random() * width
      attribute.array[i * 3 + 1] = Math.random() * height
    }
    attribute.needsUpdate = true
    glyphs.forEach((glyph) => {
      const plan = glyph.userData
      glyph.position.set(width * plan.x, height * plan.y, -30 * plan.depth)
      glyph.scale.setScalar(Math.max(width, height) * plan.size)
    })
    light.scale.setScalar(Math.max(width, height) * SPOTLIGHT_SCALE)
  }
  window.addEventListener('resize', resize)
  resize()

  /* ------------------------------------------------------------ the loop */
  let raf = 0
  let last = performance.now()
  let elapsed = 0
  let flow = 0
  let frames = 0
  const recent = []
  let parallax = 0

  /** Everything the mood owns, copied into the shaders. */
  function applyMood(dt) {
    flow += dt * mood.stream * 26
    uniforms.uTime.value = elapsed
    uniforms.uFlow.value = flow
    uniforms.uSpeed.value = mood.speed
    uniforms.uDensity.value = mood.density
    uniforms.uConverge.value = mood.converge
    uniforms.uStream.value = mood.stream
    uniforms.uGrid.value = mood.grid
    uniforms.uScan.value = mood.scan
    uniforms.uScanY.value = height - mood.scanY
    // the paper's pools of light drift with the page
    const next = Math.round((mood.scroll - 0.5) * 120)
    if (next !== parallax) {
      parallax = next
      container.style.setProperty('--ambient-parallax', String(parallax))
    }
    syncTint()
  }

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const raw = (now - last) / 1000
    const dt = Math.min(0.05, raw)
    last = now
    elapsed += dt

    // If the machine cannot composite the canvas at a usable rate, the page
    // matters more than the atmosphere: hold the last frame and stand down.
    // The first frames are skipped — shader compilation lands there.
    if (frames > 2) {
      recent.push(raw)
      if (recent.length > 8) recent.shift()
      if (recent.length === 8) {
        const average = recent.reduce((sum, value) => sum + value, 0) / recent.length
        if (average > 0.055) {
          stop()
          container.classList.add('ambient--held')
          return
        }
      }
    }

    applyMood(dt)
    updateInteraction(dt)

    renderer.render(scene, camera)
  }

  /** The cursor, the drop zone and the depth layers — the live responses. */
  function updateInteraction(dt) {
    // the cursor eases in with soft inertia, never snaps
    const target = pointerSeen ? pointer : { x: width * 0.5, y: height * 0.5 }
    const ease = 1 - Math.exp(-dt * 5.5)
    eased.x += (target.x - eased.x) * ease
    eased.y += (target.y - eased.y) * ease
    uniforms.uCursor.value.set(eased.x, eased.y)
    uniforms.uRepel.value +=
      ((pointerSeen && !touch ? 1 : 0) - uniforms.uRepel.value) * (1 - Math.exp(-dt * 3))

    attract.strength += (attract.target - attract.strength) * (1 - Math.exp(-dt * 3.5))
    uniforms.uAttract.value = attract.strength
    uniforms.uAttractPoint.value.set(attract.x, attract.y)

    if (rippleAge < 1) {
      rippleAge = Math.min(1, rippleAge + dt * 0.75)
      rippleStrength = 1 - rippleAge
      rippleMaterial.opacity = rippleStrength * 0.4
      ripple.scale.setScalar(120 + rippleAge * 620)
      ripple.visible = true
    } else {
      rippleMaterial.opacity = 0
      ripple.visible = false
    }
    uniforms.uRipple.value = rippleStrength
    uniforms.uRippleAge.value = rippleAge
    uniforms.uRipplePoint.value.set(ripple.position.x, ripple.position.y)

    // the spotlight trails the cursor
    light.position.set(eased.x, eased.y, -40)
    lightMaterial.opacity = palette.lightOpacity * (0.35 + 0.65 * uniforms.uRepel.value)

    // depth layers move at their own speeds
    const scroll = mood.scroll
    glyphs.forEach((glyph) => {
      const plan = glyph.userData
      const focus = mood.focus[plan.section] ?? 0
      glyph.material.opacity = 0.075 * focus
      // hidden sprites cost nothing to draw
      glyph.visible = focus > 0.01
      glyph.position.y = height * plan.y + scroll * height * plan.depth * 0.5
    })
    lines.forEach((line) => {
      const data = line.userData
      line.position.x = -scroll * width * data.speed * 0.08
      line.material.opacity = 0.06 * (0.4 + 0.6 * (1 - mood.speed / 3))
    })
  }

  function start() {
    if (raf) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  function stop() {
    if (!raf) return
    cancelAnimationFrame(raf)
    raf = 0
  }

  function onVisibility() {
    if (document.hidden) stop()
    else start()
  }
  document.addEventListener('visibilitychange', onVisibility)

  start()
  container.classList.add('ambient--live')

  if (import.meta.env.DEV) {
    window.__ambientField = {
      renderer,
      scene,
      camera,
      uniforms,
      start,
      stop,
      /** Render one frame by hand — used by the visual checks. */
      step(seconds = 1 / 60) {
        elapsed += seconds
        applyMood(seconds)
        updateInteraction(seconds)
        renderer.render(scene, camera)
      },
    }
  }

  return {
    destroy() {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', resize)
      document.removeEventListener('pointerover', onPointerOver, true)
      document.removeEventListener('pointerout', onPointerOut, true)
      document.removeEventListener('drop', onDrop, true)
      themeObserver.disconnect()
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose()
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => {
            if (material.map) material.map.dispose()
            material.dispose()
          })
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}

/* ------------------------------------------------------------- 2D fallback */

/**
 * A light canvas stand-in for machines without WebGL: fewer particles, no
 * grid, no depth layers — atmosphere only.
 */
export function mountField2D(container) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
  let width = window.innerWidth
  let height = window.innerHeight

  function size() {
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  size()

  const count = POINTS_2D
  const dots = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random(),
    seed: Math.random(),
  }))

  const pointer = { x: -9999, y: -9999 }
  let seen = false
  function onMove(event) {
    seen = true
    pointer.x = event.clientX
    pointer.y = event.clientY
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('resize', size)

  let palette = readPalette()
  let raf = 0
  let last = performance.now()
  let elapsed = 0

  function frame(now) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    elapsed += dt

    ctx.clearRect(0, 0, width, height)
    const tint = rampColor(mood.tint, palette)
    const color = `rgb(${tint.map((c) => Math.round(c * 255)).join(',')})`
    ctx.fillStyle = color
    const alpha = palette.particleOpacity * 0.9
    const dotSize = 1.4

    dots.forEach((dot) => {
      dot.x += Math.sin(elapsed * 0.12 * mood.speed + dot.seed * 6.28) * 0.5
      dot.y += Math.cos(elapsed * 0.09 * mood.speed + dot.seed * 9.4) * 0.4
      if (dot.x < -8) dot.x = width + 8
      if (dot.x > width + 8) dot.x = -8
      if (dot.y < -8) dot.y = height + 8
      if (dot.y > height + 8) dot.y = -8

      let px = dot.x
      let py = dot.y
      if (seen) {
        const dx = px - pointer.x
        const dy = py - pointer.y
        const d = Math.hypot(dx, dy)
        if (d < 170 && d > 0.01) {
          const push = (1 - d / 170) * 16
          px += (dx / d) * push
          py += (dy / d) * push
        }
      }
      ctx.globalAlpha = alpha * (1 - dot.z * 0.6)
      ctx.fillRect(px, py, dotSize, dotSize)
    })
    ctx.globalAlpha = 1
  }

  function onVisibility() {
    if (document.hidden) {
      cancelAnimationFrame(raf)
      raf = 0
    } else if (!raf) {
      raf = requestAnimationFrame(frame)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)
  const observer = new MutationObserver(() => {
    palette = readPalette()
  })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

  container.appendChild(canvas)
  container.classList.add('ambient--live')
  raf = requestAnimationFrame(frame)

  return {
    destroy() {
      cancelAnimationFrame(raf)
      raf = 0
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', size)
      document.removeEventListener('visibilitychange', onVisibility)
      observer.disconnect()
      canvas.remove()
    },
  }
}
