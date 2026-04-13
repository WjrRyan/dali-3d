import * as THREE from 'three'

export function createDaliOldTown(scene, getTerrainHeight) {
  const townGroup = new THREE.Group()
  const TOWN_X = -100
  const TOWN_Z = 100

  // === Bai-minority style materials ===
  // 白墙: warm white with slight texture feel
  const whiteWall = new THREE.MeshStandardMaterial({
    color: 0xFAF5EC,
    roughness: 0.92,
    metalness: 0.0,
  })

  // Gray tile roof with slight blue-gray tint
  const grayRoof = new THREE.MeshStandardMaterial({
    color: 0x5A5854,
    roughness: 0.7,
    metalness: 0.08,
  })

  // Stone wall (for town wall)
  const stoneWall = new THREE.MeshStandardMaterial({
    color: 0x8A8478,
    roughness: 0.92,
    metalness: 0.03,
  })

  // Dark wood
  const darkWood = new THREE.MeshStandardMaterial({
    color: 0x4A2A1A,
    roughness: 0.75,
    metalness: 0.02,
  })

  // Red wood door (Bai style)
  const redDoor = new THREE.MeshStandardMaterial({
    color: 0x8B2500,
    roughness: 0.7,
    metalness: 0.02,
  })

  // Window frame
  const windowFrame = new THREE.MeshStandardMaterial({
    color: 0x3D2517,
    roughness: 0.8,
  })

  // Stone path material
  const stonePath = new THREE.MeshStandardMaterial({
    color: 0x9E978E,
    roughness: 0.95,
  })

  // Red lantern
  const redLantern = new THREE.MeshStandardMaterial({
    color: 0xCC2222,
    roughness: 0.5,
    emissive: 0x661111,
    emissiveIntensity: 0.5,
  })

  // Flower wall decoration color (pink/blue Bai patterns)
  const decorPink = new THREE.MeshStandardMaterial({
    color: 0xE8B0C8,
    roughness: 0.8,
  })
  const decorBlue = new THREE.MeshStandardMaterial({
    color: 0x88AACC,
    roughness: 0.8,
  })

  const indigoPaint = new THREE.MeshStandardMaterial({
    color: 0x35506a,
    roughness: 0.72,
  })

  const flowerBloom = new THREE.MeshStandardMaterial({
    color: 0xD5A8BC,
    roughness: 0.78,
  })

  // Seeded random for consistent layout
  let seed = 42
  function rand() {
    seed = (seed * 16807 + 0) % 2147483647
    return (seed - 1) / 2147483646
  }

  const BLOCK_SIZE = 20
  const STREET_WIDTH = 9
  const GRID = 5 // Reduced from 7

  function createBaiHouse(blockX, blockZ, baseY) {
    const house = new THREE.Group()

    const width = 10 + rand() * 6
    const depth = 10 + rand() * 5
    const height = 3.8 + rand() * 1.8

    // Main wall body
    const wallGeo = new THREE.BoxGeometry(width, height, depth)
    const walls = new THREE.Mesh(wallGeo, whiteWall)
    walls.position.set(blockX, baseY + height / 2, blockZ)
    walls.castShadow = true
    walls.receiveShadow = true
    house.add(walls)

    // === Hip roof (more authentic than V-shape) ===
    const roofOverhang = 1.5
    const roofHeight = 2.8
    const roofShape = new THREE.Shape()
    roofShape.moveTo(-width / 2 - roofOverhang, 0)
    roofShape.lineTo(-width * 0.15, roofHeight)
    roofShape.lineTo(width * 0.15, roofHeight)
    roofShape.lineTo(width / 2 + roofOverhang, 0)
    roofShape.closePath()

    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: depth + roofOverhang * 2 + 1.5,
      bevelEnabled: false,
    })
    const roof = new THREE.Mesh(roofGeo, grayRoof)
    roof.position.set(blockX, baseY + height, blockZ - depth / 2 - roofOverhang - 0.75)
    roof.castShadow = true
    house.add(roof)

    // === Bai-style front decoration: painted band ===
    // Gray painted band below the roof (common in Bai architecture)
    const bandHeight = 0.6
    const bandGeo = new THREE.BoxGeometry(width + 0.1, bandHeight, depth + 0.1)
    const band = new THREE.Mesh(bandGeo, new THREE.MeshStandardMaterial({
      color: 0x808078,
      roughness: 0.9,
    }))
    band.position.set(blockX, baseY + height - bandHeight / 2, blockZ)
    house.add(band)

    // === Main entrance door (Bai style: double doors) ===
    const doorWidth = 1.6
    const doorHeight = 2.5
    // Door frame
    const doorFrameGeo = new THREE.BoxGeometry(doorWidth + 0.3, doorHeight + 0.3, 0.2)
    const doorFrameMesh = new THREE.Mesh(doorFrameGeo, darkWood)
    doorFrameMesh.position.set(blockX, baseY + doorHeight / 2 + 0.15, blockZ + depth / 2 + 0.1)
    house.add(doorFrameMesh)

    // Left door panel
    const panelGeo = new THREE.BoxGeometry(doorWidth / 2 - 0.05, doorHeight - 0.2, 0.12)
    const leftPanel = new THREE.Mesh(panelGeo, redDoor)
    leftPanel.position.set(blockX - doorWidth / 4 - 0.025, baseY + doorHeight / 2, blockZ + depth / 2 + 0.12)
    house.add(leftPanel)
    const rightPanel = new THREE.Mesh(panelGeo, redDoor)
    rightPanel.position.set(blockX + doorWidth / 4 + 0.025, baseY + doorHeight / 2, blockZ + depth / 2 + 0.12)
    house.add(rightPanel)

    // === Windows (Bai style: latticed windows) ===
    if (rand() > 0.3) {
      const winW = 1.0
      const winH = 1.2
      // Window frame
      const wfGeo = new THREE.BoxGeometry(winW + 0.2, winH + 0.2, 0.15)
      const wf = new THREE.Mesh(wfGeo, windowFrame)
      wf.position.set(blockX + (rand() > 0.5 ? 1 : -1) * width * 0.3, baseY + height * 0.65, blockZ + depth / 2 + 0.08)
      house.add(wf)

      // Window pane (dark)
      const wpGeo = new THREE.BoxGeometry(winW - 0.1, winH - 0.1, 0.12)
      const wp = new THREE.Mesh(wpGeo, new THREE.MeshStandardMaterial({
        color: 0x1a2030,
        roughness: 0.3,
        metalness: 0.1,
      }))
      wp.position.copy(wf.position)
      wp.position.z += 0.02
      house.add(wp)

      // Cross lattice bars
      const barH = new THREE.Mesh(
        new THREE.BoxGeometry(winW - 0.1, 0.06, 0.14),
        darkWood
      )
      barH.position.set(wf.position.x, wf.position.y, wf.position.z + 0.04)
      house.add(barH)
      const barV = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, winH - 0.1, 0.14),
        darkWood
      )
      barV.position.set(wf.position.x, wf.position.y, wf.position.z + 0.04)
      house.add(barV)
    }

    // === Flower wall decoration (彩绘壁画) ===
    if (rand() > 0.5) {
      const decW = 2 + rand() * 2
      const decH = 1.5 + rand() * 1
      const decGeo = new THREE.PlaneGeometry(decW, decH)
      const decMat = rand() > 0.5 ? decorPink : decorBlue
      const decor = new THREE.Mesh(decGeo, decMat)
      // Place on front wall above door
      decor.position.set(
        blockX + (rand() - 0.5) * width * 0.5,
        baseY + height + 0.01 + decH / 2,
        blockZ + depth / 2 + 0.2
      )
      house.add(decor)
    }

    // === Stone threshold at door ===
    const threshGeo = new THREE.BoxGeometry(doorWidth + 1, 0.15, 0.8)
    const thresh = new THREE.Mesh(threshGeo, stonePath)
    thresh.position.set(blockX, baseY + 0.075, blockZ + depth / 2 + 0.6)
    house.add(thresh)

    return house
  }

  function createPaifang(x, z, baseY, rotation) {
    const gate = new THREE.Group()

    const columnGeo = new THREE.BoxGeometry(1.1, 6.5, 1.1)
    const beamGeo = new THREE.BoxGeometry(16, 1, 1.1)
    const midBeamGeo = new THREE.BoxGeometry(10.5, 0.8, 1)

    for (const offset of [-6.2, 0, 6.2]) {
      const column = new THREE.Mesh(columnGeo, whiteWall)
      column.position.set(offset, 3.25, 0)
      column.castShadow = true
      gate.add(column)
    }

    const topBeam = new THREE.Mesh(beamGeo, darkWood)
    topBeam.position.set(0, 5.9, 0)
    topBeam.castShadow = true
    gate.add(topBeam)

    const midBeam = new THREE.Mesh(midBeamGeo, darkWood)
    midBeam.position.set(0, 4.6, 0)
    midBeam.castShadow = true
    gate.add(midBeam)

    const signboard = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.4, 0.18), indigoPaint)
    signboard.position.set(0, 5.1, 0.62)
    gate.add(signboard)

    const roofShape = new THREE.Shape()
    roofShape.moveTo(-8.8, 0)
    roofShape.lineTo(-2.2, 2.8)
    roofShape.lineTo(2.2, 2.8)
    roofShape.lineTo(8.8, 0)
    roofShape.closePath()
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: 3.2,
      bevelEnabled: false,
    })
    const roof = new THREE.Mesh(roofGeo, grayRoof)
    roof.position.set(0, 6.2, -1.6)
    roof.castShadow = true
    gate.add(roof)

    gate.position.set(x, baseY, z)
    gate.rotation.y = rotation
    return gate
  }

  function createScreenWall(x, z, baseY) {
    const wallGroup = new THREE.Group()

    const wall = new THREE.Mesh(new THREE.BoxGeometry(9, 4.8, 1.2), whiteWall)
    wall.position.set(0, 2.4, 0)
    wall.castShadow = true
    wall.receiveShadow = true
    wallGroup.add(wall)

    const topCap = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.45, 1.5), grayRoof)
    topCap.position.set(0, 5, 0)
    topCap.castShadow = true
    wallGroup.add(topCap)

    const emblem = new THREE.Mesh(
      new THREE.TorusGeometry(1.2, 0.14, 10, 32),
      indigoPaint
    )
    emblem.position.set(0, 2.8, 0.65)
    wallGroup.add(emblem)

    wallGroup.position.set(x, baseY, z)
    return wallGroup
  }

  function createBannerLine(startX, endX, z, baseY) {
    const bannerGroup = new THREE.Group()
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0x524239,
      roughness: 0.85,
    })
    const bannerMat = new THREE.MeshStandardMaterial({
      color: 0x3B5872,
      roughness: 0.72,
      side: THREE.DoubleSide,
    })

    for (const x of [startX, endX]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 5.8, 6), poleMat)
      pole.position.set(x, baseY + 2.9, z)
      pole.castShadow = true
      bannerGroup.add(pole)
    }

    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, Math.abs(endX - startX), 4), poleMat)
    rope.position.set((startX + endX) / 2, baseY + 5.1, z)
    rope.rotation.z = Math.PI / 2
    bannerGroup.add(rope)

    for (let i = 0; i < 5; i++) {
      const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2), bannerMat)
      banner.position.set(startX + 2 + i * 3, baseY + 4.1, z + 0.05)
      banner.rotation.y = Math.PI
      bannerGroup.add(banner)
    }

    return bannerGroup
  }

  function addFlowerBed(x, z, baseY) {
    const bedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.25, 0.38, 10),
      stonePath
    )
    bedBase.position.set(x, baseY + 0.19, z)
    townGroup.add(bedBase)

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), flowerBloom)
      bloom.position.set(
        x + Math.cos(angle) * 0.56,
        baseY + 0.5 + Math.random() * 0.25,
        z + Math.sin(angle) * 0.56
      )
      townGroup.add(bloom)
    }
  }

  // === Generate town layout ===
  for (let gx = 0; gx < GRID; gx++) {
    for (let gz = 0; gz < GRID; gz++) {
      // Skip center for main plaza
      if (gx === 2 && gz === 2) continue
      // Extra skip for variety
      if (gx === 0 && gz === 4) continue
      if (gx === 4 && gz === 0) continue

      const blockX = TOWN_X + (gx - GRID / 2) * (BLOCK_SIZE + STREET_WIDTH)
      const blockZ = TOWN_Z + (gz - GRID / 2) * (BLOCK_SIZE + STREET_WIDTH)
      const baseY = getTerrainHeight(blockX, blockZ)

      const house = createBaiHouse(blockX, blockZ, baseY)
      townGroup.add(house)
    }
  }

  // === Stone paved main streets ===
  const pathGeo = new THREE.PlaneGeometry(STREET_WIDTH - 1, GRID * (BLOCK_SIZE + STREET_WIDTH) + 20)
  // North-south main street
  const nsPath = new THREE.Mesh(pathGeo, stonePath)
  nsPath.rotation.x = -Math.PI / 2
  nsPath.position.set(TOWN_X, TOWN_Z, TOWN_Z)
  nsPath.receiveShadow = true
  townGroup.add(nsPath)
  // East-west main street
  const ewPath = new THREE.Mesh(pathGeo.clone(), stonePath)
  ewPath.rotation.x = -Math.PI / 2
  ewPath.rotation.z = Math.PI / 2
  ewPath.position.set(TOWN_X, TOWN_Z, TOWN_Z)
  ewPath.receiveShadow = true
  townGroup.add(ewPath)

  // === Town wall (smaller, more authentic) ===
  const wallThickness = 2.5
  const wallHeight = 5
  const halfGrid = GRID * (BLOCK_SIZE + STREET_WIDTH) / 2 + 12

  const wallConfigs = [
    { w: halfGrid * 2 + wallThickness, d: wallThickness, x: TOWN_X, z: TOWN_Z - halfGrid },
    { w: halfGrid * 2 + wallThickness, d: wallThickness, x: TOWN_X, z: TOWN_Z + halfGrid },
    { w: wallThickness, d: halfGrid * 2 + wallThickness, x: TOWN_X - halfGrid, z: TOWN_Z },
    { w: wallThickness, d: halfGrid * 2 + wallThickness, x: TOWN_X + halfGrid, z: TOWN_Z },
  ]

  for (const wc of wallConfigs) {
    const wallY = getTerrainHeight(wc.x, wc.z)
    const wallGeo = new THREE.BoxGeometry(wc.w, wallHeight, wc.d)
    const wall = new THREE.Mesh(wallGeo, stoneWall)
    wall.position.set(wc.x, wallY + wallHeight / 2, wc.z)
    wall.castShadow = true
    townGroup.add(wall)
  }

  // === Gate towers (南城门 style) ===
  const gatePositions = [
    { x: TOWN_X, z: TOWN_Z - halfGrid, rot: 0 },
    { x: TOWN_X, z: TOWN_Z + halfGrid, rot: Math.PI },
    { x: TOWN_X - halfGrid, z: TOWN_Z, rot: Math.PI / 2 },
    { x: TOWN_X + halfGrid, z: TOWN_Z, rot: -Math.PI / 2 },
  ]

  for (const gate of gatePositions) {
    const gateY = getTerrainHeight(gate.x, gate.z)
    const gateGroup = new THREE.Group()

    // Gate tower base
    const towerW = 12
    const towerH = wallHeight + 4
    const towerGeo = new THREE.BoxGeometry(towerW, towerH, 8)
    const tower = new THREE.Mesh(towerGeo, stoneWall)
    tower.position.y = towerH / 2
    tower.castShadow = true
    gateGroup.add(tower)

    // Two-tier roof
    const roof1Shape = new THREE.Shape()
    roof1Shape.moveTo(-towerW / 2 - 1, 0)
    roof1Shape.lineTo(-towerW * 0.2, 3)
    roof1Shape.lineTo(towerW * 0.2, 3)
    roof1Shape.lineTo(towerW / 2 + 1, 0)
    roof1Shape.closePath()
    const roof1Geo = new THREE.ExtrudeGeometry(roof1Shape, { depth: 10, bevelEnabled: false })
    const roof1 = new THREE.Mesh(roof1Geo, grayRoof)
    roof1.position.set(0, towerH, -5)
    roof1.rotation.y = gate.rot
    roof1.castShadow = true
    gateGroup.add(roof1)

    // Top spire
    const spireGeo = new THREE.ConeGeometry(1.5, 2.5, 8)
    const spireMat = new THREE.MeshStandardMaterial({ color: 0xC4A848, metalness: 0.6, roughness: 0.3 })
    const spire = new THREE.Mesh(spireGeo, spireMat)
    spire.position.y = towerH + 3 + 1.25
    gateGroup.add(spire)

    // Gate opening (dark void)
    const gateOpenGeo = new THREE.BoxGeometry(4, wallHeight - 1, 2)
    const gateOpenMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 1 })
    const gateOpen = new THREE.Mesh(gateOpenGeo, gateOpenMat)
    gateOpen.position.y = (wallHeight - 1) / 2
    gateGroup.add(gateOpen)

    gateGroup.position.set(gate.x, gateY, gate.z)
    gateGroup.rotation.y = gate.rot
    townGroup.add(gateGroup)
  }

  // === Red lanterns (along main streets) ===
  for (let i = 0; i < 16; i++) {
    const lx = TOWN_X + (rand() - 0.5) * halfGrid * 1.2
    const lz = TOWN_Z + (rand() - 0.5) * halfGrid * 1.2
    const ly = getTerrainHeight(lx, lz) + 4.5 + rand() * 1.5

    // String
    const strGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.8, 4)
    const strMat = new THREE.MeshBasicMaterial({ color: 0x222222 })
    const str = new THREE.Mesh(strGeo, strMat)
    str.position.set(lx, ly + 0.9, lz)
    townGroup.add(str)

    // Lantern body
    const lanternGeo = new THREE.SphereGeometry(0.35, 8, 6)
    lanternGeo.scale(1, 1.4, 1)
    const lantern = new THREE.Mesh(lanternGeo, redLantern)
    lantern.position.set(lx, ly, lz)
    townGroup.add(lantern)

    // Tassel
    const tasselGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4)
    const tassel = new THREE.Mesh(tasselGeo, new THREE.MeshBasicMaterial({ color: 0xCC2222 }))
    tassel.position.set(lx, ly - 0.5, lz)
    townGroup.add(tassel)
  }

  // === Central plaza feature: small fountain/pavilion ===
  const pavilionY = getTerrainHeight(TOWN_X, TOWN_Z)
  // Pavilion base
  const pavBase = new THREE.Mesh(
    new THREE.CylinderGeometry(4, 4.5, 0.3, 8),
    stonePath
  )
  pavBase.position.set(TOWN_X, pavilionY + 0.15, TOWN_Z)
  pavBase.receiveShadow = true
  townGroup.add(pavBase)

  // Pavilion columns
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const r = 3.2
    const colGeo = new THREE.CylinderGeometry(0.25, 0.25, 3, 6)
    const col = new THREE.Mesh(colGeo, new THREE.MeshStandardMaterial({
      color: 0xD4CFC4,
      roughness: 0.7,
    }))
    col.position.set(TOWN_X + Math.cos(angle) * r, pavilionY + 1.65, TOWN_Z + Math.sin(angle) * r)
    col.castShadow = true
    townGroup.add(col)
  }

  // Pavilion roof (octagonal)
  const pavRoofShape = new THREE.Shape()
  pavRoofShape.moveTo(-4.5, 0)
  pavRoofShape.lineTo(0, 2.5)
  pavRoofShape.lineTo(4.5, 0)
  pavRoofShape.closePath()
  const pavRoofGeo = new THREE.ExtrudeGeometry(pavRoofShape, {
    depth: 4.5,
    bevelEnabled: false,
  })
  const pavRoof = new THREE.Mesh(pavRoofGeo, grayRoof)
  pavRoof.position.set(TOWN_X, pavilionY + 3.15, TOWN_Z - 2.25)
  pavRoof.rotation.y = Math.PI / 8
  pavRoof.castShadow = true
  townGroup.add(pavRoof)

  const ceremonialGateY = getTerrainHeight(TOWN_X, TOWN_Z - halfGrid - 18)
  townGroup.add(createPaifang(TOWN_X, TOWN_Z - halfGrid - 18, ceremonialGateY, 0))

  const screenWallY = getTerrainHeight(TOWN_X, TOWN_Z - halfGrid + 18)
  townGroup.add(createScreenWall(TOWN_X, TOWN_Z - halfGrid + 18, screenWallY))

  townGroup.add(createBannerLine(TOWN_X - 10, TOWN_X + 10, TOWN_Z - 16, pavilionY))
  townGroup.add(createBannerLine(TOWN_X - 10, TOWN_X + 10, TOWN_Z + 16, pavilionY))

  addFlowerBed(TOWN_X - 12, TOWN_Z - 12, pavilionY)
  addFlowerBed(TOWN_X + 12, TOWN_Z - 12, pavilionY)
  addFlowerBed(TOWN_X - 12, TOWN_Z + 12, pavilionY)
  addFlowerBed(TOWN_X + 12, TOWN_Z + 12, pavilionY)

  scene.add(townGroup)
  return townGroup
}
