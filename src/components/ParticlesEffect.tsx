import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'

// Configuración general del sistema de partículas
const PER_MOUSE = 800
const COUNT = PER_MOUSE * 600
const MOUSE_ATTR_COUNT = 4
const CAMERA_Z = 5000

// Parámetros visuales para animar las partículas
const UNIFORMS_CONFIG = {
  size: 0.2,
  minSize: 3,
  speed: 0.008,
  fadeSpeed: 1.5,
  shortRangeFadeSpeed: 1.3,
  minFlashingSpeed: 0.1,
  spread: 10,
  maxSpread: 5,
  maxZ: 100,
  blur: 2.25,
  far: 8,
  maxDiff: 100,
  diffPow: 0.24,
}

// Vertex Shader: calcula posición, tamaño y movimiento de cada partícula en la GPU

const vertexShader = `
precision highp float;
precision highp int;
attribute vec3 position;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
attribute vec4 mouse;
attribute vec2 aFront;
attribute float random;
uniform vec2 resolution;
uniform float pixelRatio;
uniform float timestamp;
uniform float size;
uniform float minSize;
uniform float speed;
uniform float far;
uniform float spread;
uniform float maxSpread;
uniform float maxZ;
uniform float maxDiff;
uniform float diffPow;
varying float vProgress;
varying float vRandom;
varying float vDiff;
varying float vSpreadLength;
varying float vPositionZ;

float cubicOut(float t) {
  float f = t - 1.0;
  return f * f * f + 1.0;
}

const float PI = 3.1415926;
const float PI2 = PI * 2.;

void main () {
  float progress = clamp((timestamp - mouse.z) * speed, 0., 1.);
  progress *= step(0., mouse.x);

  float startX = mouse.x - resolution.x / 2.;
  float startY = mouse.y - resolution.y / 2.;
  vec3 startPosition = vec3(startX, startY, random);

  float diff = clamp(mouse.w / maxDiff, 0., 1.);
  diff = pow(diff, diffPow);

  vec3 cPosition = position * 2. - 1.;
  float radian = cPosition.x * PI2 - PI;
  vec2 xySpread = vec2(cos(radian), sin(radian)) * spread * mix(1., maxSpread, diff) * cPosition.y;

  vec3 endPosition = startPosition;
  endPosition.xy += xySpread;
  endPosition.xy -= aFront * far * random;
  endPosition.z += cPosition.z * maxZ * (pixelRatio > 1. ? 1.2 : 1.);

  float positionProgress = cubicOut(progress * random);
  vec3 currentPosition = mix(startPosition, endPosition, positionProgress);

  vProgress = progress;
  vRandom = random;
  vDiff = diff;
  vSpreadLength = cPosition.y;
  vPositionZ = position.z;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(currentPosition, 1.);
  gl_PointSize = max(currentPosition.z * size * diff * pixelRatio, minSize * (pixelRatio > 1. ? 1.3 : 1.));
}
`

// Fragment Shader: Controla color, brillo, transparencia y desvanecimiento de las partículas
const fragmentShader = `
precision highp float;
precision highp int;
uniform float fadeSpeed;
uniform float shortRangeFadeSpeed;
uniform float minFlashingSpeed;
uniform float blur;
varying float vProgress;
varying float vRandom;
varying float vDiff;
varying float vSpreadLength;
varying float vPositionZ;

highp float random(vec2 co) {
  highp float a = 12.9898;
  highp float b = 78.233;
  highp float c = 43758.5453;
  highp float dt = dot(co.xy, vec2(a, b));
  highp float sn = mod(dt, 3.14);
  return fract(sin(sn) * c);
}

float quadraticIn(float t) { return t * t; }
float sineOut(float t) { return sin(t * 1.5707963267948966); }

const vec3 baseColor = vec3(147., 51., 234.) / 255.;

void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float len = length(p);

  float cRandom = random(vec2(vProgress * mix(minFlashingSpeed, 1., vRandom)));
  cRandom = mix(0.3, 2., cRandom);

  float cBlur = blur * mix(1., 0.3, vPositionZ);
  float shape = smoothstep(1. - cBlur, 1. + cBlur, (1. - cBlur) / len);
  shape *= mix(0.5, 1., vRandom);

  if (shape == 0.) discard;

  float darkness = mix(0.1, 1., vPositionZ);
  float alphaProgress = vProgress * fadeSpeed * mix(2.5, 1., pow(vDiff, 0.6));
  alphaProgress *= mix(shortRangeFadeSpeed, 1., sineOut(vSpreadLength) * quadraticIn(vDiff));
  float alpha = 1. - min(alphaProgress, 1.);
  alpha *= cRandom * vDiff;

  gl_FragColor = vec4(baseColor * darkness * cRandom, shape * alpha);
}
`

