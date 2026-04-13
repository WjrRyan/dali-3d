import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

import { createTerrain, createTerrainHeightLookup, WORLD_SIZE, LAKE_ELEVATION } from './world/terrain.js'
import { createErhaiLake, updateWater } from './world/water.js'
import { createSky, updateDayNight } from './world/sky.js'
import { createPlayerControls } from './player/controls.js'
import { createThreePagodas } from './landmarks/three-pagodas.js'
import { createDaliOldTown } from './landmarks/old-town.js'
import { createVegetation } from './world/vegetation.js'
import { createAmbientAudio } from './audio/ambient.js'
import { createSpatialSounds } from './audio/spatial.js'

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.02
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)

const vignette = document.createElement('div')
vignette.id = 'vignette'
document.body.appendChild(vignette)

const scene = new THREE.Scene()
scene.fog = new THREE.FogExp2(0x9cbfd0, 0.00125)

const camera = new THREE.PerspectiveCamera(
  62,
  window.innerWidth / window.innerHeight,
  0.5,
  5000
)
camera.position.set(220, 62, -560)
camera.lookAt(-60, 26, 180)

const hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x3a5f0b, 0.9)
scene.add(hemisphereLight)

const directionalLight = new THREE.DirectionalLight(0xfff3c4, 1.5)
directionalLight.castShadow = true
directionalLight.shadow.mapSize.set(2048, 2048)
directionalLight.shadow.camera.near = 1
directionalLight.shadow.camera.far = 500
directionalLight.shadow.camera.left = -200
directionalLight.shadow.camera.right = 200
directionalLight.shadow.camera.top = 200
directionalLight.shadow.camera.bottom = -200
scene.add(directionalLight)

const orbitControls = new OrbitControls(camera, renderer.domElement)
orbitControls.enableDamping = true
orbitControls.dampingFactor = 0.05
orbitControls.maxPolarAngle = Math.PI / 2.08
orbitControls.minDistance = 24
orbitControls.maxDistance = 960
orbitControls.target.set(-60, 26, 180)

console.log('Building terrain...')
const terrain = createTerrain(scene)
const getTerrainHeight = createTerrainHeightLookup(terrain)

console.log('Creating Erhai Lake...')
const water = createErhaiLake(scene, renderer)

console.log('Setting up sky...')
const skyState = createSky(scene)

console.log('Building Three Pagodas...')
createThreePagodas(scene, getTerrainHeight)

console.log('Building Dali Old Town...')
createDaliOldTown(scene, getTerrainHeight)

console.log('Planting vegetation...')
createVegetation(scene, getTerrainHeight)

function createMountainClouds(scene) {
  const cloudGroup = new THREE.Group()
  const cloudMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
  })

  for (let i = 0; i < 40; i++) {
    const cx = (Math.random() - 0.5) * 800
    const cz = 350 + Math.random() * 400
    const cy = 120 + Math.random() * 100

    const cloudGeo = new THREE.PlaneGeometry(
      60 + Math.random() * 120,
      30 + Math.random() * 50
    )
    const cloud = new THREE.Mesh(cloudGeo, cloudMat.clone())
    cloud.material.opacity = 0.12 + Math.random() * 0.18
    cloud.position.set(cx, cy, cz)
    cloud.rotation.x = -Math.PI / 2
    cloud.rotation.z = Math.random() * Math.PI
    cloudGroup.add(cloud)
  }

  scene.add(cloudGroup)
  return cloudGroup
}

