import * as THREE from 'three'

export function createThreePagodas(scene, getTerrainHeight) {
  const group = new THREE.Group()
  const baseX = -180
  const baseZ = 50
  const baseY = getTerrainHeight(baseX, baseZ)
  group.position.set(baseX, baseY, baseZ)

  // Materials
  const brickMaterial = new THREE.MeshStandardMaterial({
    color: 0x8B7D6B,
    roughness: 0.82,
    metalness: 0.05,
  })

  const eaveMaterial = new THREE.MeshStandardMaterial({
    color: 0x4A4A4A,
    roughness: 0.7,
    metalness: 0.1,
  })

  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xC4A848,
    metalness: 0.7,
    roughness: 0.3,
  })

  const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0x9E9E8E,
    roughness: 0.9,
    metalness: 0.05,
  })

  function createPagoda(tiers, baseRadius, totalHeight) {
    const pagoda = new THREE.Group()
    let currentY = 0
    const tierHeight = totalHeight / tiers

    for (let i = 0; i < tiers; i++) {
      const taper = 1 - (i / tiers) * 0.45

      // Tier body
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

      // Eave ring (wider than body, flared outward)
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

    // Gold spire
    const spireHeight = totalHeight * 0.08
    const spireGeo = new THREE.ConeGeometry(baseRadius * 0.12, spireHeight, 8)
    const spire = new THREE.Mesh(spireGeo, goldMaterial)
    spire.position.y = currentY + spireHeight / 2
    spire.castShadow = true
    pagoda.add(spire)

    // Spire base ball
    const ballGeo = new THREE.SphereGeometry(baseRadius * 0.15, 8, 8)
    const ball = new THREE.Mesh(ballGeo, goldMaterial)
    ball.position.y = currentY
    pagoda.add(ball)

    return pagoda
  }

  // Qianxun Pagoda (main, center) - 16 tiers, 69m
  const mainPagoda = createPagoda(16, 5, 50)
  group.add(mainPagoda)

  // Left smaller pagoda - 10 tiers, 42m
  const leftPagoda = createPagoda(10, 3.5, 32)
  leftPagoda.position.set(32, 0, 18)
  leftPagoda.rotation.y = Math.PI * 0.04
  group.add(leftPagoda)

  // Right smaller pagoda - 10 tiers, 42m
  const rightPagoda = createPagoda(10, 3.5, 32)
  rightPagoda.position.set(-28, 0, -15)
  rightPagoda.rotation.y = -Math.PI * 0.04
  group.add(rightPagoda)

  // Courtyard base platform
  const baseGeo = new THREE.BoxGeometry(90, 2, 80)
  const base = new THREE.Mesh(baseGeo, stoneMaterial)
  base.position.y = -1
  base.receiveShadow = true
  group.add(base)

  // Reflection pond in front
  const pondGeo = new THREE.PlaneGeometry(50, 20)
  const pondMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a3a4a,
    roughness: 0.1,
    metalness: 0.3,
  })
  const pond = new THREE.Mesh(pondGeo, pondMaterial)
  pond.rotation.x = -Math.PI / 2
  pond.position.set(0, -0.1, 55)
  group.add(pond)

  scene.add(group)
  return group
}
