// Confete em canvas, sem dependências. Fica num overlay fixo com
// pointer-events desligados para não atrapalhar o clique nas respostas.
const PALETTE = ['#CBF248', '#FF4F9A', '#47E0D6', '#E8455F', '#3B72F0', '#F5B82E', '#17A37A']

let canvas = null
let raf = null
let particles = []

function ensureCanvas() {
  if (canvas) return canvas
  canvas = document.createElement('canvas')
  canvas.className = 'confetti-layer'
  canvas.setAttribute('aria-hidden', 'true')
  document.body.appendChild(canvas)
  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  })
  return canvas
}

function resize() {
  const c = ensureCanvas()
  if (c.width !== window.innerWidth || c.height !== window.innerHeight) {
    c.width = window.innerWidth
    c.height = window.innerHeight
  }
}

function frame() {
  resize()
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  particles = particles.filter((p) => p.life > 0)

  for (const p of particles) {
    p.vy += 0.22
    p.vx *= 0.995
    p.x += p.vx
    p.y += p.vy
    p.rotation += p.spin
    p.life -= 1

    ctx.save()
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 60))
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rotation)
    ctx.fillStyle = p.color
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
    ctx.restore()
  }

  if (particles.length) raf = requestAnimationFrame(frame)
  else {
    raf = null
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
}

export function launchConfetti({ count = 110, origin = 0.5, power = 13, colors = PALETTE } = {}) {
  if (typeof window === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

  const c = ensureCanvas()
  resize()
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)

  const startX = c.width * origin
  const startY = c.height * 0.92

  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5
    const speed = power * (0.55 + Math.random() * 0.85)
    particles.push({
      x: startX + (Math.random() - 0.5) * 90,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 7 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.35,
      life: 130 + Math.random() * 70
    })
  }

  if (particles.length > 900) particles = particles.slice(-900)
  if (!raf) raf = requestAnimationFrame(frame)
}

export function celebrate() {
  launchConfetti({ count: 140, origin: 0.5, power: 15 })
  setTimeout(() => launchConfetti({ count: 90, origin: 0.16, power: 13 }), 260)
  setTimeout(() => launchConfetti({ count: 90, origin: 0.84, power: 13 }), 460)
}