function createScenicLookout(scene, getTerrainHeight) {
  const group = new THREE.Group()
  const x = 205
  const z = -520
  const y = getTerrainHeight(x, z)
  const stone = new THREE.MeshStandardMaterial({
    color: 0x8a8379,
    roughness: 0.94,
  })
  const wood = new THREE.MeshStandardMaterial({
    color: 0x4f3424,
    roughness: 0.82,
  })
  const lacquer = new THREE.MeshStandardMaterial({
    color: 0x223a56,
    roughness: 0.58,
  })

  const base = new THREE.Mesh(new THREE.BoxGeometry(34, 1.2, 22), stone)
  base.position.set(0, 0.6, 0)
  base.receiveShadow = true
  group.add(base)

  const deck = new THREE.Mesh(new THREE.BoxGeometry(26, 0.42, 15), wood)
  deck.position.set(0, 1.2, -1.5)
  deck.castShadow = true
  deck.receiveShadow = true
  group.add(deck)

  const railConfig = [
    { w: 26, d: 0.35, x: 0, z: -8.7 },
    { w: 26, d: 0.35, x: 0, z: 5.7 },
    { w: 0.35, d: 14.1, x: -13, z: -1.5 },
    { w: 0.35, d: 14.1, x: 13, z: -1.5 },
  ]

  for (const rail of railConfig) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(rail.w, 0.25, rail.d), wood)
    mesh.position.set(rail.x, 2.55, rail.z)
    mesh.castShadow = true
    group.add(mesh)
  }

  for (let i = -11; i <= 11; i += 4.4) {
    for (const side of [-8.7, 5.7]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.7, 0.28), wood)
      post.position.set(i, 1.8, side)
      post.castShadow = true
      group.add(post)
    }
  }

  const signFrame = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.2, 0.25), wood)
  signFrame.position.set(0, 4.3, 5.3)
  signFrame.castShadow = true
  group.add(signFrame)

  const signPanel = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.6, 0.12), lacquer)
  signPanel.position.set(0, 4.3, 5.48)
  group.add(signPanel)

  group.position.set(x, y, z)
  scene.add(group)

  return {
    spawnX: x - 6,
    spawnZ: z + 18,
    lookAt: new THREE.Vector3(-40, getTerrainHeight(-40, 100) + 18, 160),
  }
}

const mountainClouds = createMountainClouds(scene)
const lookout = createScenicLookout(scene, getTerrainHeight)

const player = createPlayerControls(camera, getTerrainHeight, renderer.domElement)

let ambientAudio = null
let spatialSounds = null

const LOCATIONS = [
  {
    name: '洱海 Erhai Lake',
    kicker: 'ERHAI SHORE',
    copy: '湖岸芦苇与浅滩顺着风展开，最适合先停下来看苍山与水色的关系。',
    x: 0,
    z: -200,
    radius: 350,
  },
  {
    name: '大理古城 Dali Old Town',
    kicker: 'OLD TOWN',
    copy: '白墙灰瓦、牌坊照壁与街巷灯影，是这座城最有人气的肌理层。',
    x: -100,
    z: 100,
    radius: 130,
  },
  {
    name: '崇圣寺三塔 Three Pagodas',
    kicker: 'THREE PAGODAS',
    copy: '三塔的秩序感来自中轴、台地与远景轮廓，不只是三座塔本身。',
    x: -180,
    z: 50,
    radius: 90,
  },
  {
    name: '苍山 Cangshan Mountain',
    kicker: 'CANGSHAN RANGE',
    copy: '十九峰把北侧天际线抬高，雪线会在白天和暮色里有完全不同的表情。',
    x: 0,
    z: 500,
    radius: 420,
  },
]

function getCurrentLocationData(x, z) {
  for (const loc of LOCATIONS) {
    const dist = Math.sqrt((x - loc.x) ** 2 + (z - loc.z) ** 2)
    if (dist < loc.radius) return loc
  }

  return {
    name: '大理郊野 Dali Countryside',
    kicker: 'DALI LANDSCAPE',
    copy: '湖、城、塔与山之间的过渡地带，让整个大理不只是几个孤立地标。',
  }
}

const locationEl = document.getElementById('location-name')
const locationKickerEl = document.getElementById('location-kicker')
const locationCopyEl = document.getElementById('location-copy')
const clockEl = document.getElementById('game-clock')
const hudEl = document.getElementById('hud')
const minimapContainer = document.getElementById('minimap-container')
const minimapCanvas = document.getElementById('minimap')
const minimapCtx = minimapCanvas.getContext('2d')

function updateHUD(hour) {
  const h = Math.floor(hour)
  const m = Math.floor((hour % 1) * 60)
  const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  clockEl.textContent = timeStr

  const pos = camera.position
  const data = getCurrentLocationData(pos.x, pos.z)
  locationKickerEl.textContent = data.kicker
  locationEl.textContent = data.name
  locationCopyEl.textContent = data.copy
}

