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

// --- Renderer ---
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.0
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)

// Add vignette overlay
const vignette = document.createElement('div')
vignette.id = 'vignette'
document.body.appendChild(vignette)

// --- Scene ---
const scene = new THREE.Scene()
scene.fog = new THREE.FogExp2(0x9EC8E0, 0.0015)

// --- Camera ---
const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.5,
  5000
)
// Classic Dali viewpoint: town behind, lake ahead
camera.position.set(-50, 25, 150)
camera.lookAt(0, 5, -100)

// --- Lighting ---
const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x3A5F0B, 0.9)
scene.add(hemisphereLight)

const directionalLight = new THREE.DirectionalLight(0xFFF3C4, 1.5)
directionalLight.castShadow = true
directionalLight.shadow.mapSize.set(2048, 2048)
directionalLight.shadow.camera.near = 1
directionalLight.shadow.camera.far = 500
directionalLight.shadow.camera.left = -200
directionalLight.shadow.camera.right = 200
directionalLight.shadow.camera.top = 200
directionalLight.shadow.camera.bottom = -200
scene.add(directionalLight)

// --- Orbit Controls (Phase 1, replaced by PointerLock later) ---
const orbitControls = new OrbitControls(camera, renderer.domElement)
orbitControls.enableDamping = true
orbitControls.dampingFactor = 0.05
orbitControls.maxPolarAngle = Math.PI / 2.1
orbitControls.minDistance = 10
orbitControls.maxDistance = 800
orbitControls.target.set(0, 5, -100)

// --- Build World ---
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