export default function ParticlesEffect() {
  // Referencias persistentes para acceder al canvas y al estado del motor gráfico
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const instRef = useRef<{
    geometry: THREE.BufferGeometry
    material: THREE.RawShaderMaterial
    mouseI: number
    oldPosition: THREE.Vector2 | null
    clientWidth: number
    clientHeight: number
    clientHalfWidth: number
    clientHalfHeight: number
    rate: number
    initialClientWidth: number
    initialClientHeight: number
  } | null>(null)

  // Calcula dirección y velocidad del movimiento del cursor
  const draw = useCallback((clientX: number, clientY: number) => {
    const inst = instRef.current
    if (!inst) return

    const x = clientX * inst.rate + inst.clientHalfWidth
    const y = inst.clientHeight - (clientY * inst.rate + inst.clientHalfHeight)

    const newPosition = new THREE.Vector2(x, y)
    const diff = inst.oldPosition
      ? newPosition.clone().sub(inst.oldPosition)
      : new THREE.Vector2()
    const length = diff.length()
    const front = diff.clone().normalize()

    const mouseAttr = inst.geometry.attributes.mouse as THREE.BufferAttribute
    const frontAttr = inst.geometry.attributes.aFront as THREE.BufferAttribute
    const timestamp = inst.material.uniforms.timestamp.value

    for (let i = 0; i < PER_MOUSE; i++) {
      const ci = (inst.mouseI % (COUNT * MOUSE_ATTR_COUNT)) + i * MOUSE_ATTR_COUNT
      const position = inst.oldPosition
        ? inst.oldPosition.clone().add(diff.clone().multiplyScalar(i / PER_MOUSE))
        : newPosition

      mouseAttr.array[ci]     = position.x
      mouseAttr.array[ci + 1] = position.y
      mouseAttr.array[ci + 2] = timestamp
      mouseAttr.array[ci + 3] = length
      frontAttr.array[ci]     = front.x
      frontAttr.array[ci + 1] = front.y
    }

    inst.oldPosition = newPosition
    mouseAttr.needsUpdate = true
    frontAttr.needsUpdate = true
    inst.mouseI += MOUSE_ATTR_COUNT * PER_MOUSE
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const w = window.innerWidth
    const h = window.innerHeight
    const pixelRatio = window.devicePixelRatio

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: pixelRatio === 1 })
    renderer.setPixelRatio(pixelRatio)
    renderer.setClearColor(0x000000, 0)
    renderer.setSize(w, h)

    const fov = Math.atan(h / 2 / CAMERA_Z) * (180 / Math.PI) * 2
    const camera = new THREE.PerspectiveCamera(fov, w / h, 0.1, CAMERA_Z)
    camera.position.set(0, 0, CAMERA_Z)
    camera.updateProjectionMatrix()

    const scene = new THREE.Scene()

    // Geometry
    const geometry = new THREE.BufferGeometry()
    const positions: number[] = []
    const mouse: number[] = []
    const aFront: number[] = []
    const random: number[] = []

    for (let i = 0; i < COUNT; i++) {
      positions.push(Math.random(), Math.random(), Math.random())
      mouse.push(-1, -1, 0, 0)
      aFront.push(0, 0)
      random.push(Math.random())
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('mouse',    new THREE.Float32BufferAttribute(mouse, MOUSE_ATTR_COUNT))
    geometry.setAttribute('aFront',   new THREE.Float32BufferAttribute(aFront, 2))
    geometry.setAttribute('random',   new THREE.Float32BufferAttribute(random, 1))

    // Uniforms
    const uniforms: Record<string, { value: number | THREE.Vector2 }> = {
      resolution: { value: new THREE.Vector2(w, h) },
      pixelRatio:  { value: pixelRatio },
      timestamp:   { value: 0 },
    }
    for (const [key, value] of Object.entries(UNIFORMS_CONFIG)) {
      uniforms[key] = { value }
    }

    const material = new THREE.RawShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    })

    const mesh = new THREE.Points(geometry, material)
    mesh.frustumCulled = false
    scene.add(mesh)

    instRef.current = {
      geometry,
      material,
      mouseI: 0,
      oldPosition: null,
      clientWidth: w,
      clientHeight: h,
      clientHalfWidth: w / 2,
      clientHalfHeight: h / 2,
      rate: 1,
      initialClientWidth: w,
      initialClientHeight: h,
    }

    // Render loop
    let startTime = 0
    let rafId: number

    function tick(timestamp: number) {
      if (!startTime) startTime = timestamp
      material.uniforms.timestamp.value = (timestamp - startTime) * (60 / 1000)
      renderer.render(scene, camera)
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    // Events
    function onPointerMove(e: PointerEvent) {
      const inst = instRef.current
      if (!inst) return
      draw(e.clientX - inst.clientHalfWidth, e.clientY - inst.clientHalfHeight)
    }

    function onTouchMove(e: TouchEvent) {
      const inst = instRef.current
      if (!inst) return
      const t = e.touches[0]
      draw(t.clientX - inst.clientHalfWidth, t.clientY - inst.clientHalfHeight)
    }

    function onResize() {
      const inst = instRef.current
      if (!inst) return
      const nw = window.innerWidth
      const nh = window.innerHeight
      inst.clientWidth  = nw
      inst.clientHeight = nh
      inst.clientHalfWidth  = nw / 2
      inst.clientHalfHeight = nh / 2
      inst.rate = Math.min(nw / inst.initialClientWidth, nh / inst.initialClientHeight, 1)
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
      material.uniforms.resolution.value = new THREE.Vector2(nw, nh)
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('touchmove',   onTouchMove, { passive: true })
    window.addEventListener('resize',      onResize)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('touchmove',   onTouchMove)
      window.removeEventListener('resize',      onResize)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      instRef.current = null
    }
  }, [draw])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9999,
        background: 'transparent',
      }}
    />
  )
}
