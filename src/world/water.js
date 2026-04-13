import * as THREE from 'three'
import { Water } from 'three/addons/objects/Water.js'
import { LAKE_CENTER, LAKE_ELEVATION, LAKE_RADIUS } from './terrain.js'

export function createErhaiLake(scene, renderer) {
  const waterGeometry = new THREE.PlaneGeometry(
    LAKE_RADIUS * 2.2,
    LAKE_RADIUS * 2.4,
    1,
    1
  )

  const water = new Water(waterGeometry, {
    textureWidth: 512,
    textureHeight: 512,
    waterNormals: new THREE.TextureLoader().load(
      '/textures/waternormals.jpg',
      (texture) => {
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping
      }
    ),
    sunDirection: new THREE.Vector3(0.7, 0.5, 0),
    sunColor: 0xffffff,
    waterColor: 0x2e6d78,
    distortionScale: 3.4,
    fog: true,
    alpha: 0.94,
  })

  water.material.uniforms['size'].value = 1.2
  water.rotation.x = -Math.PI / 2
  water.position.set(LAKE_CENTER.x, LAKE_ELEVATION, LAKE_CENTER.z)
  scene.add(water)

  return water
}

export function updateWater(water, sunPosition) {
  if (!water || !sunPosition) return
  water.material.uniforms.time.value += 0.75 / 60
  water.material.uniforms.sunDirection.value.copy(sunPosition).normalize()
}
