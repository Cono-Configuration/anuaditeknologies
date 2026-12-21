import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'

const MAX_SWAY_RAD = (3 * Math.PI) / 180 // Heavy feel: strictly <= 3 degrees
const BASE_SWAY_RAD = (1.6 * Math.PI) / 180
const MOUSE_TILT_Y = (1.4 * Math.PI) / 180
const MOUSE_TILT_X = (1.0 * Math.PI) / 180
const FLOAT_PERIOD_SEC = 5
const FLOAT_AMPLITUDE = 0.044 // ~8px visual float at FOV 22
const DOOR_OPEN_RAD = -(110 * Math.PI) / 180 // Swing open 110° on left hinge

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

function createScreenTexture(onLogoLoaded) {
  const width = 1024
  const height = 1420
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  const drawBase = () => {
    ctx.fillStyle = '#0A6CFF'
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = '800 132px "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ANUADI', width / 2, height * 0.68)
  }

  drawBase()

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true

  // Load original logo file and composite the gold "A" mark cleanly onto #0A6CFF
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
    drawBase()

    if (maxX > minX && maxY > minY) {
      const cropW = maxX - minX + 1
      const cropH = maxY - minY + 1
      const targetW = width * 0.44
      const targetH = (cropH / cropW) * targetW
      const destX = (width - targetW) / 2
      const destY = height * 0.41 - targetH / 2
      ctx.drawImage(off, minX, minY, cropW, cropH, destX, destY, targetW, targetH)
    }

    texture.needsUpdate = true
    onLogoLoaded?.()
  }
  logoImg.src = '/images/anuadi-logo.jpg'

  return texture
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

