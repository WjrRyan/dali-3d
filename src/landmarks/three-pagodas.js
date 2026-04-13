import * as THREE from 'three'

export function createThreePagodas(scene, getTerrainHeight) {
  const group = new THREE.Group()
  const baseX = -180
  const baseZ = 50
  const baseY = getTerrainHeight(baseX, baseZ)
  group.position.set(baseX, baseY, baseZ)

  const brickMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b7d6b,
    roughness: 0.82,
    metalness: 0.05,
  })

  const eaveMaterial = new THREE.MeshStandardMaterial({
    color: 0x4d4b49,
    roughness: 0.7,
    metalness: 0.1,
  })

  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xc4a848,
    metalness: 0.7,
    roughness: 0.3,
  })

  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0xa8a08f,
    roughness: 0.92,
    metalness: 0.05,
  })

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xe8dfd1,
    roughness: 0.88,
  })

  const cypressTrunk = new THREE.MeshStandardMaterial({
    color: 0x4a3327,
    roughness: 0.88,
  })

  const cypressLeaves = new THREE.MeshStandardMaterial({
    color: 0x21462d,
    roughness: 0.82,
  })

  function createPagoda(tiers, baseRadius, totalHeight) {
    const pagoda = new THREE.Group()
    let currentY = 0
    const tierHeight = totalHeight / tiers

    for (let i = 0; i < tiers; i++) {
      const taper = 1 - (i / tiers) * 0.45

      const bodyGeo = new THREE.CylinderGeometry(
        baseRadius * taper * 0.82,
        baseRadius * taper,
        tierHeight * 0.7,
        8
      )
      const body = new THREE.Mesh(bodyGeo, brickMaterial)
      body.position.y = currentY + tierHeight * 0.35
      body.castShadow = true
      pagoda.add(body)

      const eaveGeo = new THREE.CylinderGeometry(
        baseRadius * taper * 0.5,
        baseRadius * taper * 1.25,
        tierHeight * 0.18,
        8
      )
      const eave = new THREE.Mesh(eaveGeo, eaveMaterial)
      eave.position.y = currentY + tierHeight * 0.72
      eave.castShadow = true
      pagoda.add(eave)

      currentY += tierHeight
    }

    const spireHeight = totalHeight * 0.08
    const spireGeo = new THREE.ConeGeometry(baseRadius * 0.12, spireHeight, 8)
    const spire = new THREE.Mesh(spireGeo, goldMaterial)
    spire.position.y = currentY + spireHeight / 2
    spire.castShadow = true
    pagoda.add(spire)

    const ballGeo = new THREE.SphereGeometry(baseRadius * 0.15, 8, 8)
    const ball = new THREE.Mesh(ballGeo, goldMaterial)
    ball.position.y = currentY
    pagoda.add(ball)

    return pagoda
  }

  function addCypress(x, z, scale = 1) {
    const tree = new THREE.Group()
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.3, 2.2, 6),
      cypressTrunk
    )
    trunk.position.y = 1.1
    trunk.castShadow = true
    tree.add(trunk)

    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 6.8, 8),
      cypressLeaves
    )
    leaves.position.y = 4.6
    leaves.castShadow = true
    tree.add(leaves)

    tree.position.set(x, 0, z)
    tree.scale.setScalar(scale)
    group.add(tree)
  }

  const lowerTerrace = new THREE.Mesh(new THREE.BoxGeometry(112, 1.2, 108), stoneMaterial)
  lowerTerrace.position.y = -1.5
  lowerTerrace.receiveShadow = true
  group.add(lowerTerrace)

  const upperTerrace = new THREE.Mesh(new THREE.BoxGeometry(92, 1.6, 82), stoneMaterial)
  upperTerrace.position.y = -0.25
  upperTerrace.receiveShadow = true
  group.add(upperTerrace)

  const base = new THREE.Mesh(new THREE.BoxGeometry(90, 2, 80), stoneMaterial)
  base.position.y = 1
  base.receiveShadow = true
  group.add(base)

  const mainPagoda = createPagoda(16, 5, 50)
  mainPagoda.position.y = 2
  group.add(mainPagoda)

  const leftPagoda = createPagoda(10, 3.5, 32)
  leftPagoda.position.set(32, 2, 18)
  leftPagoda.rotation.y = Math.PI * 0.04
  group.add(leftPagoda)

  const rightPagoda = createPagoda(10, 3.5, 32)
  rightPagoda.position.set(-28, 2, -15)
  rightPagoda.rotation.y = -Math.PI * 0.04
  group.add(rightPagoda)

  const pathMaterial = new THREE.MeshStandardMaterial({
    color: 0xc2b59a,
    roughness: 0.96,
  })

  const approachPath = new THREE.Mesh(new THREE.PlaneGeometry(22, 120), pathMaterial)
  approachPath.rotation.x = -Math.PI / 2
  approachPath.position.set(0, 0.05, 18)
  group.add(approachPath)

  const sidePathLeft = new THREE.Mesh(new THREE.PlaneGeometry(12, 58), pathMaterial)
  sidePathLeft.rotation.x = -Math.PI / 2
  sidePathLeft.position.set(30, 0.06, 12)
  group.add(sidePathLeft)

  const sidePathRight = sidePathLeft.clone()
  sidePathRight.position.set(-30, 0.06, -8)
  group.add(sidePathRight)

  for (let step = 0; step < 4; step++) {
    const stair = new THREE.Mesh(
      new THREE.BoxGeometry(34 + step * 4, 0.26, 5.2),
      stoneMaterial
    )
    stair.position.set(0, -0.7 + step * 0.2, 58 + step * 4.2)
    stair.receiveShadow = true
    group.add(stair)
  }

  const pondGeo = new THREE.PlaneGeometry(54, 20)
  const pondMaterial = new THREE.MeshStandardMaterial({
    color: 0x234c59,
    roughness: 0.18,
    metalness: 0.28,
  })
  const pond = new THREE.Mesh(pondGeo, pondMaterial)
  pond.rotation.x = -Math.PI / 2
  pond.position.set(0, -0.05, 72)
  group.add(pond)

  const wallConfigs = [
    { w: 76, h: 4.2, d: 1.8, x: 0, z: -38 },
    { w: 1.8, h: 4.2, d: 48, x: -38, z: 2 },
    { w: 1.8, h: 4.2, d: 48, x: 38, z: 2 },
  ]

  for (const wall of wallConfigs) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(wall.w, wall.h, wall.d), wallMaterial)
    mesh.position.set(wall.x, wall.h / 2, wall.z)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
  }

  const incenseBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.8, 1.2, 10),
    stoneMaterial
  )
  incenseBase.position.set(0, 0.7, 26)
  incenseBase.castShadow = true
  group.add(incenseBase)

  const incenseBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 2.2, 1.5, 10),
    new THREE.MeshStandardMaterial({
      color: 0x6a645d,
      roughness: 0.72,
      metalness: 0.15,
    })
  )
  incenseBowl.position.set(0, 1.6, 26)
  incenseBowl.castShadow = true
  group.add(incenseBowl)

  for (let i = 0; i < 6; i++) {
    const z = 52 - i * 18
    addCypress(18, z, 0.9 + (i % 2) * 0.12)
    addCypress(-18, z, 0.9 + ((i + 1) % 2) * 0.1)
  }

  scene.add(group)
  return group
}
