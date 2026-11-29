import { useEffect, useRef, type RefObject } from 'react'

interface Options {
  container: RefObject<HTMLElement | null>
  /** Called at every turning point of the swing (not while dragging). */
  onTurn: () => void
  reducedMotion: boolean
  /** Distance of the pivot above the top edge of the container, in px. */
  pivotOffset: number
  /** Height of the glossy tile, in px. */
  tileSize: number
}

export interface PendulumRefs {
  /** Attach to the cord element: rotated every frame. */
  cord: RefObject<HTMLDivElement | null>
  /** Attach to the tile: positioned every frame. */
  tile: RefObject<HTMLDivElement | null>
  /** Attach to the answer layer: clipped every frame. */
  wipe: RefObject<HTMLDivElement | null>
  onPointerDown: (e: React.PointerEvent) => void
  onPointerMove: (e: React.PointerEvent) => void
  onPointerUp: (e: React.PointerEvent) => void
}

const NATURAL = (2 * Math.PI) / 3.4 // swing period of about 3.4s
const W2 = NATURAL * NATURAL
const MAX_ANGLE = (82 * Math.PI) / 180

/**
 * Pendulum physics for the hero. The animation loop writes straight to the DOM
 * (no React state per frame): the cord, the tile and the clip-path of the answer
 * layer are all derived from a single angle. When nobody is touching it, it keeps
 * a gentle, steady swing going; a grab-and-throw gets damped back down.
 */
export function usePendulum({ container, onTurn, reducedMotion, pivotOffset, tileSize }: Options): PendulumRefs {
  const cord = useRef<HTMLDivElement>(null)
  const tile = useRef<HTMLDivElement>(null)
  const wipe = useRef<HTMLDivElement>(null)

  const onTurnRef = useRef(onTurn)
  useEffect(() => {
    onTurnRef.current = onTurn
  }, [onTurn])

  const state = useRef({
    theta: 0.4,
    omega: -0.01,
    dragging: false,
    dir: -1, // direction of travel: +1 right, -1 left
    samples: [] as { t: number; a: number }[],
    size: { w: 0, h: 0 },
    visible: true,
  })

  const geometry = useRef({ pivotOffset, tileSize })
  useEffect(() => {
    geometry.current = { pivotOffset, tileSize }
  }, [pivotOffset, tileSize])

  useEffect(() => {
    const el = container.current
    if (!el) return
    const s = state.current

    const measure = () => {
      const r = el.getBoundingClientRect()
      s.size = { w: r.width, h: r.height }
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting
    })
    io.observe(el)

    // Rest point of the tile: its bottom sits 96px above the hero's bottom edge
    // (the stats strip overlaps the hero there).
    const cordLength = () => s.size.h - geometry.current.tileSize - 96 + geometry.current.pivotOffset
    // Keep the swing on screen on narrow viewports.
    const targetAmplitude = () => {
      const L = cordLength()
      const reach = Math.max(0, s.size.w / 2 - geometry.current.tileSize * 0.7)
      return Math.min((30 * Math.PI) / 180, Math.asin(Math.min(1, reach / L)))
    }

    const render = () => {
      const { w, h } = s.size
      const off = geometry.current.pivotOffset
      const L = cordLength()
      const px = w / 2
      const py = -off
      const tx = px + L * Math.sin(s.theta)
      const ty = py + L * Math.cos(s.theta)

      if (cord.current) {
        cord.current.style.height = `${L}px`
        cord.current.style.transform = `translate(${px}px, ${py}px) rotate(${-s.theta}rad)`
      }
      if (tile.current) {
        // A little 3D sway on top of the swing, for some life.
        const sway = Math.max(-0.5, Math.min(0.5, -s.omega * 0.09))
        tile.current.style.transform =
          `translate(${tx}px, ${ty}px) translate(-50%, 0) rotate(${-s.theta}rad) ` +
          `perspective(700px) rotateY(${sway * 40}deg)`
      }
      if (wipe.current) {
        // The cord line, extended to the top and bottom edge of the hero.
        const t = Math.tan(s.theta)
        const x0 = px + (0 - py) * t
        const x1 = px + (h - py) * t
        wipe.current.style.clipPath =
          s.dir > 0
            ? `polygon(0px 0px, ${x0}px 0px, ${x1}px ${h}px, 0px ${h}px)` // swept side is the left
            : `polygon(${x0}px 0px, ${w}px 0px, ${w}px ${h}px, ${x1}px ${h}px)` // swept side is the right
      }
    }

    let raf = 0
    let last = performance.now()

    const step = (now: number) => {
      raf = requestAnimationFrame(step)
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      if (!s.visible) return

      if (!s.dragging) {
        const prevOmega = s.omega
        // Two substeps keep a hard throw stable.
        const n = 2
        for (let i = 0; i < n; i++) {
          const h = dt / n
          const energy = 0.5 * s.omega * s.omega + W2 * (1 - Math.cos(s.theta))
          const target = W2 * (1 - Math.cos(targetAmplitude()))
          let damping = 0.02
          if (energy > target * 1.15) damping = 0.9
          else if (reducedMotion) damping = 0.6
          s.omega += (-W2 * Math.sin(s.theta) - damping * s.omega) * h
          if (!reducedMotion && energy < target) {
            s.omega += Math.sign(s.omega || -s.theta) * 0.9 * h
          }
          s.theta += s.omega * h
        }
        if (s.theta > MAX_ANGLE) {
          s.theta = MAX_ANGLE
          s.omega = -Math.abs(s.omega) * 0.4
        }
        if (s.theta < -MAX_ANGLE) {
          s.theta = -MAX_ANGLE
          s.omega = Math.abs(s.omega) * 0.4
        }

        if (prevOmega * s.omega < 0) {
          s.dir = s.omega > 0 ? 1 : -1
          if (Math.abs(s.theta) > 0.05) onTurnRef.current()
        }
      }
      render()
    }

    render()
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [container, reducedMotion])

  const angleFromPointer = (e: React.PointerEvent) => {
    const el = container.current
    if (!el) return state.current.theta
    const r = el.getBoundingClientRect()
    const px = r.left + r.width / 2
    const py = r.top - geometry.current.pivotOffset
    const a = Math.atan2(e.clientX - px, e.clientY - py)
    return Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, a))
  }

  const onPointerDown = (e: React.PointerEvent) => {
    const s = state.current
    s.dragging = true
    s.samples = [{ t: performance.now(), a: s.theta }]
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const s = state.current
    if (!s.dragging) return
    const a = angleFromPointer(e)
    const now = performance.now()
    const prev = s.theta
    s.theta = a
    s.omega = 0
    if (Math.abs(a - prev) > 0.002) s.dir = a > prev ? 1 : -1
    s.samples.push({ t: now, a })
    s.samples = s.samples.filter((p) => now - p.t < 120)
  }

  const onPointerUp = (e: React.PointerEvent) => {
    const s = state.current
    if (!s.dragging) return
    s.dragging = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    const first = s.samples[0]
    const lastSample = s.samples[s.samples.length - 1]
    const span = first && lastSample ? (lastSample.t - first.t) / 1000 : 0
    // Angular velocity of the throw, clamped so it cannot fly off.
    const v = span > 0.01 ? (lastSample.a - first.a) / span : 0
    s.omega = Math.max(-9, Math.min(9, v))
    if (s.omega !== 0) s.dir = s.omega > 0 ? 1 : -1
    s.samples = []
  }

  return { cord, tile, wipe, onPointerDown, onPointerMove, onPointerUp }
}
