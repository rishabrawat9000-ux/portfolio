import { useCallback, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import './kinetic-grid.css'

interface Point {
  x: number
  y: number
}

interface Ripple {
  x: number
  y: number
  radius: number
  opacity: number
  born: number
}

type KineticGridProps = {
  children?: ReactNode
  className?: string
  globalColor?: 'default' | 'monochrome'
  theme?: 'light' | 'dark'
}

const CELL_SIZE = 55
const INFLUENCE_RADIUS = 320
const MAX_WARP = 38
const DOT_SPACING = 28
const LERP_SPEED = 0.08
const LINE_BASE = { r: 255, g: 255, b: 255, a: 0.13 }
const NODE_BASE_RADIUS = 1.8
const NODE_ACTIVE_RADIUS = 3.2
const OFFSCREEN = -9999

function lerpN(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function lerpColor(
  base: { r: number; g: number; b: number; a: number },
  active: { r: number; g: number; b: number; a: number },
  t: number,
) {
  const r = Math.round(lerpN(base.r, active.r, t))
  const g = Math.round(lerpN(base.g, active.g, t))
  const b = Math.round(lerpN(base.b, active.b, t))
  const a = lerpN(base.a, active.a, t)
  return `rgba(${r},${g},${b},${a.toFixed(3)})`
}

export default function KineticGrid({
  children,
  className = '',
  globalColor = 'default',
  theme = 'dark',
}: KineticGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef<Point>({ x: OFFSCREEN, y: OFFSCREEN })
  const targetMouseRef = useRef<Point>({ x: OFFSCREEN, y: OFFSCREEN })
  const ripplesRef = useRef<Ripple[]>([])
  const rafRef = useRef(0)
  const animateFrameRef = useRef<(now: number) => void>(() => {})
  const sizeRef = useRef({ w: 0, h: 0 })

  const getWarpedPoint = useCallback(
    (
      gx: number,
      gy: number,
      col: number,
      row: number,
      mouse: Point,
      ripples: Ripple[],
      cols: number,
      rows: number,
    ): { pt: Point; proximity: number } => {
      const edgeMargin = 1.5
      const colPin = Math.min(col / edgeMargin, (cols - 1 - col) / edgeMargin, 1)
      const rowPin = Math.min(row / edgeMargin, (rows - 1 - row) / edgeMargin, 1)
      const pinFactor = colPin * colPin * rowPin * rowPin

      const dx = gx - mouse.x
      const dy = gy - mouse.y
      const dist = Math.hypot(dx, dy)
      const proximity = Math.max(0, 1 - dist / INFLUENCE_RADIUS) * pinFactor

      let rx = 0
      let ry = 0
      for (const ripple of ripples) {
        const rdx = gx - ripple.x
        const rdy = gy - ripple.y
        const rdist = Math.hypot(rdx, rdy)
        const waveWidth = 55
        const diff = rdist - ripple.radius
        if (Math.abs(diff) < waveWidth) {
          const strength = (1 - Math.abs(diff) / waveWidth) * ripple.opacity * 18 * pinFactor
          const angle = Math.atan2(rdy, rdx)
          const sign = diff < 0 ? -1 : 1
          rx += Math.cos(angle) * strength * sign * -1
          ry += Math.sin(angle) * strength * sign * -1
        }
      }

      if (dist < INFLUENCE_RADIUS && dist > 0 && pinFactor > 0) {
        const t = dist / INFLUENCE_RADIUS
        const eased = t < 0.01 ? 0 : (1 - t) * (1 - t) * Math.min(1, dist / 60)
        const warpAmt = eased * MAX_WARP * pinFactor
        const angle = Math.atan2(dy, dx)
        return {
          pt: {
            x: gx - Math.cos(angle) * warpAmt + rx,
            y: gy - Math.sin(angle) * warpAmt + ry,
          },
          proximity,
        }
      }

      return { pt: { x: gx + rx, y: gy + ry }, proximity }
    },
    [],
  )

  const draw = useCallback(
    (now: number) => {
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) return

      const { w: width, h: height } = sizeRef.current
      const mouse = mouseRef.current
      const ripples = ripplesRef.current
      const light = theme === 'light'
      const palette = globalColor === 'monochrome'
        ? {
            bg: light ? '#f4f4f4' : '#0f0f0f',
            lineActive: { r: 225, g: 6, b: 0, a: 0.9 },
            nodeActive: { r: 225, g: 6, b: 0, a: 1 },
            glow: '225,6,0',
            ripple: '225,6,0',
            lineBase: light ? { r: 17, g: 17, b: 17, a: 0.24 } : LINE_BASE,
            dot: light ? 'rgba(17,17,17,0.12)' : 'rgba(255,255,255,0.05)',
          }
        : {
            bg: '#161618',
            lineActive: { r: 74, g: 158, b: 255, a: 0.9 },
            nodeActive: { r: 74, g: 158, b: 255, a: 1 },
            glow: '74,158,255',
            ripple: '100,180,255',
            lineBase: LINE_BASE,
            dot: 'rgba(255,255,255,0.05)',
          }

      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = palette.bg
      ctx.fillRect(0, 0, width, height)

      if (light && mouse.x >= 0 && mouse.y >= 0) {
        const halo = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          INFLUENCE_RADIUS,
        )
        halo.addColorStop(0, 'rgba(225,6,0,0.16)')
        halo.addColorStop(0.35, 'rgba(225,6,0,0.08)')
        halo.addColorStop(1, 'rgba(225,6,0,0)')
        ctx.fillStyle = halo
        ctx.fillRect(
          Math.max(0, mouse.x - INFLUENCE_RADIUS),
          Math.max(0, mouse.y - INFLUENCE_RADIUS),
          Math.min(width, INFLUENCE_RADIUS * 2),
          Math.min(height, INFLUENCE_RADIUS * 2),
        )
      }

      ctx.fillStyle = palette.dot
      for (let x = DOT_SPACING / 2; x < width; x += DOT_SPACING) {
        for (let y = DOT_SPACING / 2; y < height; y += DOT_SPACING) {
          ctx.beginPath()
          ctx.arc(x, y, 0.7, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const ripple = ripples[i]
        const age = (now - ripple.born) / 1000
        ripple.radius = Math.max(0, age * 400)
        ripple.opacity = Math.max(0, 1 - age * 1.2)
        if (ripple.opacity <= 0) ripples.splice(i, 1)
      }

      const cols = Math.max(2, Math.ceil(width / CELL_SIZE)) + 1
      const rows = Math.max(2, Math.ceil(height / CELL_SIZE)) + 1
      const cellW = width / (cols - 1)
      const cellH = height / (rows - 1)
      const points: Point[][] = []
      const proximity: number[][] = []

      for (let row = 0; row < rows; row++) {
        points[row] = []
        proximity[row] = []
        for (let col = 0; col < cols; col++) {
          const result = getWarpedPoint(
            col * cellW,
            row * cellH,
            col,
            row,
            mouse,
            ripples,
            cols,
            rows,
          )
          points[row][col] = result.pt
          proximity[row][col] = result.proximity
        }
      }

      const drawSegment = (p1: Point, p2: Point, p1Proximity: number, p2Proximity: number) => {
        const average = (p1Proximity + p2Proximity) / 2
        const t = average ** 0.65
        ctx.beginPath()
        ctx.moveTo(p1.x, p1.y)
        ctx.lineTo(p2.x, p2.y)
        ctx.strokeStyle = lerpColor(palette.lineBase, palette.lineActive, t)
        ctx.lineWidth = lerpN(0.8, 1.5, t)
        ctx.stroke()
      }

      ctx.lineCap = 'butt'
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols - 1; col++) {
          drawSegment(points[row][col], points[row][col + 1], proximity[row][col], proximity[row][col + 1])
        }
      }
      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows - 1; row++) {
          drawSegment(points[row][col], points[row + 1][col], proximity[row][col], proximity[row + 1][col])
        }
      }

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const point = points[row][col]
          const prox = proximity[row][col]
          const t = prox ** 0.65
          const radius = lerpN(NODE_BASE_RADIUS, NODE_ACTIVE_RADIUS, t)

          if (t > 0.3) {
            const glowRadius = radius + lerpN(0, 6, (t - 0.3) / 0.7)
            const gradient = ctx.createRadialGradient(
              point.x,
              point.y,
              radius * 0.5,
              point.x,
              point.y,
              glowRadius,
            )
            gradient.addColorStop(0, `rgba(${palette.glow},${(t * 0.3).toFixed(3)})`)
            gradient.addColorStop(1, `rgba(${palette.glow},0)`)
            ctx.beginPath()
            ctx.arc(point.x, point.y, glowRadius, 0, Math.PI * 2)
            ctx.fillStyle = gradient
            ctx.fill()
          }

          ctx.beginPath()
          ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)
          ctx.fillStyle = lerpColor(
            light ? { r: 17, g: 17, b: 17, a: 0.34 } : { r: 255, g: 255, b: 255, a: 0.2 },
            palette.nodeActive,
            t,
          )
          ctx.fill()
        }
      }

      for (const ripple of ripples) {
        ctx.beginPath()
        ctx.arc(ripple.x, ripple.y, Math.max(0, ripple.radius), 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${palette.ripple},${(ripple.opacity * 0.28).toFixed(3)})`
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    },
    [getWarpedPoint, globalColor, theme],
  )

  const animateFrame = useCallback(
    (now: number) => {
      rafRef.current = 0
      const mouse = mouseRef.current
      const target = targetMouseRef.current
      mouse.x = lerpN(mouse.x, target.x, LERP_SPEED)
      mouse.y = lerpN(mouse.y, target.y, LERP_SPEED)
      draw(now)

      const stillMoving = Math.abs(mouse.x - target.x) > 0.1 || Math.abs(mouse.y - target.y) > 0.1
      if (stillMoving || ripplesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(animateFrameRef.current)
      }
    },
    [draw],
  )

  useEffect(() => {
    animateFrameRef.current = animateFrame
  }, [animateFrame])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const scheduleDraw = () => {
      if (!rafRef.current) rafRef.current = requestAnimationFrame(animateFrame)
    }

    const setSize = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sizeRef.current = { w: width, h: height }
      draw(performance.now())
    }

    const onMouseMove = (event: MouseEvent) => {
      const pointer = { x: event.clientX, y: event.clientY }
      if (mouseRef.current.x === OFFSCREEN) mouseRef.current = pointer
      targetMouseRef.current = pointer
      scheduleDraw()
    }
    const onClick = (event: MouseEvent) => {
      ripplesRef.current.push({
        x: event.clientX,
        y: event.clientY,
        radius: 0,
        opacity: 1,
        born: performance.now(),
      })
      scheduleDraw()
    }
    const onMouseLeave = () => {
      mouseRef.current = { x: OFFSCREEN, y: OFFSCREEN }
      targetMouseRef.current = { x: OFFSCREEN, y: OFFSCREEN }
      scheduleDraw()
    }

    setSize()
    window.addEventListener('resize', setSize)
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!prefersReducedMotion) {
      window.addEventListener('mousemove', onMouseMove, { passive: true })
      window.addEventListener('click', onClick)
      document.addEventListener('mouseleave', onMouseLeave)
    }

    return () => {
      window.removeEventListener('resize', setSize)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('click', onClick)
      document.removeEventListener('mouseleave', onMouseLeave)
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [animateFrame, draw])

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`kinetic-grid__canvas${className ? ` ${className}` : ''}`}
      />
      {children}
    </>
  )
}
