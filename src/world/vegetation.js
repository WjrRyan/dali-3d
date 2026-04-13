import * as THREE from 'three'
import { LAKE_CENTER, LAKE_RADIUS, LAKE_ELEVATION, TOWN_CENTER, TOWN_RADIUS } from './terrain.js'

export function createVegetation(scene, getTerrainHeight) {
  const TREE_COUNT = 2500

  const trunkGeo = new THREE.CylinderGeometry(0.15, 0.3, 2.5, 5)
  trunkGeo.translate(0, 1.25, 0)

  const foliage1Geo = new THREE.ConeGeometry(1.8, 3, 6)
  foliage1Geo.translate(0, 3.5, 0)
  const foliage2Geo = new THREE.ConeGeometry(1.4, 2.5, 6)
  foliage2Geo.translate(0, 5.2, 0)
  const foliage3Geo = new THREE.ConeGeometry(0.9, 2, 6)
  foliage3Geo.translate(0, 6.5, 0)

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x4a3728,
    roughness: 0.9,
  })
  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x1b5e20,
    roughness: 0.8,
  })
  const foliageMat2 = new THREE.MeshStandardMaterial({
    color: 0x145218,
    roughness: 0.85,
  })

  const dummy = new THREE.Object3D()

  const trunkInstanced = new THREE.InstancedMesh(trunkGeo, trunkMat, TREE_COUNT)
  const f1Instanced = new THREE.InstancedMesh(foliage1Geo, foliageMat, TREE_COUNT)
  const f2Instanced = new THREE.InstancedMesh(foliage2Geo, foliageMat, TREE_COUNT)
  const f3Instanced = new THREE.InstancedMesh(foliage3Geo, foliageMat2, TREE_COUNT)

  trunkInstanced.castShadow = true
  f1Instanced.castShadow = true
  f2Instanced.castShadow = true
  f3Instanced.castShadow = true

  let count = 0

  for (let attempt = 0; attempt < TREE_COUNT * 4 && count < TREE_COUNT; attempt++) {
    const x = (Math.random() - 0.5) * 1800
    const z = (Math.random() - 0.5) * 1800
    const y = getTerrainHeight(x, z)

    if (y < 4 || y > 90) continue

    const dx = (x - LAKE_CENTER.x) / LAKE_RADIUS
    const dz = (z - LAKE_CENTER.z) / (LAKE_RADIUS * 1.1)
    const distFromLake = Math.sqrt(dx * dx + dz * dz)
    if (distFromLake < 1.15) continue

    const distFromTown = Math.sqrt(
      (x - TOWN_CENTER.x) ** 2 + (z - TOWN_CENTER.z) ** 2
    )
    if (distFromTown < TOWN_RADIUS + 10) continue

    const distFromPagoda = Math.sqrt((x + 180) ** 2 + (z - 50) ** 2)
    if (distFromPagoda < 55) continue

    const scale = 0.5 + Math.random() * 1.0
    const rotY = Math.random() * Math.PI * 2

    dummy.position.set(x, y, z)
    dummy.scale.set(scale, scale * (0.8 + Math.random() * 0.6), scale)
    dummy.rotation.set(0, rotY, 0)
    dummy.updateMatrix()

    trunkInstanced.setMatrixAt(count, dummy.matrix)
    f1Instanced.setMatrixAt(count, dummy.matrix)
    f2Instanced.setMatrixAt(count, dummy.matrix)
    f3Instanced.setMatrixAt(count, dummy.matrix)

    count++
  }

  trunkInstanced.count = count
  f1Instanced.count = count
  f2Instanced.count = count
  f3Instanced.count = count

  trunkInstanced.instanceMatrix.needsUpdate = true
  f1Instanced.instanceMatrix.needsUpdate = true
  f2Instanced.instanceMatrix.needsUpdate = true
  f3Instanced.instanceMatrix.needsUpdate = true

  scene.add(trunkInstanced)
  scene.add(f1Instanced)
  scene.add(f2Instanced)
  scene.add(f3Instanced)

  const WILLOW_COUNT = 80
  const willowTrunkGeo = new THREE.CylinderGeometry(0.2, 0.4, 4, 5)
  willowTrunkGeo.translate(0, 2, 0)
  const willowFoliageGeo = new THREE.SphereGeometry(3, 6, 4)
  willowFoliageGeo.scale(1, 0.7, 1)

  const willowTrunkMat = new THREE.MeshStandardMaterial({
    color: 0x5c4033,
    roughness: 0.9,
  })
  const willowFoliageMat = new THREE.MeshStandardMaterial({
    color: 0x3d7a3d,
    roughness: 0.8,
    transparent: true,
    opacity: 0.85,
  })

  const willowTrunks = new THREE.InstancedMesh(willowTrunkGeo, willowTrunkMat, WILLOW_COUNT)
  const willowFoliage = new THREE.InstancedMesh(willowFoliageGeo, willowFoliageMat, WILLOW_COUNT)

  let willowCount = 0
  for (let i = 0; i < WILLOW_COUNT * 3 && willowCount < WILLOW_COUNT; i++) {
    const angle = Math.random() * Math.PI * 2
    const dist = LAKE_RADIUS * (1.02 + Math.random() * 0.12)
    const x = LAKE_CENTER.x + Math.cos(angle) * dist
    const z = LAKE_CENTER.z + Math.sin(angle) * dist * 1.1
    const y = getTerrainHeight(x, z)

    if (y < LAKE_ELEVATION + 1 || y > 15) continue

    const scale = 0.6 + Math.random() * 0.6
    dummy.position.set(x, y, z)
    dummy.scale.set(scale, scale * (0.8 + Math.random() * 0.4), scale)
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0)
    dummy.updateMatrix()

    willowTrunks.setMatrixAt(willowCount, dummy.matrix)
    willowFoliage.setMatrixAt(willowCount, dummy.matrix)
    willowCount++
  }

  willowTrunks.count = willowCount
  willowFoliage.count = willowCount
  willowTrunks.instanceMatrix.needsUpdate = true
  willowFoliage.instanceMatrix.needsUpdate = true

  scene.add(willowTrunks)
  scene.add(willowFoliage)

  const REED_COUNT = 180
  const reedStemGeo = new THREE.CylinderGeometry(0.03, 0.05, 2.1, 5)
  reedStemGeo.translate(0, 1.05, 0)
  const reedHeadGeo = new THREE.CylinderGeometry(0.04, 0.07, 0.7, 6)
  reedHeadGeo.translate(0, 2.35, 0)

  const reedStemMat = new THREE.MeshStandardMaterial({
    color: 0x6f7f57,
    roughness: 0.94,
  })
  const reedHeadMat = new THREE.MeshStandardMaterial({
    color: 0x9f8150,
    roughness: 0.88,
  })

  const reedStems = new THREE.InstancedMesh(reedStemGeo, reedStemMat, REED_COUNT)
  const reedHeads = new THREE.InstancedMesh(reedHeadGeo, reedHeadMat, REED_COUNT)
  let reedCount = 0

  for (let i = 0; i < REED_COUNT * 4 && reedCount < REED_COUNT; i++) {
    const angle = -Math.PI * 0.25 + Math.random() * Math.PI * 1.45
    const dist = LAKE_RADIUS * (1.0 + Math.random() * 0.08)
    const x = LAKE_CENTER.x + Math.cos(angle) * dist
    const z = LAKE_CENTER.z + Math.sin(angle) * dist * 1.1
    const y = getTerrainHeight(x, z)

    if (y < LAKE_ELEVATION + 0.4 || y > 7.5) continue

    const scale = 0.65 + Math.random() * 0.9
    dummy.position.set(x, y, z)
    dummy.scale.set(scale, scale * (0.85 + Math.random() * 0.4), scale)
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0.04 - Math.random() * 0.08)
    dummy.updateMatrix()

    reedStems.setMatrixAt(reedCount, dummy.matrix)
    reedHeads.setMatrixAt(reedCount, dummy.matrix)
    reedCount++
  }

  reedStems.count = reedCount
  reedHeads.count = reedCount
  reedStems.instanceMatrix.needsUpdate = true
  reedHeads.instanceMatrix.needsUpdate = true
  scene.add(reedStems)
  scene.add(reedHeads)

  const FLOWER_COUNT = 54
  const flowerBaseGeo = new THREE.CylinderGeometry(0.45, 0.55, 0.22, 8)
  const flowerBloomGeo = new THREE.SphereGeometry(0.45, 8, 8)
  flowerBloomGeo.scale(1, 0.55, 1)
  flowerBloomGeo.translate(0, 0.32, 0)

  const flowerBaseMat = new THREE.MeshStandardMaterial({
    color: 0x49603a,
    roughness: 0.95,
  })
  const flowerBloomMat = new THREE.MeshStandardMaterial({
    color: 0xdab0bf,
    roughness: 0.78,
  })

  const flowerBases = new THREE.InstancedMesh(flowerBaseGeo, flowerBaseMat, FLOWER_COUNT)
  const flowerBlooms = new THREE.InstancedMesh(flowerBloomGeo, flowerBloomMat, FLOWER_COUNT)
  let flowerCount = 0

  for (let i = 0; i < FLOWER_COUNT * 5 && flowerCount < FLOWER_COUNT; i++) {
    const x = -210 + Math.random() * 420
    const z = -420 + Math.random() * 240
    const y = getTerrainHeight(x, z)

    const dx = (x - LAKE_CENTER.x) / LAKE_RADIUS
    const dz = (z - LAKE_CENTER.z) / (LAKE_RADIUS * 1.1)
    const distFromLake = Math.sqrt(dx * dx + dz * dz)

    if (distFromLake < 1.12 || distFromLake > 1.48) continue
    if (y < LAKE_ELEVATION + 0.6 || y > 18) continue

    const scale = 0.85 + Math.random() * 1.25
    dummy.position.set(x, y + 0.05, z)
    dummy.scale.set(scale, 0.7 + Math.random() * 0.4, scale)
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0)
    dummy.updateMatrix()

    flowerBases.setMatrixAt(flowerCount, dummy.matrix)
    flowerBlooms.setMatrixAt(flowerCount, dummy.matrix)
    flowerCount++
  }

  flowerBases.count = flowerCount
  flowerBlooms.count = flowerCount
  flowerBases.instanceMatrix.needsUpdate = true
  flowerBlooms.instanceMatrix.needsUpdate = true
  scene.add(flowerBases)
  scene.add(flowerBlooms)

  function createPier(x, z, rotation, length, width) {
    const pier = new THREE.Group()
    const y = getTerrainHeight(x, z) + 0.12

    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x6a4b35,
      roughness: 0.86,
    })
    const postMat = new THREE.MeshStandardMaterial({
      color: 0x584231,
      roughness: 0.93,
    })

    const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.25, length), deckMat)
    deck.position.y = 0.55
    deck.castShadow = true
    deck.receiveShadow = true
    pier.add(deck)

    for (const px of [-width * 0.35, width * 0.35]) {
      for (const pz of [-length * 0.35, length * 0.35]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 0.22), postMat)
        post.position.set(px, 0.3, pz)
        post.castShadow = true
        pier.add(post)
      }
    }

    pier.position.set(x, y, z)
    pier.rotation.y = rotation
    scene.add(pier)
  }

  createPier(170, -468, Math.PI * 0.08, 13, 4)
  createPier(-160, -392, -Math.PI * 0.12, 11, 3.8)
  createPier(62, -546, Math.PI * 0.05, 10, 3.6)

  console.log(`Planted ${count} pine trees, ${willowCount} willow trees, ${reedCount} reeds, and ${flowerCount} flower clusters`)

  return { treeCount: count, willowCount, reedCount, flowerCount }
}
