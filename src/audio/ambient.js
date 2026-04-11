// Ambient audio using Web Audio API (no external dependency needed)
// Sound files are optional - will work silently if not present

let audioContext = null
const sounds = {}

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)()
  }
  return audioContext
}

// Generate simple ambient sounds procedurally
function createWindSound(ctx) {
  const bufferSize = 2 * ctx.sampleRate
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buffer.getChannelData(0)

  // Brown noise for wind
  let lastOut = 0
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1
    data[i] = (lastOut + (0.02 * white)) / 1.02
    lastOut = data[i]
    data[i] *= 3.5
  }

  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true

  const gain = ctx.createGain()
  gain.gain.value = 0.08

  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 400

  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)

  return { source, gain, filter }
}

function createBirdChirp(ctx) {
  // Simple oscillator-based bird chirp
  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.value = 2200

  const gain = ctx.createGain()
  gain.gain.value = 0

  // LFO for chirp rhythm
  const lfo = ctx.createOscillator()
  lfo.type = 'square'
  lfo.frequency.value = 2

  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 0.02

  lfo.connect(lfoGain)
  lfoGain.connect(gain.gain)
  gain.connect(ctx.destination)

  return { osc, gain, lfo, lfoGain }
}

export function createAmbientAudio() {
  const ctx = getAudioContext()

  // Wind
  const wind = createWindSound(ctx)
  wind.source.start()

  // Birds (simple oscillator)
  const birds = createBirdChirp(ctx)
  birds.lfo.start()
  birds.osc.start()

  return {
    update(dayFactor) {
      // Birds louder during day
      const birdVol = dayFactor > 0.2 ? 0.015 * dayFactor : 0.001
      birds.gain.gain.setTargetAtTime(birdVol, ctx.currentTime, 0.5)

      // Wind - always present, slightly louder at night
      const windVol = 0.06 + (1 - dayFactor) * 0.04
      wind.gain.gain.setTargetAtTime(windVol, ctx.currentTime, 0.5)

      // Bird chirp frequency varies
      birds.lfo.frequency.setTargetAtTime(
        dayFactor > 0.2 ? 1.5 + Math.random() * 3 : 0.3,
        ctx.currentTime, 1
      )
    },
  }
}
