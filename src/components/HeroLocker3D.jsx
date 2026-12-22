import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'

const FLOAT_PERIOD_SEC = 5
const FLOAT_AMPLITUDE = 0.032 // Small clean up-and-down float only (no sway, no tilt)
const DOOR_OPEN_RAD = -(110 * Math.PI) / 180 // Swing open 110° on left hinge

const LOCKED_LED_COLOR = new THREE.Color(0xef4444)
const UNLOCKED_LED_COLOR = new THREE.Color(0x22c55e)

function smooth01(min, max, value) {
  const t = THREE.MathUtils.clamp((value - min) / (max - min), 0, 1)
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

function createScreenTextures(onLogoLoaded) {
  const width = 1024
  const height = 1420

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
    ctx.font = '800 132px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ANUADI', width / 2, height * 0.62)

    ctx.fillStyle = isUnlocked ? '#86EFAC' : 'rgba(255, 255, 255, 0.92)'
    ctx.font = isUnlocked
      ? '700 66px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif'
      : '600 62px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif'
    ctx.fillText(statusText, width / 2, height * 0.77)
  }

  drawBase(locked.ctx, 'Tap your card', false)
  drawBase(unlocked.ctx, 'Unlocked', true)

  const lockedTex = new THREE.CanvasTexture(locked.canvas)
  lockedTex.colorSpace = THREE.SRGBColorSpace
  lockedTex.needsUpdate = true

  const unlockedTex = new THREE.CanvasTexture(unlocked.canvas)
  unlockedTex.colorSpace = THREE.SRGBColorSpace
  unlockedTex.needsUpdate = true

  // Load original logo file and composite the gold "A" mark onto both screen states
  const logoImg = new Image()
  logoImg.crossOrigin = 'anonymous'
  logoImg.onload = () => {
    const srcW = logoImg.naturalWidth
    const srcH = logoImg.naturalHeight
    const scanW = Math.floor(srcW * 0.34)

    const off = document.createElement('canvas')
    off.width = scanW
    off.height = srcH
    const offCtx = off.getContext('2d')
    offCtx.drawImage(logoImg, 0, 0, scanW, srcH, 0, 0, scanW, srcH)

    const imgData = offCtx.getImageData(0, 0, scanW, srcH)
    const data = imgData.data

    let minX = scanW
    let minY = srcH
    let maxX = 0
    let maxY = 0

    for (let y = 0; y < srcH; y++) {
      for (let x = 0; x < scanW; x++) {
        const i = (y * scanW + x) * 4
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]

        const whiteness = Math.min(r, g, b)
        const chroma = Math.max(r, g, b) - whiteness

        if (whiteness > 240 && chroma < 24) {
          data[i + 3] = 0
        } else {
          const distFromWhite = Math.sqrt(
            (255 - r) * (255 - r) + (255 - g) * (255 - g) + (255 - b) * (255 - b)
          )
          const alpha = Math.min(1, Math.max(0, (distFromWhite - 16) / 60))
          data[i + 3] = Math.round(alpha * 255)

          if (alpha > 0.15) {
            if (x < minX) minX = x
            if (y < minY) minY = y
            if (x > maxX) maxX = x
            if (y > maxY) maxY = y
          }
        }
      }
    }

    offCtx.putImageData(imgData, 0, 0)
    drawBase(locked.ctx, 'Tap your card', false)
    drawBase(unlocked.ctx, 'Unlocked', true)

    if (maxX > minX && maxY > minY) {
      const cropW = maxX - minX + 1
      const cropH = maxY - minY + 1
      const targetW = width * 0.42
      const targetH = (cropH / cropW) * targetW
      const destX = (width - targetW) / 2
      const destY = height * 0.36 - targetH / 2
      locked.ctx.drawImage(off, minX, minY, cropW, cropH, destX, destY, targetW, targetH)
      unlocked.ctx.drawImage(off, minX, minY, cropW, cropH, destX, destY, targetW, targetH)
    }

    lockedTex.needsUpdate = true
    unlockedTex.needsUpdate = true
    onLogoLoaded?.()
  }
  logoImg.src = '/images/anuadi-logo.jpg'

  return { lockedTex, unlockedTex }
}

