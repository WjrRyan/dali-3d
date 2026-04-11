import * as THREE from 'three'
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js'
import { WORLD_SIZE, LAKE_ELEVATION, LAKE_CENTER, LAKE_RADIUS } from '../world/terrain.js'

export function createPlayerControls(camera, getTerrainHeight, domElement) {
  const controls = new PointerLockControls(camera, domElement)

  const velocity = new THREE.Vector3()
  const direction = new THREE.Vector3()

  const keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
  }

  const MOVE_SPEED = 40
  const SPRINT_SPEED = 80
  const FRICTION = 8
  const PLAYER_HEIGHT = 1.7

  // Key handlers
  const onKeyDown = (event) => {
    switch (event.code) {
      case 'KeyW': case 'ArrowUp': keys.forward = true; break
      case 'KeyS': case 'ArrowDown': keys.backward = true; break
      case 'KeyA': case 'ArrowLeft': keys.left = true; break
      case 'KeyD': case 'ArrowRight': keys.right = true; break
      case 'ShiftLeft': case 'ShiftRight': keys.sprint = true; break
    }
  }

  const onKeyUp = (event) => {
    switch (event.code) {
      case 'KeyW': case 'ArrowUp': keys.forward = false; break
      case 'KeyS': case 'ArrowDown': keys.backward = false; break
      case 'KeyA': case 'ArrowLeft': keys.left = false; break
      case 'KeyD': case 'ArrowRight': keys.right = false; break
      case 'ShiftLeft': case 'ShiftRight': keys.sprint = false; break
    }
  }

  document.addEventListener('keydown', onKeyDown)
  document.addEventListener('keyup', onKeyUp)

  function update(delta) {
    if (!controls.isLocked) return

    // Apply friction
    velocity.x -= velocity.x * FRICTION * delta
    velocity.z -= velocity.z * FRICTION * delta

    // Build direction from input
    direction.z = Number(keys.forward) - Number(keys.backward)
    direction.x = Number(keys.right) - Number(keys.left)
    direction.normalize()

    const speed = keys.sprint ? SPRINT_SPEED : MOVE_SPEED

    if (keys.forward || keys.backward) {
      velocity.z -= direction.z * speed * delta
    }
    if (keys.left || keys.right) {
      velocity.x -= direction.x * speed * delta
    }

    // Apply movement
    controls.moveRight(-velocity.x * delta)
    controls.moveForward(-velocity.z * delta)

    // Snap to terrain height
    const pos = camera.position
    const terrainY = getTerrainHeight(pos.x, pos.z)
    const groundY = Math.max(terrainY + PLAYER_HEIGHT, LAKE_ELEVATION + 0.5)
    pos.y = groundY

    // Clamp to world bounds
    const bound = WORLD_SIZE / 2 - 50
    pos.x = THREE.MathUtils.clamp(pos.x, -bound, bound)
    pos.z = THREE.MathUtils.clamp(pos.z, -bound, bound)
  }

  return { controls, update, keys }
}
