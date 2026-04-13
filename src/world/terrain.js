import * as THREE from 'three'

// Dali world constants
export const WORLD_SIZE = 2000
export const LAKE_CENTER = { x: 0, z: -200 }
export const LAKE_RADIUS = 350
export const LAKE_ELEVATION = 2
export const TOWN_CENTER = { x: -100, z: 100 }
export const TOWN_RADIUS = 120
export const PAGODA_POS = { x: -180, z: 50 }

// Simplex noise implementation (compact)
class SimplexNoise {
  constructor(seed = 42) {
    this.p = new Uint8Array(512)
    const perm = new Uint8Array(256)
    for (let i = 0; i < 256; i++) perm[i] = i
    // Seeded shuffle
    let s = seed
    for (let i = 255; i > 0; i--) {
      s = (s * 16807 + 0) % 2147483647
      const j = s % (i + 1)
      ;[perm[i], perm[j]] = [perm[j], perm[i]]
    }
    for (let i = 0; i < 512; i++) this.p[i] = perm[i & 255]

    // 2D gradient vectors
    this.grad = [
      [1, 1], [-1, 1], [1, -1], [-1, -1],
      [1, 0], [-1, 0], [0, 1], [0, -1],
    ]
  }

  dot2(g, x, y) { return g[0] * x + g[1] * y }

  noise2D(xin, yin) {
    const F2 = 0.5 * (Math.sqrt(3) - 1)
    const G2 = (3 - Math.sqrt(3)) / 6
    const s = (xin + yin) * F2
    const i = Math.floor(xin + s)
    const j = Math.floor(yin + s)
    const t = (i + j) * G2
    const X0 = i - t
    const Y0 = j - t
    const x0 = xin - X0
    const y0 = yin - Y0
    let i1, j1
    if (x0 > y0) { i1 = 1; j1 = 0 }
    else { i1 = 0; j1 = 1 }
    const x1 = x0 - i1 + G2
    const y1 = y0 - j1 + G2
    const x2 = x0 - 1 + 2 * G2
    const y2 = y0 - 1 + 2 * G2
    const ii = i & 255
    const jj = j & 255
    let n0 = 0, n1 = 0, n2 = 0
    let t0 = 0.5 - x0 * x0 - y0 * y0
    if (t0 >= 0) {
      t0 *= t0
      n0 = t0 * t0 * this.dot2(this.grad[this.p[ii + this.p[jj]] & 7], x0, y0)
    }
    let t1 = 0.5 - x1 * x1 - y1 * y1
    if (t1 >= 0) {
      t1 *= t1
      n1 = t1 * t1 * this.dot2(this.grad[this.p[ii + i1 + this.p[jj + j1]] & 7], x1, y1)
    }
    let t2 = 0.5 - x2 * x2 - y2 * y2
    if (t2 >= 0) {
      t2 *= t2
      n2 = t2 * t2 * this.dot2(this.grad[this.p[ii + 1 + this.p[jj + 1]] & 7], x2, y2)
    }
    return 70 * (n0 + n1 + n2)
  }
}