export const HeroLocker3D = forwardRef(function HeroLocker3D({ onWebGLFail }, ref) {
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

    // Long-lens camera (~22 FOV)
    const camera = new THREE.PerspectiveCamera(22, 1, 0.05, 45)
    const baseCamAngle = (20 * Math.PI) / 180
    const baseCamDist = 8.4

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

    const screenTexture = createScreenTexture(() => renderIfStatic())
    screenTexture.anisotropy = maxAnisotropy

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

    const metalKeyMat = new THREE.MeshStandardMaterial({
      color: 0xc5ccd5,
      roughness: 0.24,
      metalness: 0.9,
    })

    const keySlotMat = new THREE.MeshStandardMaterial({
      color: 0x14171c,
      roughness: 0.6,
      metalness: 0.2,
    })

    const ledRingMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.1,
    })

    const screenMat = new THREE.MeshBasicMaterial({
      map: screenTexture,
      toneMapped: false,
    })

    const glassReflectionMat = new THREE.MeshBasicMaterial({
      map: glassReflectionTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      toneMapped: false,
    })

    // Build single locker body with real HOLLOW interior
    const lockerGroup = new THREE.Group()
    scene.add(lockerGroup)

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
      metalKeyMat,
      keySlotMat,
      ledRingMat,
      screenMat,
      glassReflectionMat,
    ]
    const texturesToDispose = [
      oakDiffTex,
      oakRoughTex,
      grainTex,
      doorAOTex,
      interiorShadeTex,
      screenTexture,
      glassReflectionTex,
    ]

    // 1. Hollow dark outer seam rim strips (creates even dark gap behind closed door)
    const rimStripH = new THREE.BoxGeometry(innerW, wallT, 0.03)
    const rimStripV = new THREE.BoxGeometry(wallT, innerH, 0.03)
    geometriesToDispose.push(rimStripH, rimStripV)

    const topRim = new THREE.Mesh(rimStripH, carcassMat)
    topRim.position.set(0, bankCenterY + innerH / 2 - wallT / 2, cavityFrontZ)
    lockerGroup.add(topRim)

    const botRim = new THREE.Mesh(rimStripH, carcassMat)
    botRim.position.set(0, bankCenterY - innerH / 2 + wallT / 2, cavityFrontZ)
    lockerGroup.add(botRim)

    const leftRim = new THREE.Mesh(rimStripV, carcassMat)
    leftRim.position.set(-innerW / 2 + wallT / 2, bankCenterY, cavityFrontZ)
    lockerGroup.add(leftRim)

    const rightRim = new THREE.Mesh(rimStripV, carcassMat)
    rightRim.position.set(innerW / 2 - wallT / 2, bankCenterY, cavityFrontZ)
    lockerGroup.add(rightRim)

    // 2. Real hollow matte-ivory interior walls (left, right, top, bottom, back)
    const cavW = innerW - wallT * 2
    const cavH = innerH - wallT * 2
    const backWallGeo = new THREE.BoxGeometry(cavW + 0.04, cavH + 0.04, 0.04)
    const sideWallGeo = new THREE.BoxGeometry(wallT, cavH + wallT * 2, cavityDepth)
    const horizWallGeo = new THREE.BoxGeometry(innerW, wallT, cavityDepth)
    geometriesToDispose.push(backWallGeo, sideWallGeo, horizWallGeo)

    const backWall = new THREE.Mesh(backWallGeo, backWallMat)
    backWall.position.set(0, bankCenterY, cavityBackZ)
    lockerGroup.add(backWall)

    // Faint edge shading over the flat white back wall (fades out as camera gets close)
    const backShadeGeo = new THREE.PlaneGeometry(cavW, cavH)
    geometriesToDispose.push(backShadeGeo)
    const backShadeMesh = new THREE.Mesh(backShadeGeo, interiorShadeMat)
    backShadeMesh.position.set(0, bankCenterY, cavityBackZ + 0.022)
    lockerGroup.add(backShadeMesh)

    const leftWall = new THREE.Mesh(sideWallGeo, interiorWallMat)
    leftWall.position.set(-innerW / 2 + wallT / 2, bankCenterY, cavityFrontZ - cavityDepth / 2)
    lockerGroup.add(leftWall)

    const rightWall = new THREE.Mesh(sideWallGeo, interiorWallMat)
    rightWall.position.set(innerW / 2 - wallT / 2, bankCenterY, cavityFrontZ - cavityDepth / 2)
    lockerGroup.add(rightWall)

    const topWall = new THREE.Mesh(horizWallGeo, interiorWallMat)
    topWall.position.set(0, bankCenterY + innerH / 2 - wallT / 2, cavityFrontZ - cavityDepth / 2)
    lockerGroup.add(topWall)

    const botWall = new THREE.Mesh(horizWallGeo, interiorWallMat)
    botWall.position.set(0, bankCenterY - innerH / 2 + wallT / 2, cavityFrontZ - cavityDepth / 2)
    lockerGroup.add(botWall)

    // Subtle edge-shade strips on the interior side walls (desktop only for mobile perf)
    const sideShadeGeo = new THREE.PlaneGeometry(cavityDepth, cavH)
    geometriesToDispose.push(sideShadeGeo)

    if (!mobileAtInit) {
      const leftShade = new THREE.Mesh(sideShadeGeo, interiorShadeMat)
      leftShade.rotation.y = Math.PI / 2
      leftShade.position.set(-innerW / 2 + wallT + 0.002, bankCenterY, cavityFrontZ - cavityDepth / 2)
      lockerGroup.add(leftShade)

      const rightShade = new THREE.Mesh(sideShadeGeo, interiorShadeMat)
      rightShade.rotation.y = -Math.PI / 2
      rightShade.position.set(innerW / 2 - wallT - 0.002, bankCenterY, cavityFrontZ - cavityDepth / 2)
      lockerGroup.add(rightShade)
    } else {
      backShadeMesh.visible = false
    }

    // One flat white interior shelf (slight edge shadow line)
    const shelfDepth = cavityDepth - 0.14
    const shelfGeo = new THREE.BoxGeometry(cavW + 0.01, 0.036, shelfDepth)
    geometriesToDispose.push(shelfGeo)
    const shelfMesh = new THREE.Mesh(shelfGeo, interiorWallMat)
    shelfMesh.position.set(0, bankCenterY - 0.24, cavityBackZ + shelfDepth / 2 + 0.01)
    lockerGroup.add(shelfMesh)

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
    lockerGroup.add(shelfEdge)

    // Soft warm interior light (fades up as door opens 25-60%)
    const interiorLight = new THREE.PointLight(0xffe6bf, 0, 3.6, 1.4)
    interiorLight.position.set(0, bankCenterY + cavH / 2 - 0.16, cavityFrontZ - 0.35)
    lockerGroup.add(interiorLight)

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
    lockerGroup.add(leftOak)

    const rightOak = new THREE.Mesh(sideOakGeo, oakMat)
    rightOak.position.set(innerW / 2 + frameThick / 2, bankCenterY, frameOverhang / 2)
    rightOak.castShadow = true
    rightOak.receiveShadow = true
    lockerGroup.add(rightOak)

    const topOak = new THREE.Mesh(horizOakGeo, oakMat)
    topOak.position.set(0, bankCenterY + innerH / 2 + frameThick / 2, frameOverhang / 2)
    topOak.castShadow = true
    topOak.receiveShadow = true
    lockerGroup.add(topOak)

    const bottomOak = new THREE.Mesh(horizOakGeo, oakMat)
    bottomOak.position.set(0, bankCenterY - innerH / 2 - frameThick / 2, frameOverhang / 2)
    bottomOak.castShadow = true
    bottomOak.receiveShadow = true
    lockerGroup.add(bottomOak)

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
    lockerGroup.add(plinthMesh)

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
      lockerGroup.add(underFrameAO)
    }

    // 5. HINGED DOOR GROUP (pivots cleanly on its left edge)
    const doorZ = cabinetDepth / 2 - 0.02
    const doorPivot = new THREE.Group()
    doorPivot.position.set(-doorSize / 2, bankCenterY, doorZ)
    lockerGroup.add(doorPivot)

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

    // Small brushed-metal key lock to the left of the touchscreen
    const lockX = doorCenterX - 0.585
    const lockY = 0.04
    const lockRingGeo = new THREE.CylinderGeometry(0.054, 0.058, 0.018, 28)
    const lockCoreGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.022, 28)
    const keySlotGeo = new THREE.BoxGeometry(0.009, 0.036, 0.025)
    geometriesToDispose.push(lockRingGeo, lockCoreGeo, keySlotGeo)

    const lockRing = new THREE.Mesh(lockRingGeo, metalKeyMat)
    lockRing.rotation.x = Math.PI / 2
    lockRing.position.set(lockX, lockY, localFrontZ + 0.006)
    doorPivot.add(lockRing)

    const lockCore = new THREE.Mesh(lockCoreGeo, metalKeyMat)
    lockCore.rotation.x = Math.PI / 2
    lockCore.position.set(lockX, lockY, localFrontZ + 0.008)
    doorPivot.add(lockCore)

    const keySlot = new THREE.Mesh(keySlotGeo, keySlotMat)
    keySlot.position.set(lockX, lockY, localFrontZ + 0.01)
    doorPivot.add(keySlot)

    // Small green LED ring below the lock
    const ledY = -0.145
    const ledHousingGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.011, 24)
    const ledRingGeo = new THREE.TorusGeometry(0.031, 0.007, 12, 28)
    geometriesToDispose.push(ledHousingGeo, ledRingGeo)

    const ledHousing = new THREE.Mesh(ledHousingGeo, metalKeyMat)
    ledHousing.rotation.x = Math.PI / 2
    ledHousing.position.set(lockX, ledY, localFrontZ + 0.003)
    doorPivot.add(ledHousing)

    const ledRing = new THREE.Mesh(ledRingGeo, ledRingMat)
    ledRing.position.set(lockX, ledY, localFrontZ + 0.0095)
    doorPivot.add(ledRing)

    // Soft contact shadow centred under the plinth on an invisible floor
    const floorY = bankCenterY - outerH / 2 - plinthH - 0.085
    const contactShadowTex = createContactShadowTexture()
    texturesToDispose.push(contactShadowTex)

    const contactShadowGeo = new THREE.PlaneGeometry(3.4, 2.5)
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

    // Compute resting pose so desktop stays unchanged and mobile fits locker at ~70% screen width
    const computeRestPose = () => {
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      const mobile = isMobileRef.current
      if (mobile) {
        const aspect = Math.max(0.35, w / Math.max(1, h))
        const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(22 / 2))
        // Projected horizontal width of oak locker at ~20 deg angle is ~2.22 units
        const projectedLockerW = 2.22
        const distFor70PctWidth = projectedLockerW / (1.4 * aspect * tanHalfFov)
        const camDist = THREE.MathUtils.clamp(distFor70PctWidth, 9.2, 19.5)
        // Shift locker downward so heading + buttons sit cleanly above it inside 100svh
        const halfVisH = camDist * tanHalfFov
        return {
          lockerX: 0,
          lockerY: -halfVisH * 0.34,
          camDist,
          camY: 0.22,
          scale: 1,
        }
      }
      const aspect = Math.max(0.8, w / Math.max(1, h))
      const halfVisH = Math.tan(THREE.MathUtils.degToRad(22 / 2)) * baseCamDist
      const halfVisW = halfVisH * aspect
      return {
        lockerX: Math.min(1.55, halfVisW * 0.44),
        lockerY: 0,
        camDist: baseCamDist,
        camY: 0.16,
        scale: 1,
      }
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

    // Mouse tilt tracking (disabled on mobile for performance)
    const targetMouse = { x: 0, y: 0 }
    const currentMouse = { x: 0, y: 0 }

    const onPointerMove = (e) => {
      if (isMobileRef.current) return
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1
      targetMouse.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    if (!mobileAtInit) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
    }

    // Reduced motion support
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let prefersReduced = motionQuery.matches

    const applySceneState = (p, floatSin, idleSway, mouseX, mouseY) => {
      const mobile = isMobileRef.current

      if (mobile) {
        // Mobile (<768px): 150vh pin — turn to front, open door, and zoom into pure white opening
        const t1 = smooth01(0.0, 0.22, p)
        const t2 = smooth01(0.18, 0.58, p)
        const t3 = smooth01(0.54, 0.92, p)
        const activeWeight = 1 - t1
        const floatY = floatSin * FLOAT_AMPLITUDE * activeWeight

        lockerGroup.scale.setScalar(1)
        const currentY = THREE.MathUtils.lerp(restPose.lockerY + floatY, 0, t1)
        lockerGroup.position.set(0, currentY, 0)
        lockerGroup.rotation.set(0, idleSway * activeWeight, 0)

        doorPivot.rotation.y = t2 * DOOR_OPEN_RAD
        interiorLight.intensity = t2 * 1.3 * (1 - t3)

        const angle = THREE.MathUtils.lerp(baseCamAngle, 0, t1)
        const dist = THREE.MathUtils.lerp(restPose.camDist, 0.65, t3)
        const camY = THREE.MathUtils.lerp(
          THREE.MathUtils.lerp(restPose.camY, bankCenterY, t1),
          bankCenterY,
          t3
        )
        const lookY = THREE.MathUtils.lerp(0, bankCenterY, Math.max(t1, t3))
        const lookZ = THREE.MathUtils.lerp(0, cavityBackZ, t3)

        camera.position.set(Math.sin(angle) * dist, camY, Math.cos(angle) * dist)
        camera.lookAt(0, lookY, lookZ)

        contactShadowMesh.position.set(0, floorY + currentY, 0)
        contactShadowMesh.scale.setScalar(0.95)
        contactShadowMat.opacity = 0.78 * (1 - smooth01(0.45, 0.78, p))
        return
      }

      // Desktop scroll choreography (180vh pinned timeline):
      // 0-25%: locker glides to centre, turns to face front, stops floating
      // 25-60%: door swings open to 110 deg, faint interior shading ready
      // 60-95%: camera zooms smoothly into opening until white fills ~85%+ of viewport
      // As camera gets close, faint edge shading fades smoothly out to pure #FFFFFF
      const t1 = smooth01(0.0, 0.25, p)
      const t2 = smooth01(0.25, 0.6, p)
      const t3 = smooth01(0.6, 0.96, p)
      const shadeFade = smooth01(0.65, 0.92, p)

      const idleWeight = 1 - t1
      const floatY = floatSin * FLOAT_AMPLITUDE * idleWeight
      const lockerX = THREE.MathUtils.lerp(restPose.lockerX, 0, t1)

      lockerGroup.scale.setScalar(1)
      lockerGroup.position.set(lockerX, floatY, 0)

      const rotY = THREE.MathUtils.clamp(
        (idleSway + mouseX * MOUSE_TILT_Y) * idleWeight,
        -MAX_SWAY_RAD,
        MAX_SWAY_RAD
      )
      const rotX = THREE.MathUtils.clamp(
        mouseY * MOUSE_TILT_X * idleWeight,
        -MAX_SWAY_RAD,
        MAX_SWAY_RAD
      )
      lockerGroup.rotation.set(rotX, rotY, 0)

      // Door swings open on left hinge to 110 degrees
      doorPivot.rotation.y = t2 * DOOR_OPEN_RAD
      interiorLight.intensity = THREE.MathUtils.lerp(0, 1.4, t2) * (1 - shadeFade)

      // Faint edge shading fades out completely as camera zooms close into the opening
      interiorShadeMat.opacity = 1 - shadeFade
      shelfEdgeMat.opacity = 0.1 * (1 - shadeFade)

      // Camera orbit to front (0-25%), then zoom inside opening (60-96%)
      const angle = THREE.MathUtils.lerp(baseCamAngle, 0, t1)
      const dist = THREE.MathUtils.lerp(baseCamDist, 0.55, t3)
      const camY = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(restPose.camY, bankCenterY, t1),
        bankCenterY,
        t3
      )
      const lookX = 0
      const lookY = THREE.MathUtils.lerp(-0.02, bankCenterY, Math.max(t1, t3))
      const lookZ = THREE.MathUtils.lerp(0, cavityBackZ, t3)

      camera.position.set(Math.sin(angle) * dist, camY, Math.cos(angle) * dist)
      camera.lookAt(lookX, lookY, lookZ)

      // Contact shadow tracks locker horizontally, softens as locker rises & fades during zoom
      const lift = (floatSin + 1) * 0.5
      const shadowScale = THREE.MathUtils.lerp(1.0, 0.9, lift * idleWeight)
      contactShadowMesh.position.set(lockerX, floorY, 0)
      contactShadowMesh.scale.set(shadowScale, shadowScale, 1)
      contactShadowMat.opacity =
        THREE.MathUtils.lerp(0.92, 0.62, lift * idleWeight) * (1 - smooth01(0.55, 0.85, p))
    }

    const renderStaticFrame = () => {
      applySceneState(0, 0, 0, 0, 0)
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
      const idleSway = Math.sin(phase * 0.5) * BASE_SWAY_RAD

      currentMouse.x += (targetMouse.x - currentMouse.x) * Math.min(1, dt * 3.8)
      currentMouse.y += (targetMouse.y - currentMouse.y) * Math.min(1, dt * 3.8)

      applySceneState(scrollProgressRef.current, sinVal, idleSway, currentMouse.x, currentMouse.y)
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
      window.removeEventListener('pointermove', onPointerMove)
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
  }, [onWebGLFail])

  if (webglFailed) {
    return (
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-8 md:items-center md:justify-end md:pb-0 md:pr-[10%]">
        <img
          src="/images/locker.png"
          alt="Anuadi digital locker"
          className="block h-auto w-[70vw] max-w-[300px] select-none object-contain md:w-full md:max-w-[460px]"
        />
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
})
