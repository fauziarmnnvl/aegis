import { useMemo, useEffect, useState } from 'react'

type FieldState = 'ambient' | 'active' | 'resolved'

interface AegisFieldProps {
  state?: FieldState
  variant?: 'ambient' | 'discovery' | 'signal'
  density?: number
  className?: string
  width?: number | string
  height?: number | string
  activeIndex?: number
  seed?: number
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return reduced
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

function oscPath(w: number, h: number, seed: number, density: number, axis: 'x' | 'y' = 'x'): string {
  const pts: [number, number][] = []
  const along = axis === 'x' ? w : h
  const perp = axis === 'x' ? h : w
  const step = Math.max(30, Math.floor(along / density))
  for (let t = -step; t < along + step; t += step) {
    const x = axis === 'x' ? t : perp / 2 + Math.sin((t + seed) * 0.008) * perp * 0.2 + Math.sin((t + seed * 2) * 0.014) * perp * 0.1
    const y = axis === 'y' ? t : perp / 2 + Math.sin((t + seed) * 0.007) * perp * 0.28 + Math.sin((t + seed * 3) * 0.0045) * perp * 0.16
    pts.push([x, y])
  }
  if (pts.length < 2) return ''
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    d += ` Q ${(x0 + x1) / 2} ${(y0 + y1) / 2} ${x1} ${y1}`
  }
  return d
}

function convergePath(w: number, h: number, seed: number, cx: number, cy: number, spread: number): string {
  const pts: [number, number][] = []
  const steps = 14
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const x = t * w * 1.1 - w * 0.05
    const y = cy + Math.sin((x + seed) * 0.01 + t * 2.5) * spread * (1 - t * 0.5) + Math.sin(t * 7) * spread * 0.1 * (1 - t * 0.5)
    pts.push([x, y])
  }
  if (pts.length < 2) return ''
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    d += ` Q ${(x0 + x1) / 2} ${(y0 + y1) / 2} ${x1} ${y1}`
  }
  return d
}

function displacementPath(w: number, h: number, seed: number): string {
  const pts: [number, number][] = []
  for (let x = 0; x <= w; x += 20) {
    const y = h / 2 + Math.sin((x + seed) * 0.12) * 12 + Math.sin((x + seed * 2) * 0.035) * 8
    pts.push([x + Math.sin((x + seed) * 0.06) * 4, y])
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    d += ` Q ${(x0 + x1) / 2} ${(y0 + y1) / 2} ${x1} ${y1}`
  }
  return d
}

function flowPath(w: number, h: number, seed: number): string {
  const pts: [number, number][] = []
  for (let x = 0; x <= w; x += 15) {
    const y = h / 2 + Math.sin((x + seed) * 0.02) * h * 0.15 + Math.sin((x + seed * 3) * 0.008) * h * 0.1
    pts.push([x, y])
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    d += ` Q ${(x0 + x1) / 2} ${(y0 + y1) / 2} ${x1} ${y1}`
  }
  return d
}

function shiftPath(w: number, h: number, seed: number, layer: number): string {
  const pts: [number, number][] = []
  const offset = layer * 12
  for (let x = 0; x <= w; x += 18) {
    const y = h / 2 + Math.sin((x + seed) * 0.009 + offset * 0.5) * (h * 0.12 + layer * 4) + Math.sin((x + seed * 2) * 0.006) * 10
    pts.push([x + offset * 0.3, y])
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    d += ` Q ${(x0 + x1) / 2} ${(y0 + y1) / 2} ${x1} ${y1}`
  }
  return d
}

function driftPath(w: number, h: number, seed: number): string {
  const pts: [number, number][] = []
  const centerX = w * 0.6
  for (let x = 0; x <= w; x += 16) {
    const dist = Math.abs(x - centerX) / (w * 0.5)
    const amp = Math.max(0, 1 - dist) * h * 0.25
    const y = h / 2 + Math.sin((x + seed) * 0.04) * amp + Math.sin((x + seed * 2) * 0.015) * 8
    pts.push([x, y])
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    d += ` Q ${(x0 + x1) / 2} ${(y0 + y1) / 2} ${x1} ${y1}`
  }
  return d
}

function risePath(w: number, h: number, seed: number): string {
  const pts: [number, number][] = []
  const centerX = w * 0.5
  for (let y = h; y >= 0; y -= 14) {
    const dist = Math.abs(y - h * 0.3) / (h * 0.7)
    const amp = Math.max(0, 1 - dist * 0.6) * 40
    const x = centerX + Math.sin((y + seed) * 0.05) * amp + Math.sin((y + seed * 2) * 0.012) * 15
    pts.push([x, y])
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    d += ` Q ${(x0 + x1) / 2} ${(y0 + y1) / 2} ${x1} ${y1}`
  }
  return d
}