export function createTerrain(scene) {
  const segments = 256
  const geometry = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, segments, segments)
  geometry.rotateX(-Math.PI / 2)

  const noise = new SimplexNoise(42)
  const noise2 = new SimplexNoise(137)
  const positions = geometry.attributes.position.array
  const colors = new Float32Array(positions.length)

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i]
    const z = positions[i + 2]

    // Distance from lake center (elliptical)
    const dx = (x - LAKE_CENTER.x) / LAKE_RADIUS
    const dz = (z - LAKE_CENTER.z) / (LAKE_RADIUS * 1.1)
    const distFromLake = Math.sqrt(dx * dx + dz * dz)

    let height = 0

    // Base rolling terrain
    height += noise.noise2D(x * 0.0015, z * 0.0015) * 35
    height += noise.noise2D(x * 0.006, z * 0.006) * 10
    height += noise.noise2D(x * 0.025, z * 0.025) * 3

    // Cangshan mountain range (north side, z > 200)
    const mountainZone = Math.max(0, (z - 200) / 600)
    const mountainRidge = Math.exp(-((x - 0) * (x - 0)) / (400 * 400))
    height += mountainZone * mountainRidge * 250
    height += mountainZone * noise.noise2D(x * 0.004, z * 0.003) * 80
    height += mountainZone * noise2.noise2D(x * 0.015, z * 0.01) * 30

    // 19 peaks of Cangshan - add ridge variation
    for (let p = 0; p < 8; p++) {
      const peakX = (p - 3.5) * 120
      const peakDist = Math.sqrt((x - peakX) * (x - peakX) + (z - 500) * (z - 500))
      const peakHeight = Math.exp(-(peakDist * peakDist) / (150 * 150)) * 60
      height += peakHeight * mountainZone
    }

    // Carve out lake basin
    if (distFromLake < 1.0) {
      const lakeFactor = Math.pow(1 - distFromLake, 1.5)
      height = height * (1 - lakeFactor) + (LAKE_ELEVATION - 3) * lakeFactor
    }

    // Lake shore gentle slope
    if (distFromLake >= 1.0 && distFromLake < 1.15) {
      const shoreFactor = (distFromLake - 1.0) / 0.15
      const shoreBlend = Math.pow(shoreFactor, 2)
      height = LAKE_ELEVATION + (height - LAKE_ELEVATION) * shoreBlend
    }

    // Flatten Old Town area
    const distFromTown = Math.sqrt(
      (x - TOWN_CENTER.x) ** 2 + (z - TOWN_CENTER.z) ** 2
    )
    if (distFromTown < TOWN_RADIUS) {
      const townFactor = 1 - (distFromTown / TOWN_RADIUS)
      const flatHeight = 5
      height = height * (1 - townFactor * 0.8) + flatHeight * townFactor * 0.8
    }

    // Flatten Pagoda area
    const distFromPagoda = Math.sqrt(
      (x - PAGODA_POS.x) ** 2 + (z - PAGODA_POS.z) ** 2
    )
    if (distFromPagoda < 50) {
      const pagodaFactor = 1 - (distFromPagoda / 50)
      height = height * (1 - pagodaFactor * 0.7) + 4 * pagodaFactor * 0.7
    }

    positions[i + 1] = height

    const cultivatedBand =
      distFromLake > 1.08 && distFromLake < 1.55 && z < 140 && z > -460 ? 1 : 0
    const fieldPattern = (Math.sin(x * 0.09 + z * 0.028) + Math.sin(z * 0.06)) * 0.5

    // Vertex coloring by elevation
    const h = height
    if (h < LAKE_ELEVATION + 0.5) {
      // Underwater / lake bed
      colors[i] = 0.28; colors[i + 1] = 0.38; colors[i + 2] = 0.34
    } else if (h < LAKE_ELEVATION + 3) {
      // Sandy shore
      colors[i] = 0.8; colors[i + 1] = 0.75; colors[i + 2] = 0.6
    } else if (h < 25) {
      // Lowland green (farmland / grass)
      if (cultivatedBand) {
        const stripe = 0.5 + fieldPattern * 0.18
        colors[i] = 0.34 + stripe * 0.14
        colors[i + 1] = 0.45 + stripe * 0.16
        colors[i + 2] = 0.19 + stripe * 0.08
      } else {
        const g = 0.47 + noise2.noise2D(x * 0.05, z * 0.05) * 0.09
        colors[i] = 0.24; colors[i + 1] = g; colors[i + 2] = 0.14
      }
    } else if (h < 55) {
      // Hillsides - transition green to brown
      const t = (h - 25) / 30
      colors[i] = 0.24 + t * 0.2; colors[i + 1] = 0.44 - t * 0.08; colors[i + 2] = 0.15 + t * 0.12
    } else if (h < 85) {
      // Alpine rock
      const t = (h - 55) / 30
      colors[i] = 0.44 + t * 0.08; colors[i + 1] = 0.4 + t * 0.07; colors[i + 2] = 0.34 + t * 0.12
    } else if (h < 110) {
      // Rock to snow transition (narrower band for dramatic snow line)
      const t = (h - 85) / 25
      colors[i] = 0.56 + t * 0.36; colors[i + 1] = 0.5 + t * 0.42; colors[i + 2] = 0.48 + t * 0.46
    } else {
      // Snow caps (brighter, more prominent)
      const snowNoise = noise2.noise2D(x * 0.02, z * 0.02) * 0.04
      colors[i] = 0.94 + snowNoise; colors[i + 1] = 0.97 + snowNoise; colors[i + 2] = 0.995 + snowNoise
    }
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.85,
    metalness: 0.02,
    flatShading: false,
  })

  const mesh = new THREE.Mesh(geometry, material)
  mesh.receiveShadow = true
  scene.add(mesh)

  return mesh
}

// Fast terrain height lookup using bilinear interpolation (no raycasting)
export function createTerrainHeightLookup(terrainMesh) {
  const geo = terrainMesh.geometry
  const positions = geo.attributes.position.array
  const index = geo.index ? geo.index.array : null
  const segments = Math.round(Math.sqrt(geo.attributes.position.count)) - 1
  const halfSize = WORLD_SIZE / 2

  return function getHeight(x, z) {
    // Convert world coords to grid coords
    const gx = ((x + halfSize) / WORLD_SIZE) * segments
    const gz = ((z + halfSize) / WORLD_SIZE) * segments

    const ix = Math.floor(gx)
    const iz = Math.floor(gz)
    const fx = gx - ix
    const fz = gz - iz

    if (ix < 0 || ix >= segments || iz < 0 || iz >= segments) return 0

    const stride = segments + 1
    const h00 = positions[(iz * stride + ix) * 3 + 1]
    const h10 = positions[(iz * stride + ix + 1) * 3 + 1]
    const h01 = positions[((iz + 1) * stride + ix) * 3 + 1]
    const h11 = positions[((iz + 1) * stride + ix + 1) * 3 + 1]

    // Bilinear interpolation
    return (h00 * (1 - fx) * (1 - fz)) +
           (h10 * fx * (1 - fz)) +
           (h01 * (1 - fx) * fz) +
           (h11 * fx * fz)
  }
}
