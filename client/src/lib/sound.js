// Efeitos sonoros sintetizados na hora com Web Audio — nenhum arquivo de
// áudio para baixar, nada de licença, latência zero.
let ctx = null
let muted = false

export function setMuted(value) {
  muted = Boolean(value)
}

export function unlockAudio() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone({ freq, duration = 0.18, type = 'triangle', gain = 0.16, delay = 0, sweepTo = null }) {
  const audio = unlockAudio()
  if (!audio || muted) return

  const start = audio.currentTime + delay
  const osc = audio.createOscillator()
  const amp = audio.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, start + duration)

  amp.gain.setValueAtTime(0.0001, start)
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.015)
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  osc.connect(amp).connect(audio.destination)
  osc.start(start)
  osc.stop(start + duration + 0.05)
}

function noise({ duration = 0.3, gain = 0.12, delay = 0 }) {
  const audio = unlockAudio()
  if (!audio || muted) return

  const frames = Math.floor(audio.sampleRate * duration)
  const buffer = audio.createBuffer(1, frames, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames) ** 2
  }

  const src = audio.createBufferSource()
  const amp = audio.createGain()
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1400

  src.buffer = buffer
  amp.gain.value = gain
  src.connect(filter).connect(amp).connect(audio.destination)
  src.start(audio.currentTime + delay)
}

export const sfx = {
  click() {
    tone({ freq: 520, duration: 0.07, type: 'square', gain: 0.07 })
  },
  join() {
    tone({ freq: 420, duration: 0.1, type: 'triangle', gain: 0.1 })
    tone({ freq: 660, duration: 0.14, type: 'triangle', gain: 0.09, delay: 0.08 })
  },
  tick() {
    tone({ freq: 880, duration: 0.05, type: 'square', gain: 0.06 })
  },
  lock() {
    tone({ freq: 300, duration: 0.09, type: 'square', gain: 0.1 })
    tone({ freq: 460, duration: 0.07, type: 'square', gain: 0.07, delay: 0.05 })
  },
  correct() {
    ;[523, 659, 784, 1047].forEach((freq, i) =>
      tone({ freq, duration: 0.22, type: 'triangle', gain: 0.14, delay: i * 0.075 })
    )
  },
  wrong() {
    tone({ freq: 220, duration: 0.28, type: 'sawtooth', gain: 0.1, sweepTo: 120 })
    noise({ duration: 0.2, gain: 0.05, delay: 0.05 })
  },
  reveal() {
    noise({ duration: 0.35, gain: 0.09 })
    tone({ freq: 196, duration: 0.4, type: 'sine', gain: 0.09, sweepTo: 392 })
  },
  countdown(step) {
    const freq = step === 0 ? 880 : 440
    tone({ freq, duration: step === 0 ? 0.4 : 0.16, type: 'triangle', gain: 0.16 })
  },
  fanfare() {
    const notes = [523, 659, 784, 1047, 1319]
    notes.forEach((freq, i) => {
      tone({ freq, duration: 0.42, type: 'triangle', gain: 0.14, delay: i * 0.13 })
      tone({ freq: freq / 2, duration: 0.42, type: 'sine', gain: 0.09, delay: i * 0.13 })
    })
    noise({ duration: 0.6, gain: 0.05, delay: 0.1 })
  },
  streak(level) {
    const base = 700 + Math.min(level, 6) * 90
    tone({ freq: base, duration: 0.12, type: 'square', gain: 0.08 })
    tone({ freq: base * 1.5, duration: 0.16, type: 'square', gain: 0.07, delay: 0.07 })
  }
}