function ringPath(cx: number, cy: number, r: number): string {
  return `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy}`
}

const orange = '#F43A09'
const navy = '#1A1A2E'

const AegisField = ({
  state = 'ambient',
  variant = 'ambient',
  density = 6,
  className = '',
  width: wProp = '100%',
  height: hProp = 400,
  activeIndex = 0,
  seed = 42,
}: AegisFieldProps) => {
  const reduced = useReducedMotion()
  const w = typeof wProp === 'number' ? wProp : 800
  const h = typeof hProp === 'number' ? hProp : 400

  const baseOpacity = state === 'ambient' ? 0.4 : state === 'active' ? 0.55 : 0.65

  const content = useMemo(() => {
    const elements: JSX.Element[] = []
    let key = 0
    const midX = w / 2
    const midY = h / 2
    const thirdX = w / 3
    const twoThirdX = w * 2 / 3
    const rng = mulberry32(seed + activeIndex * 9973)

    if (variant === 'ambient') {
      const count = Math.max(3, density - 1)
      for (let i = 0; i < count; i++) {
        elements.push(
          <path key={key++} d={oscPath(w, h, seed + i * 137, count + i, 'x')}
            fill="none" stroke={navy} strokeWidth={0.6}
            opacity={0.2 - i * 0.015}
          />
        )
      }
      if (state === 'active' && !reduced) {
        elements.push(
          <path key={key++}
            d={`M ${w * 0.1} ${h * 0.7} Q ${w * 0.3} ${h * 0.3} ${w * 0.5} ${h * 0.5} T ${w * 0.9} ${h * 0.4}`}
            fill="none" stroke={orange} strokeWidth={1.2} strokeDasharray="4 6" opacity={0.5}
          >
            <animate attributeName="stroke-dashoffset" from="0" to="20" dur="2s" repeatCount="indefinite" />
          </path>
        )
      }
      return elements
    }

    // ═══ discovery (Hero) ══════════════════════════════════
    if (variant === 'discovery') {
      const focalX = twoThirdX + 20
      const focalY = midY - 5
      const driftClass = reduced ? '' : 'animate-contour-drift'
      const driftClass2 = reduced ? '' : 'animate-contour-drift-2'
      const driftClass3 = reduced ? '' : 'animate-contour-drift-3'

      // ── Layer 1: Contour drift (very slow ambient paths) ──
      for (let i = 0; i < density; i++) {
        const cls = i === 0 ? driftClass2 : i === density - 1 ? driftClass3 : i === 1 ? driftClass : ''
        elements.push(
          <g key={key++} className={cls}>
            <path d={oscPath(w, h, seed + i * 137, density + i, 'x')}
              fill="none" stroke={i === density - 1 ? orange : navy}
              strokeWidth={i === density - 1 ? 1.2 : 0.55}
              opacity={i === density - 1 ? 0.3 : 0.16 - i * 0.01}
            />
          </g>
        )
      }
      // Vertical measurement paths
      elements.push(
        <g key={key++} className={driftClass}>
          <path d={oscPath(w, h, seed + 999, 5, 'y')}
            fill="none" stroke={navy} strokeWidth={0.5} opacity={0.1}
          />
        </g>
      )
      elements.push(
        <g key={key++} className={driftClass3}>
          <path d={oscPath(w, h, seed + 777, 4, 'y')}
            fill="none" stroke={navy} strokeWidth={0.35} opacity={0.06}
          />
        </g>
      )
      // Converging focal paths
      for (let i = 0; i < 3; i++) {
        const cls = i === 0 ? driftClass : i === 1 ? driftClass2 : ''
        elements.push(
          <g key={key++} className={cls}>
            <path d={convergePath(w * 0.5, h, seed + i * 73, twoThirdX + 20, midY - 5, 25 + i * 5)}
              fill="none" stroke={i === 1 ? orange : navy} strokeWidth={i === 1 ? 0.8 : 0.45}
              opacity={0.12 - i * 0.02}
            />
          </g>
        )
      }

      // ── Layer 2: Active signal path with traveling pulse ──
      if (!reduced) {
        elements.push(
          <g key={key++}>
            {/* Static orange path */}
            <path d={convergePath(w * 0.5, h, seed + 73, focalX, focalY, 30)}
              fill="none" stroke={orange} strokeWidth={0.8} opacity={0.2}
            />
            {/* Traveling pulse dot — long dash-array with offset animation */}
            <path d={convergePath(w * 0.5, h, seed + 73, focalX, focalY, 30)}
              fill="none" stroke={orange} strokeWidth={1.5}
              strokeDasharray="4 400"
              opacity={0.5}
              className="animate-signal-path"
            />
          </g>
        )
      }

      // ── Layer 3: Signal nodes with subtle pulse ──
      for (let i = 0; i < 14; i++) {
        const dist = rng() * w * 0.35
        const angle = rng() * Math.PI * 2
        const cx = focalX + Math.cos(angle) * dist
        const cy = focalY + Math.sin(angle) * (dist * 0.5)
        const isNear = dist < w * 0.12
        const r = isNear ? rng() * 3 + 1.5 : rng() * 2 + 0.8
        const isAccent = isNear && rng() > 0.6
        const pulseClass = !reduced && i % 3 === 0 ? 'animate-node-pulse' : i % 3 === 1 ? 'animate-node-pulse-2' : 'animate-node-pulse-3'
        elements.push(
          <g key={key++} className={reduced ? '' : pulseClass}>
            <circle cx={cx} cy={cy} r={r}
              fill={isAccent ? orange : navy} opacity={isAccent ? 0.45 : 0.1 + rng() * 0.15}
            />
          </g>
        )
      }

      // Focal cluster nodes
      elements.push(
        <circle key={key++} cx={focalX + 5} cy={focalY - 8} r={4} fill={orange} opacity={0.5} />
      )
      elements.push(
        <circle key={key++} cx={focalX - 15} cy={focalY + 12} r={2.5} fill={orange} opacity={0.35} />
      )
      elements.push(
        <circle key={key++} cx={focalX + 25} cy={focalY + 5} r={2} fill={navy} opacity={0.2} />
      )

      // ── Layer 4: Focal ring breathing ──
      const ringClass = reduced ? '' : 'animate-ring-breathe'
      const ringClass2 = reduced ? '' : 'animate-ring-breathe-2'
      for (let i = 0; i < 2; i++) {
        const r = (i + 1) * 18
        elements.push(
          <g key={key++} className={i === 0 ? ringClass : ringClass2}>
            <circle cx={focalX + 5} cy={focalY - 8} r={r}
              fill="none" stroke={orange} strokeWidth={0.35} opacity={0.1 - i * 0.03}
            />
          </g>
        )
      }

      // Measurement marks
      for (let i = 0; i < 6; i++) {
        const y = h * 0.08 + i * h * 0.168
        const len = i % 2 === 0 ? 8 : 5
        elements.push(
          <path key={key++} d={`M ${w - 14} ${y} L ${w - 14 + len} ${y}`}
            fill="none" stroke={navy} strokeWidth={0.4} opacity={0.08}
          />
        )
      }
      for (let i = 0; i < 3; i++) {
        const x = w * 0.05 + i * w * 0.45
        elements.push(
          <path key={key++} d={`M ${x} ${h - 14} L ${x} ${h - 9}`}
            fill="none" stroke={navy} strokeWidth={0.4} opacity={0.08}
          />
        )
      }

      // Anchor points
      const anchors = [
        [twoThirdX + 15, midY - 5],
        [twoThirdX + 45, midY - 25],
        [twoThirdX - 10, midY + 20],
        [twoThirdX + 30, midY + 35],
      ]
      for (const [ax, ay] of anchors) {
        const s = 3
        elements.push(
          <path key={key++} d={`M ${ax - s} ${ay} L ${ax + s} ${ay} M ${ax} ${ay - s} L ${ax} ${ay + s}`}
            fill="none" stroke={navy} strokeWidth={0.35} opacity={0.12}
          />
        )
      }

      // Micro-label indicator dots
      const labelAnchors = [
        [w * 0.72, h * 0.15], [w * 0.8, h * 0.32], [w * 0.68, h * 0.7], [w * 0.78, h * 0.85],
      ]
      for (const [lx, ly] of labelAnchors) {
        elements.push(
          <circle key={key++} cx={lx} cy={ly} r={1.5} fill={navy} opacity={0.15} />
        )
        elements.push(
          <path key={key++} d={`M ${lx} ${ly} L ${lx + (lx < w / 2 ? 12 : -8)} ${ly}`}
            fill="none" stroke={navy} strokeWidth={0.3} opacity={0.06}
          />
        )
      }

      return elements
    }

    // ═══ signal (Risk Signals) ═══════════════════════════
    if (variant === 'signal') {
      const offset = activeIndex * 73

      for (let i = 0; i < density; i++) {
        elements.push(
          <path key={key++} d={oscPath(w, h, seed + i * 137 + offset, density + 2, 'x')}
            fill="none" stroke={navy} strokeWidth={0.55}
            opacity={0.18 - i * 0.015}
          />
        )
      }

      const idx = activeIndex % 5
      if (idx === 0) {
        elements.push(
          <path key={key++} d={displacementPath(w, h, seed)}
            fill="none" stroke={orange} strokeWidth={0.7} opacity={0.2}
          />
        )
        elements.push(
          <path key={key++} d={displacementPath(w, h, seed + 50)}
            fill="none" stroke={navy} strokeWidth={0.4} opacity={0.12}
          />
        )
      } else if (idx === 1) {
        for (let i = 0; i < 3; i++) {
          elements.push(
            <path key={key++} d={flowPath(w, h, seed + i * 100)}
              fill="none" stroke={i === 1 ? orange : navy} strokeWidth={0.6}
              opacity={0.15 - i * 0.03}
            />
          )
        }
      } else if (idx === 2) {
        for (let i = 0; i < 4; i++) {
          elements.push(
            <path key={key++} d={shiftPath(w, h, seed + i * 50, i)}
              fill="none" stroke={i === 2 ? orange : navy} strokeWidth={0.5}
              opacity={0.15 - i * 0.02}
            />
          )
        }
      } else if (idx === 3) {
        elements.push(
          <path key={key++} d={driftPath(w, h, seed)}
            fill="none" stroke={orange} strokeWidth={0.6} opacity={0.18}
          />
        )
        elements.push(
          <path key={key++} d={driftPath(w, h, seed + 50)}
            fill="none" stroke={navy} strokeWidth={0.4} opacity={0.1}
          />
        )
      } else if (idx === 4) {
        for (let i = 0; i < 3; i++) {
          elements.push(
            <path key={key++} d={risePath(w, h, seed + i * 70)}
              fill="none" stroke={i === 1 ? orange : navy} strokeWidth={0.6}
              opacity={0.16 - i * 0.03}
            />
          )
        }
      }

      const clusterX = w * 0.15 + idx * w * 0.17
      const clusterY = midY + Math.sin(idx * 1.5) * 20
      for (let i = 0; i < 10; i++) {
        const dist = rng() * w * 0.12
        const angle = rng() * Math.PI * 2
        const cx = clusterX + Math.cos(angle) * dist
        const cy = clusterY + Math.sin(angle) * (dist * 0.6)
        const r = rng() * 2.5 + 1
        elements.push(
          <circle key={key++} cx={cx} cy={cy} r={r}
            fill={navy} opacity={0.08 + rng() * 0.12}
          />
        )
      }
      elements.push(
        <circle key={key++} cx={clusterX} cy={clusterY} r={4}
          fill={orange} opacity={0.45}
        />
      )
      elements.push(
        <circle key={key++} cx={clusterX + 10} cy={clusterY - 8} r={2.5}
          fill={navy} opacity={0.15}
        />
      )
      elements.push(
        <path key={key++} d={`M ${clusterX - 4} ${clusterY} L ${clusterX + 4} ${clusterY} M ${clusterX} ${clusterY - 4} L ${clusterX} ${clusterY + 4}`}
          fill="none" stroke={navy} strokeWidth={0.35} opacity={0.15}
        />
      )
      elements.push(
        <path key={key++} d={ringPath(clusterX, clusterY, 20)}
          fill="none" stroke={orange} strokeWidth={0.3} opacity={0.1}
        />
      )
      const my = h * 0.15 + idx * h * 0.17
      elements.push(
        <path key={key++} d={`M ${w - 10} ${my} L ${w - 6} ${my}`}
          fill="none" stroke={navy} strokeWidth={0.4} opacity={0.08}
        />
      )

      return elements
    }

    return elements
  }, [w, h, state, variant, density, activeIndex, seed, reduced])

  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden ${className}`}>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        style={{ opacity: baseOpacity }}
      >
        <defs>
          <linearGradient id="fieldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F43A09" stopOpacity="0.08" />
            <stop offset="50%" stopColor="#FFB766" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#68D388" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        <rect width={w} height={h} fill="url(#fieldGrad)" />
        {content}
      </svg>
    </div>
  )
}

export default AegisField
