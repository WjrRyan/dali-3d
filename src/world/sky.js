import * as THREE from 'three'
import { Sky } from 'three/addons/objects/Sky.js'

// Dali coordinates
const DALI_LATITUDE = 25.6 // degrees North
const CYCLE_DURATION = 600 // seconds for a full day (10 min)

export function createSky(scene) {
  const sky = new Sky()
  sky.scale.setScalar(10000)
  scene.add(sky)

  const uniforms = sky.material.uniforms
  uniforms['turbidity'].value = 8
  uniforms['rayleigh'].value = 2
  uniforms['mieCoefficient'].value = 0.005
  uniforms['mieDirectionalG'].value = 0.7

  // === Stars ===
  const starsCount = 3000
  const starsGeometry = new THREE.BufferGeometry()
  const starsPositions = new Float32Array(starsCount * 3)
  const starsSizes = new Float32Array(starsCount)
  for (let i = 0; i < starsCount; i++) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const r = 4500
    starsPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
    starsPositions[i * 3 + 1] = Math.abs(r * Math.cos(phi))
    starsPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    starsSizes[i] = 0.5 + Math.random() * 2.0
  }
  starsGeometry.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3))
  starsGeometry.setAttribute('size', new THREE.BufferAttribute(starsSizes, 1))
  const starsMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1.5,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
  })
  const stars = new THREE.Points(starsGeometry, starsMaterial)
  scene.add(stars)

  // === Moon ===
  const moonGroup = new THREE.Group()
  const moonGeo = new THREE.SphereGeometry(30, 32, 32)
  const moonMaterial = new THREE.MeshBasicMaterial({
    color: 0xF5F0D0,
  })
  const moonMesh = new THREE.Mesh(moonGeo, moonMaterial)
  moonGroup.add(moonMesh)

  // Moon glow (larger translucent sphere)
  const moonGlowGeo = new THREE.SphereGeometry(45, 32, 32)
  const moonGlowMat = new THREE.MeshBasicMaterial({
    color: 0xAABBCC,
    transparent: true,
    opacity: 0.15,
  })
  const moonGlow = new THREE.Mesh(moonGlowGeo, moonGlowMat)
  moonGroup.add(moonGlow)

  moonGroup.scale.setScalar(1)
  scene.add(moonGroup)

  const sun = new THREE.Vector3()

  return { sky, sun, uniforms, stars, starsMaterial, moonGroup }
}

export function updateDayNight(skyState, directionalLight, hemisphereLight, fog, elapsed) {
  const { sun, uniforms, starsMaterial, moonGroup } = skyState

  // Time of day (0-24 hours)
  const timeOfDay = ((elapsed % CYCLE_DURATION) / CYCLE_DURATION) * 24
  const hour = timeOfDay

  // Solar position calculation for Dali latitude
  const solarNoon = 13.0
  const dayLength = 13.0
  const sunriseHour = solarNoon - dayLength / 2 // 6:30
  const sunsetHour = solarNoon + dayLength / 2 // 19:30

  const solarProgress = (hour - sunriseHour) / (sunsetHour - sunriseHour)
  let sunElevation = 0
  let sunAzimuth = 0

  if (hour >= sunriseHour && hour <= sunsetHour) {
    sunElevation = Math.sin(solarProgress * Math.PI) * 75
    sunAzimuth = (solarProgress - 0.5) * 180
  } else {
    const nightProgress = hour > sunsetHour
      ? (hour - sunsetHour) / (24 - (sunsetHour - sunriseHour))
      : (hour + 24 - sunsetHour) / (24 - (sunsetHour - sunriseHour))
    sunElevation = -Math.sin(nightProgress * Math.PI) * 20
    sunAzimuth = (nightProgress - 0.5) * 180
  }

  const elevationRad = THREE.MathUtils.degToRad(sunElevation)
  const azimuthRad = THREE.MathUtils.degToRad(sunAzimuth)

  const sunDistance = 400
  sun.set(
    Math.cos(azimuthRad) * Math.cos(elevationRad) * sunDistance,
    Math.sin(elevationRad) * sunDistance,
    Math.sin(azimuthRad) * Math.cos(elevationRad) * sunDistance
  )
  uniforms['sunPosition'].value.copy(sun)

  // === Moon position (opposite side of sun, follows a similar arc) ===
  const moonElevation = Math.max(15, 45 - sunElevation * 0.3)
  const moonAzimuth = -sunAzimuth + 40 // Offset from sun
  const moonDist = 3800
  const moonX = Math.cos(THREE.MathUtils.degToRad(moonAzimuth)) * Math.cos(THREE.MathUtils.degToRad(moonElevation)) * moonDist
  const moonY = Math.sin(THREE.MathUtils.degToRad(moonElevation)) * moonDist
  const moonZ = Math.sin(THREE.MathUtils.degToRad(moonAzimuth)) * Math.cos(THREE.MathUtils.degToRad(moonElevation)) * moonDist
  moonGroup.position.set(moonX, moonY, moonZ)

  // Moon only visible when sun is low or below horizon
  const moonVisibility = Math.max(0, 1 - sunElevation / 20)
  moonGroup.visible = moonVisibility > 0.1
  if (moonGroup.children[0]) {
    moonGroup.children[0].material.opacity = moonVisibility
  }
  if (moonGroup.children[1]) {
    moonGroup.children[1].material.opacity = moonVisibility * 0.3
  }

  // Day factor (0 = night, 1 = full day)
  const dayFactor = Math.max(0, Math.min(1, (sunElevation + 5) / 15))

  // === Directional light ===
  directionalLight.position.copy(sun).normalize().multiplyScalar(200)

  if (dayFactor > 0.05) {
    const warmth = 1 - Math.min(1, sunElevation / 30)
    directionalLight.color.setRGB(1.0, 0.85 + (1 - warmth) * 0.15, 0.65 + (1 - warmth) * 0.35)
    directionalLight.intensity = 0.2 + dayFactor * 1.8
  } else {
    directionalLight.color.setRGB(0.2, 0.25, 0.45)
    directionalLight.intensity = 0.15
  }

  // === Hemisphere light ===
  if (dayFactor > 0.3) {
    hemisphereLight.color.setRGB(0.55, 0.65, 0.8)
    hemisphereLight.groundColor.setRGB(0.2, 0.25, 0.15)
    hemisphereLight.intensity = 0.4 + dayFactor * 0.3
  } else {
    hemisphereLight.color.setRGB(0.1, 0.12, 0.25)
    hemisphereLight.groundColor.setRGB(0.05, 0.05, 0.1)
    hemisphereLight.intensity = 0.2
  }

  // === Fog transitions ===
  const fogColor = new THREE.Color()
  if (dayFactor > 0.6) {
    fogColor.setHex(0x9EC8E0) // Clear day blue
  } else if (dayFactor > 0.2) {
    fogColor.lerpColors(new THREE.Color(0xE8956A), new THREE.Color(0x9EC8E0), (dayFactor - 0.2) / 0.4)
  } else if (dayFactor > 0.02) {
    fogColor.lerpColors(new THREE.Color(0x0A0A25), new THREE.Color(0xE8956A), dayFactor / 0.2)
  } else {
    fogColor.setHex(0x0A0A25) // Deep night
  }
  fog.color.copy(fogColor)

  // === Stars ===
  starsMaterial.opacity = Math.max(0, 1 - dayFactor * 2.5)

  // === Exposure ===
  const exposure = 0.3 + dayFactor * 0.7

  return { hour, dayFactor, sunElevation, exposure, moonVisibility }
}