function createContactlessSymbolTexture() {
  const width = 256
  const height = 384
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, width, height)

  // Small contactless NFC wave arcs centered on the black card reader
  const cx = width * 0.36
  const cy = height * 0.5
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)'
  ctx.lineCap = 'round'
  ctx.lineWidth = 11

  const radii = [24, 46, 68, 90]
  for (const r of radii) {
    ctx.beginPath()
    ctx.arc(cx, cy, r, -0.78, 0.78)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createGlassReflectionTexture() {
  const width = 512
  const height = 710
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

  return new THREE.CanvasTexture(canvas)
}

function createSubtleLaminateGrainTexture() {
  const size = 256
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

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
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

  return new THREE.CanvasTexture(canvas)
}

function createInteriorEdgeShadeTexture() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, size, size)

  // Very faint shading at the four interior edges only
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

  return new THREE.CanvasTexture(canvas)
}

function createContactShadowTexture() {
  const width = 512
  const height = 256
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, width, height)

  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.scale(1, 0.5)

  const grad = ctx.createRadialGradient(0, 0, 24, 0, 0, width * 0.46)
  grad.addColorStop(0, 'rgba(16, 42, 76, 0.34)')
  grad.addColorStop(0.35, 'rgba(16, 42, 76, 0.2)')
  grad.addColorStop(0.7, 'rgba(16, 42, 76, 0.06)')
  grad.addColorStop(1, 'rgba(16, 42, 76, 0)')
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, width * 0.48, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  return new THREE.CanvasTexture(canvas)
}