function drawMinimap() {
  const ctx = minimapCtx
  const w = 160
  const h = 160
  ctx.clearRect(0, 0, w, h)

  ctx.fillStyle = '#e5dcc8'
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#d1c5ac'
  ctx.fillRect(6, 6, w - 12, h - 12)

  const scale = w / WORLD_SIZE
  const cx = w / 2
  const cy = h / 2

  ctx.fillStyle = '#5b827f'
  ctx.beginPath()
  ctx.ellipse(
    cx,
    cy + (-200) * scale,
    350 * scale,
    350 * 1.1 * scale,
    0,
    0,
    Math.PI * 2
  )
  ctx.fill()

  ctx.fillStyle = '#b9b398'
  ctx.fillRect(
    cx + (-100 - 60) * scale,
    cy + (100 - 60) * scale,
    120 * scale,
    120 * scale
  )

  ctx.strokeStyle = '#51606b'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(cx - 400 * scale, cy + 300 * scale)
  ctx.quadraticCurveTo(cx, cy + 205 * scale, cx + 400 * scale, cy + 300 * scale)
  ctx.stroke()

  const label = (text, x, y) => {
    ctx.fillStyle = '#243342'
    ctx.font = '10px "Noto Serif SC", serif'
    ctx.fillText(text, x, y)
  }

  label('洱海', cx - 10, cy - 22)
  label('古城', cx - 45, cy + 14)
  label('三塔', cx - 30, cy + 4)
  label('苍山', cx - 2, cy + 54)

  ctx.fillStyle = '#81654a'
  ctx.beginPath()
  ctx.arc(cx + (-180) * scale, cy + 50 * scale, 4.2, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = 'rgba(36, 51, 66, 0.8)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(5, 5, w - 10, h - 10)

  const px = cx + camera.position.x * scale
  const pz = cy + camera.position.z * scale
  const dir = new THREE.Vector3()
  camera.getWorldDirection(dir)
  const angle = Math.atan2(dir.x, dir.z)

  ctx.save()
  ctx.translate(px, pz)
  ctx.rotate(-angle)
  ctx.fillStyle = '#c65d3d'
  ctx.beginPath()
  ctx.moveTo(0, -6)
  ctx.lineTo(-3.8, 4.8)
  ctx.lineTo(3.8, 4.8)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

const clock = new THREE.Clock()
let useOrbitControls = true
const TIME_OFFSET = (10 / 24) * 600

function tick() {
  requestAnimationFrame(tick)

  const delta = Math.min(clock.getDelta(), 0.1)
  const elapsed = clock.getElapsedTime()

  if (useOrbitControls) {
    orbitControls.update()
  } else {
    player.update(delta)
  }

  const timeState = updateDayNight(
    skyState,
    directionalLight,
    hemisphereLight,
    scene.fog,
    elapsed + TIME_OFFSET
  )

  updateWater(water, skyState.sun)
  renderer.toneMappingExposure = timeState.exposure

  if (mountainClouds) {
    mountainClouds.children.forEach((cloud, index) => {
      cloud.position.x += Math.sin(elapsed * 0.05 + index) * 0.02
      cloud.material.opacity = (0.12 + (index % 5) * 0.04) * (0.3 + timeState.dayFactor * 0.7)
    })
  }

  if (!useOrbitControls) {
    updateHUD(timeState.hour)
    drawMinimap()
  }

  if (ambientAudio) {
    ambientAudio.update(timeState.dayFactor)
  }

  renderer.render(scene, camera)
}

const welcomeEl = document.getElementById('welcome')
const enterBtn = document.getElementById('enter-btn')

enterBtn.addEventListener('click', () => {
  if (!ambientAudio) {
    try {
      ambientAudio = createAmbientAudio()
      spatialSounds = createSpatialSounds(camera, scene)
    } catch (error) {
      console.warn('Audio not available:', error)
    }
  }

  useOrbitControls = false
  orbitControls.enabled = false

  const spawnX = lookout.spawnX
  const spawnZ = lookout.spawnZ
  const spawnY = getTerrainHeight(spawnX, spawnZ) + 1.7
  camera.position.set(spawnX, Math.max(spawnY, LAKE_ELEVATION + 1.7), spawnZ)
  camera.lookAt(lookout.lookAt)

  player.controls.lock()

  welcomeEl.style.display = 'none'
  hudEl.style.display = 'flex'
  minimapContainer.style.display = 'block'
})

player.controls.addEventListener('lock', () => {
  welcomeEl.style.display = 'none'
  hudEl.style.display = 'flex'
  minimapContainer.style.display = 'block'
})

player.controls.addEventListener('unlock', () => {
  if (!useOrbitControls) {
    welcomeEl.style.display = 'flex'
    hudEl.style.display = 'none'
    minimapContainer.style.display = 'none'
  }
})

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

tick()
console.log('Dali 3D loaded. Click "进入大理" to start exploring!')

window.__camera = camera
window.__orbitControls = orbitControls
