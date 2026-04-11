import * as THREE from 'three'
import { LAKE_CENTER, LAKE_RADIUS, LAKE_ELEVATION, TOWN_CENTER, TOWN_RADIUS } from './terrain.js'

export function createVegetation(scene, getTerrainHeight) {
  const TREE_COUNT = 2500

  // Pine tree parts
  const trunkGeo = new THREE.CylinderGeometry(0.15, 0.3, 2.5, 5)
  trunkGeo.translate(0, 1.25, 0)

  // Layered foliage (3 cones for a pine tree look)
  const foliage1Geo = new THREE.ConeGeometry(1.8, 3, 6)
  foliage1Geo.translate(0, 3.5, 0)
  const foliage2Geo = new THREE.ConeGeometry(1.4, 2.5, 6)
  foliage2Geo.translate(0, 5.2, 0)
  const foliage3Geo = new THREE.ConeGeometry(0.9, 2, 6)
  foliage3Geo.translate(0, 6.5, 0)

  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x4A3728,
    roughness: 0.9,
  })
  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x1B5E20,
    roughness: 0.8,
  })

  // Darker foliage variation
  const foliageMat2 = new THREE.MeshStandardMaterial({
    color: 0x145218,
    roughness: 0.85,
  })

  const dummy = new THREE.Object3D()

  // Instanced meshes for each part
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

    // Only place in valid elevation bands
    if (y < 4 || y > 90) continue

    // Skip if in or very near lake
    const dx = (x - LAKE_CENTER.x) / LAKE_RADIUS
    const dz = (z - LAKE_CENTER.z) / (LAKE_RADIUS * 1.1)
    const distFromLake = Math.sqrt(dx * dx + dz * dz)
    if (distFromLake < 1.15) continue

    // Skip if in town
    const distFromTown = Math.sqrt(
      (x - TOWN_CENTER.x) ** 2 + (z - TOWN_CENTER.z) ** 2
    )
    if (distFromTown < TOWN_RADIUS + 10) continue

    // Skip near pagodas
    const distFromPagoda = Math.sqrt((x + 180) ** 2 + (z - 50) ** 2)
    if (distFromPagoda < 55) continue

    // Random variation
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

  // Update counts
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

  // Willow trees along lake shore
  const WILLOW_COUNT = 80
  const willowTrunkGeo = new THREE.CylinderGeometry(0.2, 0.4, 4, 5)
  willowTrunkGeo.translate(0, 2, 0)
  const willowFoliageGeo = new THREE.SphereGeometry(3, 6, 4)
  willowFoliageGeo.scale(1, 0.7, 1)

  const willowTrunkMat = new THREE.MeshStandardMaterial({
    color: 0x5C4033,
    roughness: 0.9,
  })
  const willowFoliageMat = new THREE.MeshStandardMaterial({
    color: 0x3D7A3D,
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

  console.log(`Planted ${count} pine trees and ${willowCount} willow trees`)

  return { treeCount: count, willowCount }
}
