import * as THREE from 'three'

export function createSpatialSounds(camera, scene) {
  const listener = new THREE.AudioListener()
  camera.add(listener)

  const ctx = listener.context

  // Create simple positional sounds using oscillators
  function createTone(position, frequency, volume = 0.01) {
    const sound = new THREE.PositionalAudio(listener)
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = frequency

    const gain = ctx.createGain()
    gain.gain.value = volume

    osc.connect(gain)
    gain.connect(sound.panner)

    sound.setRefDistance(30)
    sound.setVolume(0.5)

    osc.start()

    sound.position.copy(position)
    scene.add(sound)

    return { sound, osc, gain }
  }

  // Temple bell near pagodas
  const bell = createTone(
    new THREE.Vector3(-180, 15, 50),
    180, // Low bell tone
    0.008
  )

  // Water ambience near lake shore
  const water = createTone(
    new THREE.Vector3(0, 3, 150),
    120, // Low water murmur
    0.005
  )

  // Market ambience in old town
  const market = createTone(
    new THREE.Vector3(-100, 4, 100),
    300, // Higher market chatter approximation
    0.003
  )

  return { bell, water, market }
}
