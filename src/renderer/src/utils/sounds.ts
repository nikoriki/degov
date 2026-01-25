let audioContext: AudioContext | null = null
let uiSoundVolume = 1

const getAudioContext = () => {
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  return audioContext
}

const playTone = (frequency: number, durationMs: number, gainValue: number) => {
  if (uiSoundVolume <= 0) return
  const context = getAudioContext()
  if (context.state === 'suspended') {
    context.resume()
  }

  const oscillator = context.createOscillator()
  const gain = context.createGain()

  oscillator.frequency.value = frequency
  oscillator.type = 'sine'

  gain.gain.setValueAtTime(0, context.currentTime)
  gain.gain.linearRampToValueAtTime(gainValue * uiSoundVolume, context.currentTime + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + durationMs / 1000)

  oscillator.connect(gain)
  gain.connect(context.destination)

  oscillator.start()
  oscillator.stop(context.currentTime + durationMs / 1000)
}

export const playClickSound = () => {
  playTone(880, 60, 0.08)
}

export const setUiSoundVolume = (volume: number) => {
  uiSoundVolume = Math.max(0, Math.min(1, volume))
}

export const playApplySound = () => {
  playTone(523.25, 120, 0.1)
  setTimeout(() => playTone(659.25, 120, 0.09), 90)
}

export const playStopSound = () => {
  playTone(392, 140, 0.08)
  setTimeout(() => playTone(311.13, 140, 0.06), 110)
  setTimeout(() => playTone(392, 180, 0.04), 220)
}