// --- Cangshan Mountain Clouds ---
function createMountainClouds(scene) {
  const cloudGroup = new THREE.Group()
  const cloudMat = new THREE.MeshBasicMaterial({
    color: 0xFFFFFF,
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

const mountainClouds = createMountainClouds(scene)

// --- Player Controls (first-person, activated on click) ---
const player = createPlayerControls(camera, getTerrainHeight, renderer.domElement)

// --- Audio ---
let ambientAudio = null
let spatialSounds = null

// --- Location Zones ---
const LOCATIONS = [
  { name: '洱海 Erhai Lake', x: 0, z: -200, radius: 350 },
  { name: '大理古城 Dali Old Town', x: -100, z: 100, radius: 120 },
  { name: '崇圣寺三塔 Three Pagodas', x: -180, z: 50, radius: 60 },
  { name: '苍山 Cangshan Mountain', x: 0, z: 500, radius: 400 },
]

function getCurrentLocation(x, z) {
  for (const loc of LOCATIONS) {
    const dist = Math.sqrt((x - loc.x) ** 2 + (z - loc.z) ** 2)
    if (dist < loc.radius) return loc.name
  }
  return '大理郊野 Dali Countryside'
}

// --- HUD ---
const locationEl = document.getElementById('location-name')
const clockEl = document.getElementById('game-clock')
const hudEl = document.getElementById('hud')
const minimapContainer = document.getElementById('minimap-container')
const minimapCanvas = document.getElementById('minimap')
const minimapCtx = minimapCanvas.getContext('2d')

function updateHUD(hour, dayFactor) {
  const h = Math.floor(hour)
  const m = Math.floor((hour % 1) * 60)
  const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  clockEl.textContent = timeStr

  const pos = camera.position
  locationEl.textContent = getCurrentLocation(pos.x, pos.z)
}

// --- Minimap ---
function drawMinimap() {
  const ctx = minimapCtx
  const w = 160, h = 160
  ctx.clearRect(0, 0, w, h)

  // Background
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
  ctx.fillRect(0, 0, w, h)

  // Scale: world 2000 -> canvas 160
  const scale = w / WORLD_SIZE
  const cx = w / 2
  const cy = h / 2

  // Lake
  ctx.fillStyle = 'rgba(30, 100, 180, 0.6)'
  ctx.beginPath()
  ctx.ellipse(
    cx + 0 * scale,
    cy + (-200) * scale,
    350 * scale,
    350 * 1.1 * scale,
    0, 0, Math.PI * 2
  )
  ctx.fill()

  // Old Town
  ctx.fillStyle = 'rgba(200, 190, 170, 0.5)'
  ctx.fillRect(
    cx + (-100 - 60) * scale,
    cy + (100 - 60) * scale,
    120 * scale,
    120 * scale
  )

  // Pagodas
  ctx.fillStyle = 'rgba(180, 160, 120, 0.7)'
  ctx.beginPath()
  ctx.arc(cx + (-180) * scale, cy + 50 * scale, 4, 0, Math.PI * 2)
  ctx.fill()

  // Mountains (rough line at top)
  ctx.strokeStyle = 'rgba(200, 200, 220, 0.5)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cx - 400 * scale, cy + 300 * scale)
  ctx.quadraticCurveTo(cx, cy + 200 * scale, cx + 400 * scale, cy + 300 * scale)
  ctx.stroke()

  // Player position
  const px = cx + camera.position.x * scale
  const pz = cy + camera.position.z * scale

  // Player direction
  const dir = new THREE.Vector3()
  camera.getWorldDirection(dir)
  const angle = Math.atan2(dir.x, dir.z)

  ctx.save()
  ctx.translate(px, pz)
  ctx.rotate(-angle)
  ctx.fillStyle = '#FF6B35'
  ctx.beginPath()
  ctx.moveTo(0, -5)
  ctx.lineTo(-3, 4)
  ctx.lineTo(3, 4)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

// --- Game Loop ---
const clock = new THREE.Clock()
let useOrbitControls = true

// Start at 10:00 AM (Dali morning) instead of midnight
const TIME_OFFSET = (10 / 24) * 600 // 600s = full day cycle

function tick() {
  requestAnimationFrame(tick)
  const delta = Math.min(clock.getDelta(), 0.1)
  const elapsed = clock.getElapsedTime()

  if (useOrbitControls) {
    orbitControls.update()
  } else {
    player.update(delta)
  }

  // Day/night cycle
  const timeState = updateDayNight(skyState, directionalLight, hemisphereLight, scene.fog, elapsed + TIME_OFFSET)

  // Update water
  updateWater(water, skyState.sun)

  // Update tone mapping exposure
  renderer.toneMappingExposure = 0.3 + timeState.dayFactor * 0.7

  // Animate mountain clouds
  if (mountainClouds) {
    mountainClouds.children.forEach((cloud, i) => {
      cloud.position.x += Math.sin(elapsed * 0.05 + i) * 0.02
      cloud.material.opacity = (0.12 + (i % 5) * 0.04) * (0.3 + timeState.dayFactor * 0.7)
    })
  }

  // HUD
  if (!useOrbitControls) {
    updateHUD(timeState.hour, timeState.dayFactor)
    drawMinimap()
  }

  // Audio
  if (ambientAudio) {
    ambientAudio.update(timeState.dayFactor)
  }

  renderer.render(scene, camera)
}

// --- Welcome Screen & Controls Switch ---
const welcomeEl = document.getElementById('welcome')
const enterBtn = document.getElementById('enter-btn')

enterBtn.addEventListener('click', () => {
  // Initialize audio on user gesture
  if (!ambientAudio) {
    try {
      ambientAudio = createAmbientAudio()
      spatialSounds = createSpatialSounds(camera, scene)
    } catch (e) {
      console.warn('Audio not available:', e)
    }
  }

  // Switch to first-person controls
  useOrbitControls = false
  orbitControls.enabled = false

  // Reset camera to spawn point
  const spawnX = -50
  const spawnZ = 150
  const spawnY = getTerrainHeight(spawnX, spawnZ) + 1.7
  camera.position.set(spawnX, Math.max(spawnY, LAKE_ELEVATION + 1.7), spawnZ)
  camera.lookAt(0, spawnY, -100)

  player.controls.lock()

  welcomeEl.style.display = 'none'
  hudEl.style.display = 'flex'
  minimapContainer.style.display = 'block'
})

player.controls.addEventListener('lock', () => {
  welcomeEl.style.display = 'none'
})

player.controls.addEventListener('unlock', () => {
  if (!useOrbitControls) {
    welcomeEl.style.display = 'flex'
  }
})

// --- Resize ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// --- Start ---
tick()
console.log('Dali 3D loaded. Click "进入大理" to start exploring!')

// Expose for screenshot scripting (harmless for production)
window.__camera = camera
window.__orbitControls = orbitControls