export const HeroLocker3D = forwardRef(function HeroLocker3D({ archRef, onWebGLFail }, ref) {
  const containerRef = useRef(null)
  const scrollProgressRef = useRef(0)
  const isMobileRef = useRef(typeof window !== 'undefined' ? window.innerWidth < 768 : false)
  const [webglFailed, setWebglFailed] = useState(false)

  useImperativeHandle(ref, () => ({
    setScrollProgress(p) {
      scrollProgressRef.current = THREE.MathUtils.clamp(p, 0, 1)
    },
    isWebGLReady() {
      return !webglFailed && hasWebGLSupport()
    },
  }))

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    if (!hasWebGLSupport()) {
      setWebglFailed(true)
      onWebGLFail?.()
      return
    }

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglFailed(true)
      onWebGLFail?.()
      return
    }

    const mobileAtInit = window.innerWidth < 768
    isMobileRef.current = mobileAtInit
    const dpr = Math.min(window.devicePixelRatio || 1, mobileAtInit ? 1.5 : 2)
    renderer.setPixelRatio(dpr)
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const canvas = renderer.domElement
    canvas.setAttribute('role', 'img')
    canvas.setAttribute('aria-label', 'Interactive 3D Anuadi digital locker')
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

    const scene = new THREE.Scene()
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()

    let isDisposed = false
    let renderIfStatic = () => {}

    // Fallback soft studio environment first, then upgrade to CC0 Poly Haven HDRI
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    pmremGenerator.compileEquirectangularShader()
    const roomEnv = new RoomEnvironment()
    let envTarget = pmremGenerator.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    if ('environmentIntensity' in scene) {
      scene.environmentIntensity = 0.52
    }
    roomEnv.dispose()

    const rgbeLoader = new RGBELoader()
    rgbeLoader.load(
      '/textures/studio_small_03_1k.hdr',
      (hdrTex) => {
        if (isDisposed) {
          hdrTex.dispose()
          return
        }
        const nextEnv = pmremGenerator.fromEquirectangular(hdrTex)
        hdrTex.dispose()
        if (envTarget) envTarget.dispose()
        envTarget = nextEnv
        scene.environment = envTarget.texture
        if ('environmentIntensity' in scene) {
          scene.environmentIntensity = 0.48
        }
        renderIfStatic()
      },
      undefined,
      () => {}
    )

    // Front-facing level camera (~22 FOV)
    const camera = new THREE.PerspectiveCamera(22, 1, 0.05, 45)

    // Lighting setup: strong key upper-left, weak fill right, thin rim behind
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35)
    keyLight.position.set(-4.2, 5.6, 5.8)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.width = 1024
    keyLight.shadow.mapSize.height = 1024
    keyLight.shadow.camera.near = 1
    keyLight.shadow.camera.far = 20
    keyLight.shadow.camera.left = -3.2
    keyLight.shadow.camera.right = 3.2
    keyLight.shadow.camera.top = 3.2
    keyLight.shadow.camera.bottom = -3.2
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.radius = 5
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xdceaff, 0.36)
    fillLight.position.set(5.5, 1.2, 1.8)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.15)
    rimLight.position.set(0.8, 5.2, -5.8)
    scene.add(rimLight)

    // Textures
    const textureLoader = new THREE.TextureLoader()
    const oakDiffTex = textureLoader.load('/textures/oak_diff.jpg', () => renderIfStatic())
    oakDiffTex.colorSpace = THREE.SRGBColorSpace
    oakDiffTex.wrapS = THREE.RepeatWrapping
    oakDiffTex.wrapT = THREE.RepeatWrapping
    oakDiffTex.repeat.set(1.2, 1.2)
    oakDiffTex.anisotropy = maxAnisotropy

    const oakRoughTex = textureLoader.load('/textures/oak_rough.jpg', () => renderIfStatic())
    oakRoughTex.wrapS = THREE.RepeatWrapping
    oakRoughTex.wrapT = THREE.RepeatWrapping
    oakRoughTex.repeat.set(1.2, 1.2)
    oakRoughTex.anisotropy = maxAnisotropy

    const grainTex = createSubtleLaminateGrainTexture()
    grainTex.anisotropy = maxAnisotropy

    const doorAOTex = createDoorAOTexture()

    const { lockedTex: screenLockedTex, unlockedTex: screenUnlockedTex } = createScreenTextures(
      () => renderIfStatic()
    )
    screenLockedTex.anisotropy = maxAnisotropy
    screenUnlockedTex.anisotropy = maxAnisotropy

    const contactlessTex = createContactlessSymbolTexture()
    contactlessTex.anisotropy = maxAnisotropy

    const glassReflectionTex = createGlassReflectionTexture()

    // Materials
    const oakMat = new THREE.MeshStandardMaterial({
      map: oakDiffTex,
      roughnessMap: oakRoughTex,
      color: 0xf6e7ce,
      roughness: 0.72,
      metalness: 0.02,
    })

    const doorMat = new THREE.MeshPhysicalMaterial({
      color: 0xf1e6d2,
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.18,
      clearcoatRoughness: 0.35,
      bumpMap: grainTex,
      bumpScale: 0.0022,
      roughnessMap: grainTex,
    })

    const interiorWallMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    })

    const backWallMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    })

    const interiorShadeTex = createInteriorEdgeShadeTexture()
    const interiorShadeMat = new THREE.MeshBasicMaterial({
      map: interiorShadeTex,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      toneMapped: false,
    })

    const doorAOMat = new THREE.MeshBasicMaterial({
      map: doorAOTex,
      transparent: true,
      premultipliedAlpha: true,
      opacity: 0.55,
      blending: THREE.MultiplyBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })

    const carcassMat = new THREE.MeshStandardMaterial({
      color: 0x181b20,
      roughness: 0.92,
      metalness: 0.05,
    })

    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x1c2026,
      roughness: 0.8,
      metalness: 0.1,
    })

    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x0b0d10,
      roughness: 0.22,
      metalness: 0.24,
    })

    const readerMat = new THREE.MeshStandardMaterial({
      color: 0x121418,
      roughness: 0.34,
      metalness: 0.18,
    })

    const contactlessMat = new THREE.MeshBasicMaterial({
      map: contactlessTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })

    const ledHousingMat = new THREE.MeshStandardMaterial({
      color: 0xc5ccd5,
      roughness: 0.24,
      metalness: 0.9,
    })

    const ledRingMat = new THREE.MeshStandardMaterial({
      color: LOCKED_LED_COLOR.clone(),
      emissive: LOCKED_LED_COLOR.clone(),
      emissiveIntensity: 1.0,
      roughness: 0.25,
      metalness: 0.1,
    })

    const cardMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.26,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
      transparent: true,
      opacity: 0,
    })

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenLockedTex,
      toneMapped: false,
    })

    const glassReflectionMat = new THREE.MeshBasicMaterial({
      map: glassReflectionTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      toneMapped: false,
    })

    // Build single locker body inside modelGroup so we can center via THREE.Box3
    const lockerGroup = new THREE.Group()
    scene.add(lockerGroup)

    const modelGroup = new THREE.Group()
    lockerGroup.add(modelGroup)

    const doorSize = 1.62
    const doorGap = 0.016
    const doorDepth = 0.044

    const innerW = doorSize + doorGap * 2
    const innerH = doorSize + doorGap * 2
    const cabinetDepth = 1.24
    const wallT = 0.06
    const frameThick = 0.125
    const frameOverhang = 0.024
    const oakDepth = cabinetDepth + frameOverhang
    const plinthH = 0.115
    const plinthRecess = 0.1

    const bankCenterY = plinthH / 2
    const cavityFrontZ = cabinetDepth / 2 - 0.035
    const cavityDepth = cabinetDepth - 0.09
    const cavityBackZ = cavityFrontZ - cavityDepth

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
      bezelMat,
      readerMat,
      contactlessMat,
      ledHousingMat,
      ledRingMat,
      cardMat,
      screenMat,
      glassReflectionMat,
    ]
    const texturesToDispose = [
      oakDiffTex,
      oakRoughTex,
      grainTex,
      doorAOTex,
      interiorShadeTex,
      screenLockedTex,
      screenUnlockedTex,
      contactlessTex,
      glassReflectionTex,
    ]

    // 1. Hollow dark outer seam rim strips (creates even dark gap behind closed door)
    const rimStripH = new THREE.BoxGeometry(innerW, wallT, 0.03)
    const rimStripV = new THREE.BoxGeometry(wallT, innerH, 0.03)
    geometriesToDispose.push(rimStripH, rimStripV)

    const topRim = new THREE.Mesh(rimStripH, carcassMat)
    topRim.position.set(0, bankCenterY + innerH / 2 - wallT / 2, cavityFrontZ)
    modelGroup.add(topRim)

    const botRim = new THREE.Mesh(rimStripH, carcassMat)
    botRim.position.set(0, bankCenterY - innerH / 2 + wallT / 2, cavityFrontZ)
    modelGroup.add(botRim)

    const leftRim = new THREE.Mesh(rimStripV, carcassMat)
    leftRim.position.set(-innerW / 2 + wallT / 2, bankCenterY, cavityFrontZ)
    modelGroup.add(leftRim)

    const rightRim = new THREE.Mesh(rimStripV, carcassMat)
    rightRim.position.set(innerW / 2 - wallT / 2, bankCenterY, cavityFrontZ)
    modelGroup.add(rightRim)

    // 2. Real hollow matte-ivory interior walls (left, right, top, bottom, back)
    const cavW = innerW - wallT * 2
    const cavH = innerH - wallT * 2
    const backWallGeo = new THREE.BoxGeometry(cavW + 0.04, cavH + 0.04, 0.04)
    const sideWallGeo = new THREE.BoxGeometry(wallT, cavH + wallT * 2, cavityDepth)
    const horizWallGeo = new THREE.BoxGeometry(innerW, wallT, cavityDepth)
    geometriesToDispose.push(backWallGeo, sideWallGeo, horizWallGeo)

    const backWall = new THREE.Mesh(backWallGeo, backWallMat)
    backWall.position.set(0, bankCenterY, cavityBackZ)
    modelGroup.add(backWall)

    // Faint edge shading over the flat white back wall (fades out as camera gets close)
    const backShadeGeo = new THREE.PlaneGeometry(cavW, cavH)
    geometriesToDispose.push(backShadeGeo)
    const backShadeMesh = new THREE.Mesh(backShadeGeo, interiorShadeMat)
    backShadeMesh.position.set(0, bankCenterY, cavityBackZ + 0.022)
    modelGroup.add(backShadeMesh)

    const leftWall = new THREE.Mesh(sideWallGeo, interiorWallMat)
    leftWall.position.set(-innerW / 2 + wallT / 2, bankCenterY, cavityFrontZ - cavityDepth / 2)
    modelGroup.add(leftWall)

    const rightWall = new THREE.Mesh(sideWallGeo, interiorWallMat)
    rightWall.position.set(innerW / 2 - wallT / 2, bankCenterY, cavityFrontZ - cavityDepth / 2)
    modelGroup.add(rightWall)

    const topWall = new THREE.Mesh(horizWallGeo, interiorWallMat)
    topWall.position.set(0, bankCenterY + innerH / 2 - wallT / 2, cavityFrontZ - cavityDepth / 2)
    modelGroup.add(topWall)

    const botWall = new THREE.Mesh(horizWallGeo, interiorWallMat)
    botWall.position.set(0, bankCenterY - innerH / 2 + wallT / 2, cavityFrontZ - cavityDepth / 2)
    modelGroup.add(botWall)

    // Subtle edge-shade strips on the interior side walls (desktop only for mobile perf)
    const sideShadeGeo = new THREE.PlaneGeometry(cavityDepth, cavH)
    geometriesToDispose.push(sideShadeGeo)

    if (!mobileAtInit) {
      const leftShade = new THREE.Mesh(sideShadeGeo, interiorShadeMat)
      leftShade.rotation.y = Math.PI / 2
      leftShade.position.set(-innerW / 2 + wallT + 0.002, bankCenterY, cavityFrontZ - cavityDepth / 2)
      modelGroup.add(leftShade)

      const rightShade = new THREE.Mesh(sideShadeGeo, interiorShadeMat)
      rightShade.rotation.y = -Math.PI / 2
      rightShade.position.set(innerW / 2 - wallT - 0.002, bankCenterY, cavityFrontZ - cavityDepth / 2)
      modelGroup.add(rightShade)
    } else {
      backShadeMesh.visible = false
    }

    // One flat white interior shelf (slight edge shadow line)
    const shelfDepth = cavityDepth - 0.14
    const shelfGeo = new THREE.BoxGeometry(cavW + 0.01, 0.036, shelfDepth)
    geometriesToDispose.push(shelfGeo)
    const shelfMesh = new THREE.Mesh(shelfGeo, interiorWallMat)
    shelfMesh.position.set(0, bankCenterY - 0.24, cavityBackZ + shelfDepth / 2 + 0.01)
    modelGroup.add(shelfMesh)

    const shelfEdgeGeo = new THREE.PlaneGeometry(cavW, 0.014)
    const shelfEdgeMat = new THREE.MeshBasicMaterial({
      color: 0x102a4c,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      toneMapped: false,
    })
    geometriesToDispose.push(shelfEdgeGeo)
    materialsToDispose.push(shelfEdgeMat)
    const shelfEdge = new THREE.Mesh(shelfEdgeGeo, shelfEdgeMat)
    shelfEdge.position.set(0, bankCenterY - 0.24 - 0.019, cavityBackZ + shelfDepth + 0.012)
    modelGroup.add(shelfEdge)

    // Soft warm interior light (fades up as door opens 25-60%)
    const interiorLight = new THREE.PointLight(0xffe6bf, 0, 3.6, 1.4)
    interiorLight.position.set(0, bankCenterY + cavH / 2 - 0.16, cavityFrontZ - 0.35)
    modelGroup.add(interiorLight)

    // 3. Light oak wood surround frame (top, bottom, left, right — fine sharp edges)
    const edgeRadius = 0.005
    const sideOakGeo = new RoundedBoxGeometry(
      frameThick,
      innerH + frameThick * 2,
      oakDepth,
      2,
      edgeRadius
    )
    const horizOakGeo = new RoundedBoxGeometry(innerW, frameThick, oakDepth, 2, edgeRadius)
    geometriesToDispose.push(sideOakGeo, horizOakGeo)

    const leftOak = new THREE.Mesh(sideOakGeo, oakMat)
    leftOak.position.set(-innerW / 2 - frameThick / 2, bankCenterY, frameOverhang / 2)
    leftOak.castShadow = true
    leftOak.receiveShadow = true
    modelGroup.add(leftOak)

    const rightOak = new THREE.Mesh(sideOakGeo, oakMat)
    rightOak.position.set(innerW / 2 + frameThick / 2, bankCenterY, frameOverhang / 2)
    rightOak.castShadow = true
    rightOak.receiveShadow = true
    modelGroup.add(rightOak)

    const topOak = new THREE.Mesh(horizOakGeo, oakMat)
    topOak.position.set(0, bankCenterY + innerH / 2 + frameThick / 2, frameOverhang / 2)
    topOak.castShadow = true
    topOak.receiveShadow = true
    modelGroup.add(topOak)

    const bottomOak = new THREE.Mesh(horizOakGeo, oakMat)
    bottomOak.position.set(0, bankCenterY - innerH / 2 - frameThick / 2, frameOverhang / 2)
    bottomOak.castShadow = true
    bottomOak.receiveShadow = true
    modelGroup.add(bottomOak)

    // 4. Slim recessed dark plinth + subtle under-frame AO band
    const outerW = innerW + frameThick * 2
    const outerH = innerH + frameThick * 2
    const plinthW = outerW - 0.14
    const plinthD = cabinetDepth - plinthRecess
    const plinthGeo = new THREE.BoxGeometry(plinthW, plinthH, plinthD)
    geometriesToDispose.push(plinthGeo)
    const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat)
    plinthMesh.position.set(0, bankCenterY - outerH / 2 - plinthH / 2, -plinthRecess / 2)
    plinthMesh.castShadow = true
    plinthMesh.receiveShadow = true
    modelGroup.add(plinthMesh)

    const underFrameAOGeo = new THREE.BoxGeometry(plinthW + 0.01, 0.028, plinthD + 0.01)
    const underFrameAOMat = new THREE.MeshBasicMaterial({
      color: 0x0c0e12,
      transparent: true,
      opacity: 0.48,
    })
    geometriesToDispose.push(underFrameAOGeo)
    materialsToDispose.push(underFrameAOMat)
    if (!mobileAtInit) {
      const underFrameAO = new THREE.Mesh(underFrameAOGeo, underFrameAOMat)
      underFrameAO.position.set(0, bankCenterY - outerH / 2 - 0.014, -plinthRecess / 2)
      modelGroup.add(underFrameAO)
    }

    // 5. HINGED DOOR GROUP (pivots cleanly on its left edge)
    const doorZ = cabinetDepth / 2 - 0.02
    const doorPivot = new THREE.Group()
    doorPivot.position.set(-doorSize / 2, bankCenterY, doorZ)
    modelGroup.add(doorPivot)

    const doorCenterX = doorSize / 2
    const localFrontZ = doorDepth / 2

    const doorGeo = new RoundedBoxGeometry(doorSize, doorSize, doorDepth, 2, 0.008)
    const doorAOPlaneGeo = new THREE.PlaneGeometry(doorSize - 0.01, doorSize - 0.01)
    geometriesToDispose.push(doorGeo, doorAOPlaneGeo)

    const doorMesh = new THREE.Mesh(doorGeo, doorMat)
    doorMesh.position.set(doorCenterX, 0, 0)
    doorMesh.castShadow = true
    doorMesh.receiveShadow = true
    doorPivot.add(doorMesh)

    // Soft ambient occlusion inside the door gap edges (desktop only for mobile perf)
    if (!mobileAtInit) {
      const aoPlane = new THREE.Mesh(doorAOPlaneGeo, doorAOMat)
      aoPlane.position.set(doorCenterX, 0, localFrontZ + 0.0005)
      doorPivot.add(aoPlane)
    }

    // Flush portrait touchscreen with thin black bezel, centred on the door
    const bezelW = 0.72
    const bezelH = 0.96
    const bezelD = 0.014
    const bezelGeo = new RoundedBoxGeometry(bezelW, bezelH, bezelD, 2, 0.012)
    geometriesToDispose.push(bezelGeo)
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat)
    bezelMesh.position.set(doorCenterX, 0, localFrontZ + 0.004)
    doorPivot.add(bezelMesh)

    const screenW = bezelW - 0.056
    const screenH = bezelH - 0.056
    const screenGeo = new THREE.PlaneGeometry(screenW, screenH)
    geometriesToDispose.push(screenGeo)
    const screenMesh = new THREE.Mesh(screenGeo, screenMat)
    screenMesh.position.set(doorCenterX, 0, localFrontZ + 0.0115)
    doorPivot.add(screenMesh)

    const glassGeo = new THREE.PlaneGeometry(screenW, screenH)
    geometriesToDispose.push(glassGeo)
    const glassMesh = new THREE.Mesh(glassGeo, glassReflectionMat)
    glassMesh.position.set(doorCenterX, 0, localFrontZ + 0.0126)
    doorPivot.add(glassMesh)

    // 6. Flush black card reader (vertical rounded rectangle) with contactless symbol left of screen
    const readerX = doorCenterX - 0.56
    const readerY = 0.04
    const readerW = 0.165
    const readerH = 0.245
    const readerD = 0.012
    const readerGeo = new RoundedBoxGeometry(readerW, readerH, readerD, 2, 0.018)
    const contactlessGeo = new THREE.PlaneGeometry(readerW * 0.85, readerH * 0.85)
    geometriesToDispose.push(readerGeo, contactlessGeo)

    const readerMesh = new THREE.Mesh(readerGeo, readerMat)
    readerMesh.position.set(readerX, readerY, localFrontZ + 0.002)
    doorPivot.add(readerMesh)

    const contactlessMesh = new THREE.Mesh(contactlessGeo, contactlessMat)
    contactlessMesh.position.set(readerX, readerY, localFrontZ + 0.0085)
    doorPivot.add(contactlessMesh)

    // 7. Small status LED below the card reader (red when locked, green when unlocked)
    const ledY = readerY - 0.185
    const ledHousingGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.01, 24)
    const ledRingGeo = new THREE.TorusGeometry(0.026, 0.0065, 12, 28)
    geometriesToDispose.push(ledHousingGeo, ledRingGeo)

    const ledHousing = new THREE.Mesh(ledHousingGeo, ledHousingMat)
    ledHousing.rotation.x = Math.PI / 2
    ledHousing.position.set(readerX, ledY, localFrontZ + 0.002)
    doorPivot.add(ledHousing)

    const ledRing = new THREE.Mesh(ledRingGeo, ledRingMat)
    ledRing.position.set(readerX, ledY, localFrontZ + 0.008)
    doorPivot.add(ledRing)

    // Center the entire locker via THREE.Box3 BEFORE adding the floating access card
    modelGroup.updateMatrixWorld(true)
    const lockerBox = new THREE.Box3().setFromObject(modelGroup)
    const boxCenter = new THREE.Vector3()
    const boxSize = new THREE.Vector3()
    lockerBox.getCenter(boxCenter)
    lockerBox.getSize(boxSize)
    modelGroup.position.sub(boxCenter)

    const cavityCenterY = bankCenterY - boxCenter.y
    const shiftedBackZ = cavityBackZ - boxCenter.z

    // Plain white access card (taps reader right before door opens)
    const tapTargetX = doorPivot.position.x + readerX - boxCenter.x
    const tapTargetY = doorPivot.position.y + readerY - boxCenter.y
    const tapTargetZ = doorPivot.position.z + localFrontZ + 0.026 - boxCenter.z

    const cardGeo = new RoundedBoxGeometry(0.18, 0.28, 0.008, 2, 0.014)
    geometriesToDispose.push(cardGeo)
    const accessCard = new THREE.Mesh(cardGeo, cardMat)
    accessCard.castShadow = true
    accessCard.visible = false
    lockerGroup.add(accessCard)

    // Soft contact shadow centred under the plinth on an invisible floor
    const floorY = -boxSize.y / 2 - 0.06
    const contactShadowTex = createContactShadowTexture()
    texturesToDispose.push(contactShadowTex)

    const contactShadowGeo = new THREE.PlaneGeometry(3.2, 2.2)
    geometriesToDispose.push(contactShadowGeo)
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
    materialsToDispose.push(contactShadowMat)

    const contactShadowMesh = new THREE.Mesh(contactShadowGeo, contactShadowMat)
    contactShadowMesh.rotation.x = -Math.PI / 2
    contactShadowMesh.position.set(0, floorY, 0)
    scene.add(contactShadowMesh)

    // Compute camera distance & exact centered vertical view offset from the arch bounding box
    const computeRestPose = () => {
      const heroRect = container.getBoundingClientRect()
      const w = Math.max(1, heroRect.width)
      const h = Math.max(1, heroRect.height)
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(22 / 2))

      const archEl = archRef?.current
      if (archEl) {
        const archRect = archEl.getBoundingClientRect()
        if (archRect.width > 0 && archRect.height > 0) {
          const aspectRatioModel = boxSize.y / boxSize.x
          // Equal arch margin on left and right, plus clearance above bottom scroll-down arrow
          const maxH = isMobileRef.current ? archRect.height * 0.68 : archRect.height * 0.6
          const targetWidthPx = Math.min(
            archRect.width * 0.66,
            maxH / aspectRatioModel
          )
          const visH = (boxSize.x * h) / Math.max(1, targetWidthPx)
          const camDist = visH / (2 * tanHalfFov)
          const heroCenterY = heroRect.top + h / 2
          const verticalFactor = isMobileRef.current ? 0.45 : 0.53
          const targetLockerCenterY = archRect.bottom - archRect.height * verticalFactor
          const viewOffsetY = targetLockerCenterY - heroCenterY
          return { camDist, viewOffsetY, w, h }
        }
      }

      const fallbackDist = isMobileRef.current ? 16 : 9.7
      return { camDist: fallbackDist, viewOffsetY: h * 0.14, w, h }
    }

    let restPose = computeRestPose()
    let lastResizeW = container.clientWidth || window.innerWidth

    // Resize handler — ignore mobile address-bar height-only changes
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nowMobile ? 1.5 : 2))
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
      restPose = computeRestPose()
      renderIfStatic()
    }

    updateSize(true)
    const resizeObserver = new ResizeObserver(() => updateSize(false))
    resizeObserver.observe(container)

    // Reduced motion support
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let prefersReduced = motionQuery.matches

    let isUnlockedState = false

    const applySceneState = (p, floatSin) => {
      const mobile = isMobileRef.current

      // Strictly front-facing at rest (rotX=0, rotY=0), centered, level camera, small float only
      lockerGroup.rotation.set(0, 0, 0)
      lockerGroup.scale.setScalar(1)

      const t1 = smooth01(0.0, 0.16, p)
      const cardIn = smooth01(0.08, 0.23, p)
      const cardOut = smooth01(0.28, 0.38, p)
      const t2 = smooth01(0.32, 0.65, p)
      const t3 = smooth01(0.62, mobile ? 0.92 : 0.96, p)
      const shadeFade = smooth01(0.65, 0.92, p)

      const floatWeight = 1 - t1
      const floatY = floatSin * FLOAT_AMPLITUDE * floatWeight
      lockerGroup.position.set(0, floatY, 0)

      // Smoothly center view offset back to 0 during 0-16% before card tap & zoom
      const currentOffsetY = restPose.viewOffsetY * (1 - t1)
      if (Math.abs(currentOffsetY) > 0.25) {
        camera.setViewOffset(
          restPose.w,
          restPose.h,
          0,
          -currentOffsetY,
          restPose.w,
          restPose.h
        )
      } else {
        camera.clearViewOffset()
      }

      // Access card slides in (0.08-0.23), taps reader (0.24), slides away (0.28-0.38)
      const cardAlpha = cardIn * (1 - cardOut)
      if (cardAlpha > 0.01 && p > 0.06 && p < 0.42) {
        accessCard.visible = true
        cardMat.opacity = Math.min(1, smooth01(0.08, 0.13, p) * (1 - smooth01(0.33, 0.38, p)))
        const slideOffset = 1 - cardIn + cardOut
        accessCard.position.set(
          tapTargetX - slideOffset * 0.65,
          tapTargetY - slideOffset * 0.18,
          tapTargetZ + slideOffset * 0.42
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

      // Toggle LED (red <-> green) and screen ("Tap your card" <-> "Unlocked") right at tap (p >= 0.23)
      const shouldBeUnlocked = p >= 0.23
      if (shouldBeUnlocked !== isUnlockedState) {
        isUnlockedState = shouldBeUnlocked
        const nextLedColor = isUnlockedState ? UNLOCKED_LED_COLOR : LOCKED_LED_COLOR
        ledRingMat.color.copy(nextLedColor)
        ledRingMat.emissive.copy(nextLedColor)
        screenMat.map = isUnlockedState ? screenUnlockedTex : screenLockedTex
        screenMat.needsUpdate = true
      }

      // Door swings open on left hinge to 110 degrees AFTER card tap unlock
      doorPivot.rotation.y = t2 * DOOR_OPEN_RAD
      interiorLight.intensity = THREE.MathUtils.lerp(0, 1.4, t2) * (1 - shadeFade)

      // Faint interior edge shading fades out as camera gets close
      interiorShadeMat.opacity = mobile ? 0 : 1 - shadeFade
      shelfEdgeMat.opacity = 0.1 * (1 - shadeFade)

      // Level centered camera zooming straight into the hollow opening
      const dist = THREE.MathUtils.lerp(restPose.camDist, mobile ? 0.65 : 0.55, t3)
      const camY = THREE.MathUtils.lerp(0, cavityCenterY, t3)
      const lookZ = THREE.MathUtils.lerp(0, shiftedBackZ, t3)

      camera.position.set(0, camY, dist)
      camera.lookAt(0, camY, lookZ)

      // Contact shadow directly centered below plinth, fading gently on rise & zoom
      const lift = (floatSin + 1) * 0.5
      const shadowScale = THREE.MathUtils.lerp(1.0, 0.9, lift * floatWeight)
      contactShadowMesh.position.set(0, floorY, 0)
      contactShadowMesh.scale.set(shadowScale, shadowScale, 1)
      contactShadowMat.opacity =
        THREE.MathUtils.lerp(0.92, 0.65, lift * floatWeight) * (1 - smooth01(0.5, 0.82, p))
    }

    const renderStaticFrame = () => {
      applySceneState(0, 0)
      renderer.render(scene, camera)
    }

    renderIfStatic = () => {
      if (prefersReduced && !isDisposed) renderStaticFrame()
    }

    // Visibility & off-screen pause
    let isVisible = true
    let isTabActive = !document.hidden
    let rafId = null
    let elapsed = 0
    let lastTime = performance.now()

    const animate = (now) => {
      if (prefersReduced || !isVisible || !isTabActive) {
        rafId = null
        return
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      elapsed += dt

      const phase = (elapsed / FLOAT_PERIOD_SEC) * Math.PI * 2
      const sinVal = Math.sin(phase)

      applySceneState(scrollProgressRef.current, sinVal)
      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    const startLoop = () => {
      if (prefersReduced) {
        renderStaticFrame()
        return
      }
      if (rafId === null && isVisible && isTabActive) {
        lastTime = performance.now()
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

    startLoop()

    return () => {
      isDisposed = true
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      canvas.removeEventListener('webglcontextlost', onContextLost, false)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      motionQuery.removeEventListener?.('change', onMotionChange)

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
  }, [archRef, onWebGLFail])

  if (webglFailed) {
    return (
      <div className="pointer-events-none absolute left-1/2 bottom-[92px] h-[62%] w-[min(84%,320px)] -translate-x-1/2 flex items-end justify-center pb-4 md:bottom-0 md:h-[67%] md:w-[clamp(440px,36vw,520px)] md:pb-6">
        <img
          src="/images/locker.png"
          alt="Anuadi digital locker"
          className="block h-auto w-[66%] select-none object-contain"
        />
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute left-1/2 top-0 h-full w-full -translate-x-1/2"
    />
  )
})
