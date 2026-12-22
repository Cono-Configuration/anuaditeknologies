import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  MultiplyBlending,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  RepeatWrapping,
  SRGBColorSpace,
  Scene,
  TextureLoader,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import anuadiMarkUrl from '../assets/textures/anuadi-mark.webp'
import oakDiff512Url from '../assets/textures/oak-diff-512.webp'
import oakRough512Url from '../assets/textures/oak-rough-512.webp'
import oakDiff1024Url from '../assets/textures/oak-diff-1024.webp'
import oakRough1024Url from '../assets/textures/oak-rough-1024.webp'

const DOOR_OPEN_RAD = -(110 * Math.PI) / 180 // Swing open 110° on left hinge
const WALL_COLS = 5
const WALL_ROWS = 3
const HERO_COL = 2 // 0-indexed middle column
const HERO_ROW = 1 // 0-indexed middle row (from bottom)

const LOCKED_LED_COLOR = new Color(0xef4444)
const UNLOCKED_LED_COLOR = new Color(0x22c55e)

function smooth01(min, max, value) {
  const t = MathUtils.clamp((value - min) / (max - min), 0, 1)
  return t * t * (3 - 2 * t)
}

function hasWebGLSupport() {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

function createScreenTextures(mobile, onFontRefresh) {
  // Keep max texture dimension <= 1024px (desktop) and <= 512px (mobile)
  const width = mobile ? 368 : 738
  const height = mobile ? 512 : 1024
  const scale = width / 1024

  const makeCanvasPair = () => {
    const c = document.createElement('canvas')
    c.width = width
    c.height = height
    return { canvas: c, ctx: c.getContext('2d') }
  }

  const locked = makeCanvasPair()
  const unlocked = makeCanvasPair()

  const drawBase = (ctx, statusText, isUnlocked) => {
    ctx.fillStyle = '#0A6CFF'
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = `800 ${Math.round(132 * scale)}px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ANUADI', width / 2, height * 0.62)

    ctx.fillStyle = isUnlocked ? '#86EFAC' : 'rgba(255, 255, 255, 0.92)'
    ctx.font = isUnlocked
      ? `700 ${Math.round(66 * scale)}px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif`
      : `600 ${Math.round(62 * scale)}px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif`
    ctx.fillText(statusText, width / 2, height * 0.77)
  }

  let loadedLogoImg = null
  const redraw = () => {
    drawBase(locked.ctx, 'Tap your card', false)
    drawBase(unlocked.ctx, 'Unlocked', true)
    if (loadedLogoImg && loadedLogoImg.naturalWidth > 0) {
      const targetW = width * 0.42
      const targetH = (loadedLogoImg.naturalHeight / loadedLogoImg.naturalWidth) * targetW
      const destX = (width - targetW) / 2
      const destY = height * 0.36 - targetH / 2
      locked.ctx.drawImage(loadedLogoImg, destX, destY, targetW, targetH)
      unlocked.ctx.drawImage(loadedLogoImg, destX, destY, targetW, targetH)
    }
    lockedTex.needsUpdate = true
    unlockedTex.needsUpdate = true
  }

  const lockedTex = new CanvasTexture(locked.canvas)
  lockedTex.colorSpace = SRGBColorSpace

  const unlockedTex = new CanvasTexture(unlocked.canvas)
  unlockedTex.colorSpace = SRGBColorSpace

  redraw()

  const readyPromise = new Promise((resolve) => {
    const logoImg = new Image()
    logoImg.decoding = 'async'
    logoImg.onload = () => {
      loadedLogoImg = logoImg
      redraw()
      resolve()
    }
    logoImg.onerror = () => resolve()
    logoImg.src = anuadiMarkUrl
  })

  // Refresh canvas typography once async web fonts finish loading without blocking first paint
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (onFontRefresh?.() !== false) {
        redraw()
      }
    })
  }

  return { lockedTex, unlockedTex, readyPromise }
}

function createNumberAtlasTexture(labels, onFontRefresh) {
  const cols = 4
  const rows = 4
  const size = 512
  const cellW = size / cols
  const cellH = size / rows

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const drawNumbers = () => {
    ctx.clearRect(0, 0, size, size)
    ctx.font = '700 44px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    labels.forEach((label, idx) => {
      const col = idx % cols
      const row = Math.floor(idx / cols)
      const cx = col * cellW + cellW / 2
      const cy = row * cellH + cellH / 2

      // Subtle architectural brushed-dark badge + crisp light text so numbers stay legible on oak
      const padW = 94
      const padH = 54
      const x = cx - padW / 2
      const y = cy - padH / 2
      const r = 10

      ctx.fillStyle = 'rgba(22, 30, 42, 0.88)'
      ctx.beginPath()
      ctx.roundRect(x, y, padW, padH, r)
      ctx.fill()

      ctx.fillStyle = '#F8FAFC'
      ctx.fillText(label, cx, cy + 1)
    })

    tex.needsUpdate = true
  }

  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  drawNumbers()

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      if (onFontRefresh?.() !== false) {
        drawNumbers()
      }
    })
  }

  return { tex, cols, rows }
}

function createContactlessSymbolTexture(mobile) {
  const s = mobile ? 0.5 : 1
  const width = Math.round(256 * s)
  const height = Math.round(384 * s)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, width, height)

  const cx = width * 0.36
  const cy = height * 0.5
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)'
  ctx.lineCap = 'round'
  ctx.lineWidth = 11 * s

  const radii = [24, 46, 68, 90]
  for (const r of radii) {
    ctx.beginPath()
    ctx.arc(cx, cy, r * s, -0.78, 0.78)
    ctx.stroke()
  }

  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

function createGlassReflectionTexture(mobile) {
  const s = mobile ? 0.5 : 1
  const width = Math.round(512 * s)
  const height = Math.round(710 * s)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, width, height)

  const grad = ctx.createLinearGradient(0, 0, width * 0.85, height * 0.75)
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.11)')
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.035)')
  grad.addColorStop(0.42, 'rgba(255, 255, 255, 0)')
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)

  return new CanvasTexture(canvas)
}

function createSubtleLaminateGrainTexture(mobile) {
  const size = mobile ? 128 : 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const imgData = ctx.createImageData(size, size)
  const data = imgData.data

  let seed = 1337
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < data.length; i += 4) {
    const v = 228 + Math.floor((rand() - 0.5) * 18)
    data[i] = v
    data[i + 1] = v
    data[i + 2] = v
    data[i + 3] = 255
  }
  ctx.putImageData(imgData, 0, 0)

  const tex = new CanvasTexture(canvas)
  tex.wrapS = RepeatWrapping
  tex.wrapT = RepeatWrapping
  tex.repeat.set(2, 2)
  return tex
}

function createDoorAOTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, size, size)

  const edge = 28
  const topGrad = ctx.createLinearGradient(0, 0, 0, edge)
  topGrad.addColorStop(0, 'rgba(20, 20, 24, 0.22)')
  topGrad.addColorStop(1, 'rgba(20, 20, 24, 0)')
  ctx.fillStyle = topGrad
  ctx.fillRect(0, 0, size, edge)

  const botGrad = ctx.createLinearGradient(0, size, 0, size - edge)
  botGrad.addColorStop(0, 'rgba(20, 20, 24, 0.22)')
  botGrad.addColorStop(1, 'rgba(20, 20, 24, 0)')
  ctx.fillStyle = botGrad
  ctx.fillRect(0, size - edge, size, edge)

  const leftGrad = ctx.createLinearGradient(0, 0, edge, 0)
  leftGrad.addColorStop(0, 'rgba(20, 20, 24, 0.22)')
  leftGrad.addColorStop(1, 'rgba(20, 20, 24, 0)')
  ctx.fillStyle = leftGrad
  ctx.fillRect(0, 0, edge, size)

  const rightGrad = ctx.createLinearGradient(size, 0, size - edge, 0)
  rightGrad.addColorStop(0, 'rgba(20, 20, 24, 0.22)')
  rightGrad.addColorStop(1, 'rgba(20, 20, 24, 0)')
  ctx.fillStyle = rightGrad
  ctx.fillRect(size - edge, 0, edge, size)

  return new CanvasTexture(canvas)
}

function createInteriorEdgeShadeTexture() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, size, size)

  const edge = 72
  const topGrad = ctx.createLinearGradient(0, 0, 0, edge)
  topGrad.addColorStop(0, 'rgba(16, 42, 76, 0.10)')
  topGrad.addColorStop(1, 'rgba(16, 42, 76, 0)')
  ctx.fillStyle = topGrad
  ctx.fillRect(0, 0, size, edge)

  const botGrad = ctx.createLinearGradient(0, size, 0, size - edge)
  botGrad.addColorStop(0, 'rgba(16, 42, 76, 0.10)')
  botGrad.addColorStop(1, 'rgba(16, 42, 76, 0)')
  ctx.fillStyle = botGrad
  ctx.fillRect(0, size - edge, size, edge)

  const leftGrad = ctx.createLinearGradient(0, 0, edge, 0)
  leftGrad.addColorStop(0, 'rgba(16, 42, 76, 0.09)')
  leftGrad.addColorStop(1, 'rgba(16, 42, 76, 0)')
  ctx.fillStyle = leftGrad
  ctx.fillRect(0, 0, edge, size)

  const rightGrad = ctx.createLinearGradient(size, 0, size - edge, 0)
  rightGrad.addColorStop(0, 'rgba(16, 42, 76, 0.09)')
  rightGrad.addColorStop(1, 'rgba(16, 42, 76, 0)')
  ctx.fillStyle = rightGrad
  ctx.fillRect(size - edge, 0, edge, size)

  return new CanvasTexture(canvas)
}

function createWallPlinthShadowTexture(mobile) {
  const s = mobile ? 0.5 : 1
  const width = Math.round(512 * s)
  const height = Math.round(256 * s)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, width, height)

  // Layer 1: wide soft ambient floor falloff directly beneath and slightly ahead of the plinth
  ctx.save()
  ctx.translate(width * 0.5, height * 0.44)
  ctx.scale(1, 0.36)
  const ambientGrad = ctx.createRadialGradient(0, 0, width * 0.14, 0, 0, width * 0.48)
  ambientGrad.addColorStop(0, 'rgba(14, 20, 30, 0.42)')
  ambientGrad.addColorStop(0.55, 'rgba(14, 20, 30, 0.24)')
  ambientGrad.addColorStop(0.82, 'rgba(14, 20, 30, 0.08)')
  ambientGrad.addColorStop(1, 'rgba(14, 20, 30, 0)')
  ctx.fillStyle = ambientGrad
  ctx.beginPath()
  ctx.arc(0, 0, width * 0.48, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Layer 2: full-width rectangular contact crease hugging the entire plinth front edge
  const creaseLeft = width * 0.075
  const creaseRight = width * 0.925
  const creaseCenterY = height * 0.36
  const creaseRadiusY = height * 0.16

  const horizMask = ctx.createLinearGradient(0, 0, width, 0)
  horizMask.addColorStop(0, 'rgba(10, 14, 22, 0)')
  horizMask.addColorStop(0.08, 'rgba(10, 14, 22, 0.58)')
  horizMask.addColorStop(0.5, 'rgba(10, 14, 22, 0.62)')
  horizMask.addColorStop(0.92, 'rgba(10, 14, 22, 0.58)')
  horizMask.addColorStop(1, 'rgba(10, 14, 22, 0)')

  const vertGrad = ctx.createLinearGradient(0, creaseCenterY - creaseRadiusY * 0.5, 0, creaseCenterY + creaseRadiusY * 1.45)
  vertGrad.addColorStop(0, 'rgba(10, 14, 22, 0.05)')
  vertGrad.addColorStop(0.28, 'rgba(10, 14, 22, 0.65)')
  vertGrad.addColorStop(0.62, 'rgba(10, 14, 22, 0.22)')
  vertGrad.addColorStop(1, 'rgba(10, 14, 22, 0)')

  const tmp = document.createElement('canvas')
  tmp.width = width
  tmp.height = height
  const tctx = tmp.getContext('2d')
  tctx.fillStyle = horizMask
  tctx.fillRect(0, 0, width, height)
  tctx.globalCompositeOperation = 'source-in'
  tctx.fillStyle = vertGrad
  tctx.fillRect(creaseLeft * 0.4, 0, creaseRight * 1.1, height)

  ctx.drawImage(tmp, 0, 0)

  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

export const HeroLocker3D = forwardRef(function HeroLocker3D(
  { panelRef, bgRef, onWebGLFail, onFirstFrame, posterUrl },
  ref
) {
  const containerRef = useRef(null)
  const scrollProgressRef = useRef(0)
  const walkProgressRef = useRef(0)
  const isMobileRef = useRef(typeof window !== 'undefined' ? window.innerWidth < 768 : false)
  const [webglFailed, setWebglFailed] = useState(
    () => typeof window !== 'undefined' && !hasWebGLSupport()
  )

  useImperativeHandle(ref, () => ({
    setScrollProgress(p, walk) {
      const clampedP = MathUtils.clamp(p, 0, 1)
      scrollProgressRef.current = clampedP
      walkProgressRef.current =
        walk !== undefined ? MathUtils.clamp(walk, 0, 1) : smooth01(0, 0.34, clampedP)
    },
    isWebGLReady() {
      return !webglFailed && hasWebGLSupport()
    },
  }))

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    if (webglFailed) {
      onWebGLFail?.()
      return
    }

    let renderer
    try {
      renderer = new WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      onWebGLFail?.()
      return
    }

    const mobileAtInit = window.innerWidth < 768
    isMobileRef.current = mobileAtInit
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0
    renderer.outputColorSpace = SRGBColorSpace

    const canvas = renderer.domElement
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', 'Interactive 3D Anuadi smart locker wall')
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    container.appendChild(canvas)

    const onContextLost = (e) => {
      e.preventDefault()
      setWebglFailed(true)
      onWebGLFail?.()
    }
    canvas.addEventListener('webglcontextlost', onContextLost, false)

    const scene = new Scene()
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()
    const texAnisotropy = Math.min(mobileAtInit ? 4 : 8, maxAnisotropy)

    let isDisposed = false
    let renderIfStatic = () => {}

    // Procedural RoomEnvironment gives balanced warm specular fill without an external HDRI
    const pmremGenerator = new PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = 0.45
    }
    roomEnv.dispose()

    const camera = new PerspectiveCamera(22, 1, 0.15, 65)

    // Warm sunlit office lighting matching the room photo (left window beams + warm ceiling strip)
    const keyLight = new DirectionalLight(0xfff1dc, 2.2)
    keyLight.position.set(-5.2, 6.8, 7.6)
    keyLight.castShadow = true
    const shadowMapSize = mobileAtInit ? 512 : 1024
    keyLight.shadow.mapSize.width = shadowMapSize
    keyLight.shadow.mapSize.height = shadowMapSize
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 28
    keyLight.shadow.camera.left = -6.5
    keyLight.shadow.camera.right = 6.5
    keyLight.shadow.camera.top = 5.5
    keyLight.shadow.camera.bottom = -5.5
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.radius = 4
    scene.add(keyLight)

    const fillLight = new DirectionalLight(0xf6ebd8, 0.65)
    fillLight.position.set(6.8, 2.4, 4.8)
    scene.add(fillLight)

    const rimLight = new DirectionalLight(0xfff5e4, 0.95)
    rimLight.position.set(0.4, 7.2, -3.5)
    scene.add(rimLight)

    // Responsive WebP oak textures (<= 512px mobile, <= 1024px desktop, hashed chunks)
    const textureLoader = new TextureLoader()
    const loadWebTexture = (url) =>
      new Promise((resolve) => {
        textureLoader.load(
          url,
          (tex) => resolve(tex),
          undefined,
          () => resolve(null)
        )
      })

    const grainTex = createSubtleLaminateGrainTexture(mobileAtInit)
    grainTex.anisotropy = texAnisotropy

    const doorAOTex = mobileAtInit ? null : createDoorAOTexture()

    const {
      lockedTex: screenLockedTex,
      unlockedTex: screenUnlockedTex,
      readyPromise: screenLogoPromise,
    } = createScreenTextures(mobileAtInit, () => {
      if (isDisposed) return false
      renderIfStatic()
      return true
    })
    screenLockedTex.anisotropy = texAnisotropy
    screenUnlockedTex.anisotropy = texAnisotropy

    // Number labels for the 14 surrounding doors (hero compartment is the 15th center bay)
    const doorLabels = Array.from({ length: WALL_COLS * WALL_ROWS - 1 }, (_, i) =>
      String(i + 1).padStart(3, '0')
    )
    const {
      tex: numberAtlasTex,
      cols: atlasCols,
      rows: atlasRows,
    } = createNumberAtlasTexture(doorLabels, () => {
      if (isDisposed) return false
      renderIfStatic()
      return true
    })
    numberAtlasTex.anisotropy = texAnisotropy

    const contactlessTex = createContactlessSymbolTexture(mobileAtInit)
    contactlessTex.anisotropy = texAnisotropy

    const glassReflectionTex = createGlassReflectionTexture(mobileAtInit)
    const bankShadowTex = createWallPlinthShadowTexture(mobileAtInit)

    // Materials
    const oakMat = new MeshStandardMaterial({
      color: 0xf6e7ce,
      roughness: 0.7,
      metalness: 0.02,
    })

    const doorMat = new MeshPhysicalMaterial({
      color: 0xf1e6d2,
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.18,
      clearcoatRoughness: 0.35,
      bumpMap: grainTex,
      bumpScale: 0.0022,
      roughnessMap: grainTex,
    })

    const interiorWallMat = new MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    })

    const backWallMat = new MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    })

    const interiorShadeTex = mobileAtInit ? null : createInteriorEdgeShadeTexture()
    const interiorShadeMat = interiorShadeTex
      ? new MeshBasicMaterial({
          map: interiorShadeTex,
          transparent: true,
          opacity: 1,
          depthWrite: false,
          toneMapped: false,
        })
      : null

    const doorAOMat = doorAOTex
      ? new MeshBasicMaterial({
          map: doorAOTex,
          transparent: true,
          premultipliedAlpha: true,
          opacity: 0.55,
          blending: MultiplyBlending,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        })
      : null

    const carcassMat = new MeshStandardMaterial({
      color: 0x16191e,
      roughness: 0.92,
      metalness: 0.05,
    })

    const plinthMat = new MeshStandardMaterial({
      color: 0x1a1e24,
      roughness: 0.82,
      metalness: 0.1,
    })

    const bankShadowMat = new MeshBasicMaterial({
      map: bankShadowTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      toneMapped: false,
    })

    const bezelMat = new MeshStandardMaterial({
      color: 0x0b0d10,
      roughness: 0.22,
      metalness: 0.24,
    })

    const readerMat = new MeshStandardMaterial({
      color: 0x121418,
      roughness: 0.34,
      metalness: 0.18,
    })

    const contactlessMat = new MeshBasicMaterial({
      map: contactlessTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })

    const ledHousingMat = new MeshStandardMaterial({
      color: 0xc5ccd5,
      roughness: 0.24,
      metalness: 0.9,
    })

    const ledRingMat = new MeshStandardMaterial({
      color: LOCKED_LED_COLOR.clone(),
      emissive: LOCKED_LED_COLOR.clone(),
      emissiveIntensity: 1.0,
      roughness: 0.25,
      metalness: 0.1,
    })

    const bankLedMat = new MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    })

    const numberAtlasMat = new MeshBasicMaterial({
      map: numberAtlasTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
    numberAtlasMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <uv_pars_vertex>', '#include <uv_pars_vertex>\nattribute vec4 aUvRect;')
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
          #ifdef USE_MAP
            vMapUv = MAP_UV * aUvRect.zw + aUvRect.xy;
          #endif`
        )
    }
    numberAtlasMat.customProgramCacheKey = () => 'locker-number-atlas-v1'

    const cardMat = new MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.26,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: 0,
    })

    const screenMat = new MeshBasicMaterial({
      map: screenLockedTex,
      toneMapped: false,
    })

    const glassReflectionMat = new MeshBasicMaterial({
      map: glassReflectionTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      toneMapped: false,
    })

    // Coordinate origin (0, 0, 0) sits directly at the center of the hero compartment bay
    const wallGroup = new Group()
    scene.add(wallGroup)

    const doorSize = 1.62
    const doorGap = 0.016
    const cellGap = 0.032 // Clean ~4mm architectural reveal gap between neighboring doors
    const cellPitch = doorSize + cellGap
    const doorDepth = 0.044

    const innerW = doorSize + doorGap * 2
    const innerH = doorSize + doorGap * 2
    const cabinetDepth = 1.24
    const wallT = 0.06
    const frameThick = 0.14
    const frameOverhang = 0.028
    const oakDepth = cabinetDepth + frameOverhang
    const plinthH = 0.15
    const plinthRecess = 0.1

    const bankInnerW = WALL_COLS * cellPitch + 0.02
    const bankInnerH = WALL_ROWS * cellPitch + 0.02
    const bankOuterW = bankInnerW + frameThick * 2
    const bankOuterH = bankInnerH + frameThick * 2
    const bankBottomY = -bankOuterH / 2
    const floorY = bankBottomY - plinthH

    const cavityFrontZ = cabinetDepth / 2 - 0.035
    const cavityDepth = cabinetDepth - 0.09
    const cavityBackZ = cavityFrontZ - cavityDepth
    const doorZ = cabinetDepth / 2 - 0.02
    const localFrontZ = doorDepth / 2

    const geometriesToDispose = []
    const materialsToDispose = [
      oakMat,
      doorMat,
      interiorWallMat,
      backWallMat,
      interiorShadeMat,
      doorAOMat,
      carcassMat,
      plinthMat,
      bankShadowMat,
      bezelMat,
      readerMat,
      contactlessMat,
      ledHousingMat,
      ledRingMat,
      bankLedMat,
      numberAtlasMat,
      cardMat,
      screenMat,
      glassReflectionMat,
    ].filter(Boolean)
    const texturesToDispose = [
      grainTex,
      doorAOTex,
      interiorShadeTex,
      screenLockedTex,
      screenUnlockedTex,
      numberAtlasTex,
      contactlessTex,
      glassReflectionTex,
      bankShadowTex,
    ].filter(Boolean)

    // 1. Dark recessed cabinet carcass split around the central open hero compartment (0, 0)
    const carcassBackZ = -cabinetDepth / 2 + 0.04
    const carcassDepth = cavityFrontZ - carcassBackZ
    const carcassMidZ = (cavityFrontZ + carcassBackZ) / 2
    const leftBlockW = HERO_COL * cellPitch - doorGap
    const rightBlockW = (WALL_COLS - HERO_COL - 1) * cellPitch - doorGap
    const topBandH = (WALL_ROWS - HERO_ROW - 1) * cellPitch - doorGap
    const botBandH = HERO_ROW * cellPitch - doorGap

    const sideCarcassGeo = new BoxGeometry(leftBlockW, bankInnerH, carcassDepth)
    const rightCarcassGeo = new BoxGeometry(rightBlockW, bankInnerH, carcassDepth)
    const topCarcassGeo = new BoxGeometry(innerW, topBandH, carcassDepth)
    const botCarcassGeo = new BoxGeometry(innerW, botBandH, carcassDepth)
    geometriesToDispose.push(sideCarcassGeo, rightCarcassGeo, topCarcassGeo, botCarcassGeo)

    const leftCarcass = new Mesh(sideCarcassGeo, carcassMat)
    leftCarcass.position.set(-bankInnerW / 2 + leftBlockW / 2, 0, carcassMidZ)
    leftCarcass.castShadow = true
    leftCarcass.receiveShadow = true
    wallGroup.add(leftCarcass)

    const rightCarcass = new Mesh(rightCarcassGeo, carcassMat)
    rightCarcass.position.set(bankInnerW / 2 - rightBlockW / 2, 0, carcassMidZ)
    rightCarcass.castShadow = true
    rightCarcass.receiveShadow = true
    wallGroup.add(rightCarcass)

    const topCarcass = new Mesh(topCarcassGeo, carcassMat)
    topCarcass.position.set(0, bankInnerH / 2 - topBandH / 2, carcassMidZ)
    topCarcass.castShadow = true
    topCarcass.receiveShadow = true
    wallGroup.add(topCarcass)

    const botCarcass = new Mesh(botCarcassGeo, carcassMat)
    botCarcass.position.set(0, -bankInnerH / 2 + botBandH / 2, carcassMidZ)
    botCarcass.castShadow = true
    botCarcass.receiveShadow = true
    wallGroup.add(botCarcass)

    // 2. Outer oak wood surround frame around the full 5x3 wall
    const edgeRadius = 0.008
    const sideOakGeo = new RoundedBoxGeometry(frameThick, bankOuterH, oakDepth, 2, edgeRadius)
    const horizOakGeo = new RoundedBoxGeometry(bankInnerW, frameThick, oakDepth, 2, edgeRadius)
    geometriesToDispose.push(sideOakGeo, horizOakGeo)

    const leftOak = new Mesh(sideOakGeo, oakMat)
    leftOak.position.set(-bankInnerW / 2 - frameThick / 2, 0, frameOverhang / 2)
    leftOak.castShadow = true
    leftOak.receiveShadow = true
    wallGroup.add(leftOak)

    const rightOak = new Mesh(sideOakGeo, oakMat)
    rightOak.position.set(bankInnerW / 2 + frameThick / 2, 0, frameOverhang / 2)
    rightOak.castShadow = true
    rightOak.receiveShadow = true
    wallGroup.add(rightOak)

    const topOak = new Mesh(horizOakGeo, oakMat)
    topOak.position.set(0, bankInnerH / 2 + frameThick / 2, frameOverhang / 2)
    topOak.castShadow = true
    topOak.receiveShadow = true
    wallGroup.add(topOak)

    const bottomOak = new Mesh(horizOakGeo, oakMat)
    bottomOak.position.set(0, -bankInnerH / 2 - frameThick / 2, frameOverhang / 2)
    bottomOak.castShadow = true
    bottomOak.receiveShadow = true
    wallGroup.add(bottomOak)

    // 3. Bank plinth + under-frame AO + office floor & architectural wall backdrop
    const plinthW = bankOuterW - 0.16
    const plinthD = cabinetDepth - plinthRecess
    const plinthGeo = new BoxGeometry(plinthW, plinthH, plinthD)
    geometriesToDispose.push(plinthGeo)
    const plinthMesh = new Mesh(plinthGeo, plinthMat)
    plinthMesh.position.set(0, bankBottomY - plinthH / 2, -plinthRecess / 2)
    plinthMesh.castShadow = true
    plinthMesh.receiveShadow = true
    wallGroup.add(plinthMesh)

    if (!mobileAtInit) {
      const underFrameAOGeo = new BoxGeometry(plinthW + 0.015, 0.032, plinthD + 0.015)
      const underFrameAOMat = new MeshBasicMaterial({
        color: 0x0c0e12,
        transparent: true,
        opacity: 0.45,
      })
      geometriesToDispose.push(underFrameAOGeo)
      materialsToDispose.push(underFrameAOMat)
      const underFrameAO = new Mesh(underFrameAOGeo, underFrameAOMat)
      underFrameAO.position.set(0, bankBottomY - 0.016, -plinthRecess / 2)
      wallGroup.add(underFrameAO)
    }

    // Soft contact shadow directly under the plinth on transparent floor plane
    const floorShadowStripGeo = new PlaneGeometry(bankOuterW + 1.25, 2.35)
    geometriesToDispose.push(floorShadowStripGeo)

    const floorShadowStrip = new Mesh(floorShadowStripGeo, bankShadowMat)
    floorShadowStrip.rotation.x = -Math.PI / 2
    floorShadowStrip.position.set(0.14, floorY + 0.002, cabinetDepth / 2 + 0.28)
    wallGroup.add(floorShadowStrip)

    // 4. Instanced oak doors, etched/badge numbers (001-014), and status LEDs
    const instanceCoords = []
    for (let row = WALL_ROWS - 1; row >= 0; row--) {
      for (let col = 0; col < WALL_COLS; col++) {
        if (col === HERO_COL && row === HERO_ROW) continue
        const x = (col - HERO_COL) * cellPitch
        const y = (row - HERO_ROW) * cellPitch
        instanceCoords.push({ x, y })
      }
    }

    const instCount = instanceCoords.length
    const instDoorGeo = new RoundedBoxGeometry(doorSize, doorSize, doorDepth, 2, 0.008)
    const instDoorMesh = new InstancedMesh(instDoorGeo, oakMat, instCount)
    instDoorMesh.castShadow = true
    instDoorMesh.receiveShadow = true

    const numPlaneW = 0.34
    const numPlaneH = 0.195
    const instNumberGeo = new PlaneGeometry(numPlaneW, numPlaneH)
    const uvRectArray = new Float32Array(instCount * 4)

    const instLedBezelGeo = new CylinderGeometry(0.028, 0.028, 0.008, 18)
    instLedBezelGeo.rotateX(Math.PI / 2)
    const instLedDotGeo = new CylinderGeometry(0.017, 0.017, 0.01, 16)
    instLedDotGeo.rotateX(Math.PI / 2)

    const instNumberMesh = new InstancedMesh(instNumberGeo, numberAtlasMat, instCount)
    const instLedBezelMesh = new InstancedMesh(instLedBezelGeo, ledHousingMat, instCount)
    const instLedDotMesh = new InstancedMesh(instLedDotGeo, bankLedMat, instCount)

    geometriesToDispose.push(instDoorGeo, instNumberGeo, instLedBezelGeo, instLedDotGeo)

    const dummyMat = new Matrix4()
    const subtleOakTints = [0xffffff, 0xfbf4ea, 0xf7eee0, 0xfdf9f2]
    const ledPalette = [0x22c55e, 0x22c55e, 0x22c55e, 0x94a3b8]
    const tempColor = new Color()

    for (let i = 0; i < instCount; i++) {
      const { x, y } = instanceCoords[i]

      dummyMat.makeTranslation(x, y, doorZ)
      instDoorMesh.setMatrixAt(i, dummyMat)
      tempColor.setHex(subtleOakTints[(i * 3 + 1) % subtleOakTints.length])
      instDoorMesh.setColorAt(i, tempColor)

      // Number badge near upper-left of each door
      const badgeX = x - doorSize * 0.31
      const badgeY = y + doorSize * 0.35
      dummyMat.makeTranslation(badgeX, badgeY, doorZ + localFrontZ + 0.003)
      instNumberMesh.setMatrixAt(i, dummyMat)

      const aCol = i % atlasCols
      const aRow = Math.floor(i / atlasCols)
      uvRectArray[i * 4 + 0] = aCol / atlasCols
      uvRectArray[i * 4 + 1] = 1 - (aRow + 1) / atlasRows
      uvRectArray[i * 4 + 2] = 1 / atlasCols
      uvRectArray[i * 4 + 3] = 1 / atlasRows

      // Small status LED right below the number
      const dotX = badgeX - 0.08
      const dotY = badgeY - 0.14
      dummyMat.makeTranslation(dotX, dotY, doorZ + localFrontZ + 0.002)
      instLedBezelMesh.setMatrixAt(i, dummyMat)

      dummyMat.makeTranslation(dotX, dotY, doorZ + localFrontZ + 0.004)
      instLedDotMesh.setMatrixAt(i, dummyMat)
      tempColor.setHex(ledPalette[(i * 5 + 2) % ledPalette.length])
      instLedDotMesh.setColorAt(i, tempColor)
    }

    instNumberGeo.setAttribute('aUvRect', new InstancedBufferAttribute(uvRectArray, 4))
    instDoorMesh.instanceMatrix.needsUpdate = true
    if (instDoorMesh.instanceColor) instDoorMesh.instanceColor.needsUpdate = true
    instNumberMesh.instanceMatrix.needsUpdate = true
    instLedBezelMesh.instanceMatrix.needsUpdate = true
    instLedDotMesh.instanceMatrix.needsUpdate = true
    if (instLedDotMesh.instanceColor) instLedDotMesh.instanceColor.needsUpdate = true

    wallGroup.add(instDoorMesh)
    wallGroup.add(instNumberMesh)
    wallGroup.add(instLedBezelMesh)
    wallGroup.add(instLedDotMesh)

    // 5. HERO LOCKER BAY at (0, 0) — REUSED hollow interior, shelf, door, screen, reader & card
    const rimStripH = new BoxGeometry(innerW, wallT, 0.03)
    const rimStripV = new BoxGeometry(wallT, innerH, 0.03)
    geometriesToDispose.push(rimStripH, rimStripV)

    const topRim = new Mesh(rimStripH, carcassMat)
    topRim.position.set(0, innerH / 2 - wallT / 2, cavityFrontZ)
    wallGroup.add(topRim)

    const botRim = new Mesh(rimStripH, carcassMat)
    botRim.position.set(0, -innerH / 2 + wallT / 2, cavityFrontZ)
    wallGroup.add(botRim)

    const leftRim = new Mesh(rimStripV, carcassMat)
    leftRim.position.set(-innerW / 2 + wallT / 2, 0, cavityFrontZ)
    wallGroup.add(leftRim)

    const rightRim = new Mesh(rimStripV, carcassMat)
    rightRim.position.set(innerW / 2 - wallT / 2, 0, cavityFrontZ)
    wallGroup.add(rightRim)

    const cavW = innerW - wallT * 2
    const cavH = innerH - wallT * 2
    const backWallGeo = new BoxGeometry(cavW + 0.04, cavH + 0.04, 0.04)
    const sideWallGeo = new BoxGeometry(wallT, cavH + wallT * 2, cavityDepth)
    const horizWallGeo = new BoxGeometry(innerW, wallT, cavityDepth)
    geometriesToDispose.push(backWallGeo, sideWallGeo, horizWallGeo)

    const backWall = new Mesh(backWallGeo, backWallMat)
    backWall.position.set(0, 0, cavityBackZ)
    wallGroup.add(backWall)

    const leftWall = new Mesh(sideWallGeo, interiorWallMat)
    leftWall.position.set(-innerW / 2 + wallT / 2, 0, cavityFrontZ - cavityDepth / 2)
    wallGroup.add(leftWall)

    const rightWall = new Mesh(sideWallGeo, interiorWallMat)
    rightWall.position.set(innerW / 2 - wallT / 2, 0, cavityFrontZ - cavityDepth / 2)
    wallGroup.add(rightWall)

    const topWall = new Mesh(horizWallGeo, interiorWallMat)
    topWall.position.set(0, innerH / 2 - wallT / 2, cavityFrontZ - cavityDepth / 2)
    wallGroup.add(topWall)

    const botWall = new Mesh(horizWallGeo, interiorWallMat)
    botWall.position.set(0, -innerH / 2 + wallT / 2, cavityFrontZ - cavityDepth / 2)
    wallGroup.add(botWall)

    if (!mobileAtInit && interiorShadeMat) {
      const backShadeGeo = new PlaneGeometry(cavW, cavH)
      const sideShadeGeo = new PlaneGeometry(cavityDepth, cavH)
      geometriesToDispose.push(backShadeGeo, sideShadeGeo)

      const backShadeMesh = new Mesh(backShadeGeo, interiorShadeMat)
      backShadeMesh.position.set(0, 0, cavityBackZ + 0.022)
      wallGroup.add(backShadeMesh)

      const leftShade = new Mesh(sideShadeGeo, interiorShadeMat)
      leftShade.rotation.y = Math.PI / 2
      leftShade.position.set(-innerW / 2 + wallT + 0.002, 0, cavityFrontZ - cavityDepth / 2)
      wallGroup.add(leftShade)

      const rightShade = new Mesh(sideShadeGeo, interiorShadeMat)
      rightShade.rotation.y = -Math.PI / 2
      rightShade.position.set(innerW / 2 - wallT - 0.002, 0, cavityFrontZ - cavityDepth / 2)
      wallGroup.add(rightShade)
    }

    const shelfDepth = cavityDepth - 0.14
    const shelfGeo = new BoxGeometry(cavW + 0.01, 0.036, shelfDepth)
    geometriesToDispose.push(shelfGeo)
    const shelfMesh = new Mesh(shelfGeo, interiorWallMat)
    shelfMesh.position.set(0, -0.24, cavityBackZ + shelfDepth / 2 + 0.01)
    wallGroup.add(shelfMesh)

    const shelfEdgeGeo = new PlaneGeometry(cavW, 0.014)
    const shelfEdgeMat = new MeshBasicMaterial({
      color: 0x102a4c,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      toneMapped: false,
    })
    geometriesToDispose.push(shelfEdgeGeo)
    materialsToDispose.push(shelfEdgeMat)
    const shelfEdge = new Mesh(shelfEdgeGeo, shelfEdgeMat)
    shelfEdge.position.set(0, -0.24 - 0.019, cavityBackZ + shelfDepth + 0.012)
    wallGroup.add(shelfEdge)

    const interiorLight = new PointLight(0xffe6bf, 0, 3.6, 1.4)
    interiorLight.position.set(0, cavH / 2 - 0.16, cavityFrontZ - 0.35)
    wallGroup.add(interiorLight)

    // Hinged Hero Door pivoting cleanly on its left edge at (x = -doorSize / 2, y = 0)
    const doorPivot = new Group()
    doorPivot.position.set(-doorSize / 2, 0, doorZ)
    wallGroup.add(doorPivot)

    const doorCenterX = doorSize / 2

    const doorGeo = new RoundedBoxGeometry(doorSize, doorSize, doorDepth, 2, 0.008)
    geometriesToDispose.push(doorGeo)

    const doorMesh = new Mesh(doorGeo, doorMat)
    doorMesh.position.set(doorCenterX, 0, 0)
    doorMesh.castShadow = true
    doorMesh.receiveShadow = true
    doorPivot.add(doorMesh)

    if (!mobileAtInit && doorAOMat) {
      const doorAOPlaneGeo = new PlaneGeometry(doorSize - 0.01, doorSize - 0.01)
      geometriesToDispose.push(doorAOPlaneGeo)
      const aoPlane = new Mesh(doorAOPlaneGeo, doorAOMat)
      aoPlane.position.set(doorCenterX, 0, localFrontZ + 0.0005)
      doorPivot.add(aoPlane)
    }

    // Flush portrait touchscreen centered on the hero door
    const bezelW = 0.72
    const bezelH = 0.96
    const bezelD = 0.014
    const bezelGeo = new RoundedBoxGeometry(bezelW, bezelH, bezelD, 2, 0.012)
    geometriesToDispose.push(bezelGeo)
    const bezelMesh = new Mesh(bezelGeo, bezelMat)
    bezelMesh.position.set(doorCenterX, 0, localFrontZ + 0.004)
    doorPivot.add(bezelMesh)

    const screenW = bezelW - 0.056
    const screenH = bezelH - 0.056
    const screenGeo = new PlaneGeometry(screenW, screenH)
    geometriesToDispose.push(screenGeo)
    const screenMesh = new Mesh(screenGeo, screenMat)
    screenMesh.position.set(doorCenterX, 0, localFrontZ + 0.016)
    doorPivot.add(screenMesh)

    const glassGeo = new PlaneGeometry(screenW, screenH)
    geometriesToDispose.push(glassGeo)
    const glassMesh = new Mesh(glassGeo, glassReflectionMat)
    glassMesh.position.set(doorCenterX, 0, localFrontZ + 0.0185)
    doorPivot.add(glassMesh)

    // Flush contactless card reader + red/green status LED left of the screen
    const readerX = doorCenterX - 0.56
    const readerY = 0.04
    const readerW = 0.165
    const readerH = 0.245
    const readerD = 0.012
    const readerGeo = new RoundedBoxGeometry(readerW, readerH, readerD, 2, 0.018)
    const contactlessGeo = new PlaneGeometry(readerW * 0.85, readerH * 0.85)
    geometriesToDispose.push(readerGeo, contactlessGeo)

    const readerMesh = new Mesh(readerGeo, readerMat)
    readerMesh.position.set(readerX, readerY, localFrontZ + 0.002)
    doorPivot.add(readerMesh)

    const contactlessMesh = new Mesh(contactlessGeo, contactlessMat)
    contactlessMesh.position.set(readerX, readerY, localFrontZ + 0.0085)
    doorPivot.add(contactlessMesh)

    const ledY = readerY - 0.185
    const ledHousingGeo = new CylinderGeometry(0.036, 0.036, 0.01, 24)
    const ledRingGeo = new TorusGeometry(0.026, 0.0065, 12, 28)
    geometriesToDispose.push(ledHousingGeo, ledRingGeo)

    const ledHousing = new Mesh(ledHousingGeo, ledHousingMat)
    ledHousing.rotation.x = Math.PI / 2
    ledHousing.position.set(readerX, ledY, localFrontZ + 0.002)
    doorPivot.add(ledHousing)

    const ledRing = new Mesh(ledRingGeo, ledRingMat)
    ledRing.position.set(readerX, ledY, localFrontZ + 0.008)
    doorPivot.add(ledRing)

    // Plain white access card (taps reader right before hero door opens)
    const tapTargetX = doorPivot.position.x + readerX
    const tapTargetY = doorPivot.position.y + readerY
    const tapTargetZ = doorPivot.position.z + localFrontZ + 0.026

    const cardGeo = new RoundedBoxGeometry(0.18, 0.28, 0.008, 2, 0.014)
    geometriesToDispose.push(cardGeo)
    const accessCard = new Mesh(cardGeo, cardMat)
    accessCard.visible = false
    wallGroup.add(accessCard)

    // Compute camera rest pose standing the plinth cleanly on the office photo floor slot
    const plinthFrontZ = plinthD / 2 - plinthRecess / 2
    const plinthAnchorWorld = new Vector3(0, floorY, plinthFrontZ)
    const wallLeftWorld = new Vector3(-bankOuterW / 2, floorY, plinthFrontZ)
    const wallRightWorld = new Vector3(bankOuterW / 2, floorY, plinthFrontZ)
    const projAnchor = new Vector3()
    const projLeft = new Vector3()
    const projRight = new Vector3()

    const computeCameraRig = () => {
      const heroRect = container.getBoundingClientRect()
      const w = Math.max(1, heroRect.width)
      const h = Math.max(1, heroRect.height)
      const mobile = isMobileRef.current
      const tanHalfFov = Math.tan(MathUtils.degToRad(22 / 2))

      const panelEl = panelRef?.current
      let slotRect = panelEl?.getBoundingClientRect()
      if (!slotRect || slotRect.width <= 0 || slotRect.height <= 0) {
        slotRect = heroRect
      }

      // Fit the entire 5x3 locker cabinet cleanly inside the right (desktop) or lower (mobile) slot
      const targetVisibleWallW = bankOuterW * (mobile ? 1.02 : 1.03)
      const visHAtSlotW = (targetVisibleWallW * h) / Math.max(1, slotRect.width)
      const totalModelH = bankOuterH + plinthH
      const minVisHForWallH = (totalModelH * 1.03 * h) / Math.max(1, slotRect.height)
      const restVisH = Math.max(visHAtSlotW, minVisHForWallH)
      const restDist = Math.max(9.5, restVisH / (2 * tanHalfFov))

      // Near-level camera matching the room photo's central horizontal skirting line
      const restCamPos = new Vector3(
        mobile ? 0 : -0.32,
        mobile ? 0.16 : 0.28,
        restDist
      )
      const restLookAt = new Vector3(0, -plinthH * 0.5, 0)

      const viewOffsetX = slotRect.left + slotRect.width / 2 - (heroRect.left + w / 2)
      let viewOffsetY = slotRect.top + slotRect.height / 2 - (heroRect.top + h / 2)

      // Project front bottom edge of the dark plinth to exact pixel Y and lock onto slotRect.bottom
      camera.aspect = w / h
      camera.position.copy(restCamPos)
      camera.lookAt(restLookAt)
      camera.setViewOffset(w, h, -viewOffsetX, -viewOffsetY, w, h)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld(true)
      const plinthCorner = plinthAnchorWorld.clone().project(camera)
      const projectedBottomPx = heroRect.top + ((1 - plinthCorner.y) * h) / 2
      viewOffsetY += slotRect.bottom - projectedBottomPx

      // Record exact resting projection of the floor-plinth line so background scales 1:1 with camera
      camera.setViewOffset(w, h, -viewOffsetX, -viewOffsetY, w, h)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld(true)
      projAnchor.copy(plinthAnchorWorld).project(camera)
      projLeft.copy(wallLeftWorld).project(camera)
      projRight.copy(wallRightWorld).project(camera)
      const restAnchorX = ((projAnchor.x + 1) * w) / 2
      const restAnchorY = ((1 - projAnchor.y) * h) / 2
      const restWallSpanPx = Math.max(1, ((projRight.x - projLeft.x) * w) / 2)

      camera.clearViewOffset()
      camera.updateProjectionMatrix()

      // Target distance when zoomed in directly on hero locker door (fullscreen)
      const heroTargetVisW = mobile ? 2.05 : 3.25
      const heroVisHFromW = (heroTargetVisW * h) / Math.max(1, w)
      const heroVisH = Math.max(heroVisHFromW, mobile ? 3.85 : 2.9)
      const heroDist = heroVisH / (2 * tanHalfFov)

      return {
        w,
        h,
        restCamPos,
        restLookAt,
        restDist,
        invRestDist: 1 / restDist,
        invHeroDist: 1 / heroDist,
        viewOffsetX,
        viewOffsetY,
        heroDist,
        restAnchorX,
        restAnchorY,
        restWallSpanPx,
      }
    }

    let rig = computeCameraRig()
    let lastResizeW = container.clientWidth || window.innerWidth
    let hasNotifiedFirstFrame = false

    const updateSize = (force = false) => {
      const rect = container.getBoundingClientRect()
      const w = Math.max(1, Math.round(rect.width))
      const h = Math.max(1, Math.round(rect.height))
      const nowMobile = window.innerWidth < 768

      if (!force && nowMobile && isMobileRef.current && Math.abs(w - lastResizeW) < 2) {
        return
      }

      lastResizeW = w
      isMobileRef.current = nowMobile
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
      rig = computeCameraRig()
      if (hasNotifiedFirstFrame) renderIfStatic()
    }

    updateSize(true)
    const resizeObserver = new ResizeObserver(() => updateSize(false))
    resizeObserver.observe(container)

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let prefersReduced = motionQuery.matches
    let isUnlockedState = false
    const tempCamPos = new Vector3()
    const tempLookAt = new Vector3()
    const heroFrontPos = new Vector3()
    const insidePosVec = new Vector3()
    const originVec = new Vector3(0, 0, 0)
    const insideLookVec = new Vector3(0, 0, cavityBackZ)

    const applySceneState = (p) => {
      const mobile = isMobileRef.current

      // 0.00-0.34: camera walks forward along straight path toward center hero door (driven by GSAP easing)
      const tZoom = walkProgressRef.current
      // 0.35-0.49: white access card slides in and taps reader
      const cardIn = smooth01(0.35, 0.42, p)
      const cardOut = smooth01(0.44, 0.5, p)
      // 0.47-0.74: hero door swings open 110 degrees
      const tOpen = smooth01(0.47, 0.74, p)
      // 0.64-0.86: camera moves cleanly into flat white locker cavity before crossfade
      const tEnter = smooth01(0.64, mobile ? 0.84 : 0.86, p)
      const shadeFade = smooth01(0.64, 0.82, p)

      const offsetX = rig.viewOffsetX * (1 - tZoom)
      const offsetY = rig.viewOffsetY * (1 - tZoom)
      if (Math.abs(offsetX) > 0.25 || Math.abs(offsetY) > 0.25) {
        camera.setViewOffset(rig.w, rig.h, -offsetX, -offsetY, rig.w, rig.h)
      } else {
        camera.clearViewOffset()
      }

      // Access card animation
      const cardAlpha = cardIn * (1 - cardOut)
      if (cardAlpha > 0.01 && p > 0.33 && p < 0.52) {
        accessCard.visible = true
        cardMat.opacity = Math.min(1, smooth01(0.35, 0.38, p) * (1 - smooth01(0.46, 0.5, p)))
        const slideOffset = 1 - cardIn + cardOut
        accessCard.position.set(
          tapTargetX - slideOffset * 0.62,
          tapTargetY - slideOffset * 0.16,
          tapTargetZ + slideOffset * 0.38
        )
        accessCard.rotation.set(
          slideOffset * 0.15,
          slideOffset * 0.42,
          slideOffset * 0.18
        )
      } else {
        accessCard.visible = false
        cardMat.opacity = 0
      }

      // Lock / Unlock state right at card tap (p >= 0.42)
      const shouldBeUnlocked = p >= 0.42
      if (shouldBeUnlocked !== isUnlockedState) {
        isUnlockedState = shouldBeUnlocked
        const nextLedColor = isUnlockedState ? UNLOCKED_LED_COLOR : LOCKED_LED_COLOR
        ledRingMat.color.copy(nextLedColor)
        ledRingMat.emissive.copy(nextLedColor)
        screenMat.map = isUnlockedState ? screenUnlockedTex : screenLockedTex
        screenMat.needsUpdate = true
      }

      doorPivot.rotation.y = tOpen * DOOR_OPEN_RAD
      interiorLight.intensity = MathUtils.lerp(0, 1.4, tOpen) * (1 - shadeFade)
      bankShadowMat.opacity = 0.92 * (1 - smooth01(0.32, 0.42, p))

      if (interiorShadeMat) {
        interiorShadeMat.opacity = mobile ? 0 : 1 - shadeFade
      }
      shelfEdgeMat.opacity = 0.1 * (1 - shadeFade)

      // Smooth camera walk toward fixed locker wall: interpolate 1/z linearly in tZoom for steady visual approach
      heroFrontPos.set(0, 0, rig.heroDist)

      if (tEnter <= 0.0001) {
        const invZ = MathUtils.lerp(rig.invRestDist, rig.invHeroDist, tZoom)
        tempCamPos.set(
          MathUtils.lerp(rig.restCamPos.x, 0, tZoom),
          MathUtils.lerp(rig.restCamPos.y, 0, tZoom),
          1 / invZ
        )
        tempLookAt.lerpVectors(rig.restLookAt, originVec, tZoom)
      } else {
        insidePosVec.set(0, 0, mobile ? 0.34 : 0.3)
        tempCamPos.lerpVectors(heroFrontPos, insidePosVec, tEnter)
        tempLookAt.lerpVectors(originVec, insideLookVec, tEnter)
      }

      camera.position.copy(tempCamPos)
      camera.lookAt(tempLookAt)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld(true)

      // Synchronize 2D office background scale, floor plinth anchor, and subtle close-up blur from live projection
      const bgEl = bgRef?.current
      if (bgEl && tEnter <= 0.0001) {
        if (tZoom <= 0.0001) {
          bgEl.style.transformOrigin = '50% 50%'
          bgEl.style.transform = 'translate3d(0px, 0px, 0px) scale(1)'
          bgEl.style.filter = 'none'
        } else {
          projAnchor.copy(plinthAnchorWorld).project(camera)
          projLeft.copy(wallLeftWorld).project(camera)
          projRight.copy(wallRightWorld).project(camera)

          const currAnchorX = ((projAnchor.x + 1) * rig.w) / 2
          const currAnchorY = ((1 - projAnchor.y) * rig.h) / 2
          const currSpanPx = Math.max(1, ((projRight.x - projLeft.x) * rig.w) / 2)

          const scale = currSpanPx / rig.restWallSpanPx
          const dx = currAnchorX - rig.restAnchorX
          const dy = currAnchorY - rig.restAnchorY
          const blurPx = smooth01(0.25, 1.0, tZoom) * 3.5

          bgEl.style.transformOrigin = `${rig.restAnchorX.toFixed(2)}px ${rig.restAnchorY.toFixed(2)}px`
          bgEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0px) scale(${scale.toFixed(5)})`
          bgEl.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none'
        }
      }
    }

    const renderStaticFrame = () => {
      applySceneState(0)
      renderer.render(scene, camera)
    }

    renderIfStatic = () => {
      if (prefersReduced && !isDisposed) renderStaticFrame()
    }

    let isVisible = true
    let isTabActive = !document.hidden
    let rafId = null

    const animate = () => {
      if (prefersReduced || !isVisible || !isTabActive) {
        rafId = null
        return
      }

      applySceneState(scrollProgressRef.current)
      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    const startLoop = () => {
      if (!hasNotifiedFirstFrame) return
      if (prefersReduced) {
        renderStaticFrame()
        return
      }
      if (rafId === null && isVisible && isTabActive) {
        rafId = requestAnimationFrame(animate)
      }
    }

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        if (isVisible) startLoop()
        else stopLoop()
      },
      { threshold: 0.01 }
    )
    intersectionObserver.observe(container)

    const onVisibilityChange = () => {
      isTabActive = !document.hidden
      if (isTabActive) startLoop()
      else stopLoop()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    const onMotionChange = (e) => {
      prefersReduced = e.matches
      if (prefersReduced) {
        stopLoop()
        renderStaticFrame()
      } else {
        startLoop()
      }
    }
    motionQuery.addEventListener?.('change', onMotionChange)

    const diffUrl = mobileAtInit ? oakDiff512Url : oakDiff1024Url
    const roughUrl = mobileAtInit ? oakRough512Url : oakRough1024Url
    const oakTexturePromise = Promise.all([loadWebTexture(diffUrl), loadWebTexture(roughUrl)])
      .then(([oakDiffTex, oakRoughTex]) => {
        if (isDisposed) {
          oakDiffTex?.dispose()
          oakRoughTex?.dispose()
          return
        }
        if (oakDiffTex) {
          oakDiffTex.colorSpace = SRGBColorSpace
          oakDiffTex.wrapS = RepeatWrapping
          oakDiffTex.wrapT = RepeatWrapping
          oakDiffTex.repeat.set(1.2, 1.2)
          oakDiffTex.anisotropy = texAnisotropy
          oakMat.map = oakDiffTex
          texturesToDispose.push(oakDiffTex)
        }
        if (oakRoughTex) {
          oakRoughTex.wrapS = RepeatWrapping
          oakRoughTex.wrapT = RepeatWrapping
          oakRoughTex.repeat.set(1.2, 1.2)
          oakRoughTex.anisotropy = texAnisotropy
          oakMat.roughnessMap = oakRoughTex
          texturesToDispose.push(oakRoughTex)
        }
        oakMat.needsUpdate = true
      })
      .catch(() => {})

    Promise.all([oakTexturePromise, screenLogoPromise]).then(() => {
      if (isDisposed) return
      rig = computeCameraRig()
      applySceneState(scrollProgressRef.current, 0)
      renderer.shadowMap.needsUpdate = true
      renderer.render(scene, camera)
      hasNotifiedFirstFrame = true

      const finishFirstFrame = () => {
        if (isDisposed) return
        onFirstFrame?.()
        startLoop()
      }

      if (document.hidden) {
        setTimeout(finishFirstFrame, 0)
      } else {
        requestAnimationFrame(finishFirstFrame)
      }
    })

    return () => {
      isDisposed = true
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      canvas.removeEventListener('webglcontextlost', onContextLost, false)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      motionQuery.removeEventListener?.('change', onMotionChange)

      instDoorMesh.dispose()
      instNumberMesh.dispose()
      instLedBezelMesh.dispose()
      instLedDotMesh.dispose()

      geometriesToDispose.forEach((g) => g.dispose())
      materialsToDispose.forEach((m) => m.dispose())
      texturesToDispose.forEach((t) => t.dispose())

      envTarget.dispose()
      pmremGenerator.dispose()
      renderer.dispose()
      if (canvas.parentNode === container) {
        container.removeChild(canvas)
      }
    }
  }, [panelRef, bgRef, onWebGLFail, onFirstFrame, webglFailed])

  if (webglFailed && posterUrl) {
    return null
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
})
