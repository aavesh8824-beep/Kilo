"use client"

import { useEffect, useRef, useState } from "react"

export interface GlobePalette {
  id: string
  mode: "dark" | "light"
  sphereCore: string
  sphereEdge: string
  rimGlow: string
  landDot: string
  gridStroke: string
  arcMain: string
  arcGlow: string
  nodeCore: string
  ringStroke: string
  labelBg: string
  labelText: string
  labelBorder: string
}

// Accurate compact lat/lon outlines for real recognizable continents spinning in 3D
const CONTINENTS: Array<Array<[number, number]>> = [
  // North America
  [[70,-162],[71,-132],[68,-96],[62,-76],[52,-56],[44,-66],[36,-75],[25,-80],[28,-90],[26,-97],[19,-96],[15,-84],[9,-79],[16,-94],[22,-106],[32,-117],[40,-124],[49,-124],[58,-136],[60,-152],[66,-168]],
  // Greenland
  [[60,-44],[68,-53],[78,-68],[83,-32],[76,-19],[66,-35]],
  // South America
  [[11,-74],[10,-62],[4,-51],[-6,-35],[-16,-39],[-24,-43],[-35,-53],[-52,-68],[-54,-73],[-42,-74],[-28,-71],[-14,-76],[-4,-81],[6,-77]],
  // Europe
  [[36,-9],[43,-9],[48,-4],[54,9],[58,6],[66,14],[70,28],[60,30],[52,40],[45,38],[42,27],[38,22],[40,14],[44,8],[41,2],[36,-5]],
  // UK / Ireland
  [[50,-5],[54,-3],[58,-4],[57,1],[52,2],[51,-1]],
  // Africa
  [[35,-6],[36,10],[32,20],[31,32],[21,37],[11,44],[11,51],[0,42],[-12,40],[-26,35],[-34,26],[-34,18],[-22,14],[-6,12],[4,9],[5,-4],[12,-16],[22,-16]],
  // Asia + Middle East + India
  [[36,27],[42,41],[55,40],[68,45],[72,82],[72,126],[66,170],[54,142],[42,135],[35,129],[30,122],[22,114],[10,104],[1,103],[8,99],[16,97],[22,90],[16,81],[8,77],[20,72],[25,62],[26,56],[22,59],[13,45],[20,40],[31,35]],
  // Japan
  [[31,130],[36,136],[43,145],[44,141],[35,134]],
  // Australia
  [[-12,131],[-13,142],[-22,150],[-34,151],[-38,144],[-34,135],[-33,115],[-22,114],[-16,124]],
  // Indonesia / SE Asia islands
  [[5,95],[-1,104],[-6,108],[-8,118],[-4,119],[1,116],[4,109]],
]

const HUBS: Array<{ name: string; action: string; lat: number; lon: number }> = [
  { name: "Austin, US", action: "Lead Captured", lat: 30.2, lon: -97.7 },
  { name: "New York, US", action: "Gmail Drafted", lat: 40.7, lon: -74.0 },
  { name: "London, UK", action: "Scored 92/100", lat: 51.5, lon: -0.1 },
  { name: "Zurich, CH", action: "Proposal Sent", lat: 47.4, lon: 8.5 },
  { name: "Dubai, UAE", action: "WhatsApp Ready", lat: 25.2, lon: 55.3 },
  { name: "Jodhpur, IN", action: "HQ Live Sync", lat: 26.2, lon: 73.0 },
  { name: "Mumbai, IN", action: "Site Scanned", lat: 19.0, lon: 72.8 },
  { name: "Singapore", action: "Follow-Up Sent", lat: 1.3, lon: 103.8 },
  { name: "Tokyo, JP", action: "Call Booked", lat: 35.6, lon: 139.7 },
  { name: "Sydney, AU", action: "Lead Qualified", lat: -33.8, lon: 151.2 },
]

// Live capture pairs (index into HUBS)
const ARCS: Array<[number, number, number]> = [
  [5, 4, 0.0],
  [4, 2, 0.18],
  [2, 1, 0.36],
  [1, 0, 0.52],
  [5, 6, 0.65],
  [6, 7, 0.78],
  [7, 8, 0.12],
  [7, 9, 0.44],
  [3, 4, 0.29],
  [0, 2, 0.88],
  [4, 7, 0.60],
  [2, 3, 0.71],
]

// Point-in-polygon for crisp evenly distributed dot-matrix continents
function pointInPoly(lat: number, lon: number, poly: Array<[number, number]>): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const yi = poly[i][0], xi = poly[i][1]
    const yj = poly[j][0], xj = poly[j][1]
    const intersect = (yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi
    if (intersect) inside = !inside
  }
  return inside
}

// Precompute land dot cloud once (Fibonacci-like balanced spacing across globe)
const LAND_POINTS: Array<{ lat: number; lon: number; s: number }> = (() => {
  const pts: Array<{ lat: number; lon: number; s: number }> = []
  for (let lat = -56; lat <= 80; lat += 4.2) {
    const stepLon = Math.max(4.4, 4.4 / Math.max(0.28, Math.cos((lat * Math.PI) / 180)))
    for (let lon = -178; lon <= 178; lon += stepLon) {
      if (CONTINENTS.some((poly) => pointInPoly(lat, lon, poly))) {
        const s = 0.85 + (((Math.sin(lat * 12.3 + lon * 7.1) + 1) * 0.5) * 0.55)
        pts.push({ lat, lon, s })
      }
    }
  }
  return pts
})()

function latLonToVec3(lat: number, lon: number, rotLon: number, tiltLat: number) {
  const phi = (lat * Math.PI) / 180
  const lam = ((lon + rotLon) * Math.PI) / 180
  const x0 = Math.cos(phi) * Math.sin(lam)
  const y0 = -Math.sin(phi)
  const z0 = Math.cos(phi) * Math.cos(lam)
  const ct = Math.cos(tiltLat)
  const st = Math.sin(tiltLat)
  const y = y0 * ct - z0 * st
  const z = y0 * st + z0 * ct
  return { x: x0, y, z }
}

function slerpPoint(
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number },
  t: number,
  lift: number
) {
  const lx = a.x + (b.x - a.x) * t
  const ly = a.y + (b.y - a.y) * t
  const lz = a.z + (b.z - a.z) * t
  const len = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1
  const h = 1 + Math.sin(Math.PI * t) * lift
  return { x: (lx / len) * h, y: (ly / len) * h, z: (lz / len) * h }
}

export function LiveSalesGlobe({
  palette,
  size = 460,
}: {
  palette: GlobePalette
  size?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const paletteRef = useRef(palette)
  paletteRef.current = palette

  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number; velX: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
    velX: 0,
  })
  const rotRef = useRef({ lon: -42, tilt: 0.24 })
  const [activeTicker, setActiveTicker] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveTicker((prev) => (prev + 1) % HUBS.length)
    }, 2600)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let raf = 0
    let lastTs = performance.now()
    let time = 0

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const cx = size / 2
    const cy = size / 2
    const R = size * 0.365

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000)
      lastTs = now
      time += dt

      const pal = paletteRef.current
      if (!dragRef.current.active) {
        dragRef.current.velX *= 0.94
        rotRef.current.lon += dt * 11.5 + dragRef.current.velX
      }
      const rotLon = rotRef.current.lon
      const tiltLat = rotRef.current.tilt

      ctx.clearRect(0, 0, size, size)

      // 1. Ambient outer atmospheric halo
      const halo = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.48)
      halo.addColorStop(0, pal.rimGlow)
      halo.addColorStop(1, "rgba(0,0,0,0)")
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.48, 0, Math.PI * 2)
      ctx.fill()

      // 2. Sculpted sphere body (3D studio lighting from upper-left)
      const bodyGrad = ctx.createRadialGradient(cx - R * 0.34, cy - R * 0.34, R * 0.08, cx, cy, R * 1.06)
      bodyGrad.addColorStop(0, pal.sphereCore)
      bodyGrad.addColorStop(0.75, pal.sphereEdge)
      bodyGrad.addColorStop(1, pal.mode === "dark" ? "#000000" : "#CBD5E1")
      ctx.fillStyle = bodyGrad
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()

      // Crisp specular outer rim stroke
      ctx.strokeStyle = pal.ringStroke
      ctx.lineWidth = 1.25
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.stroke()

      // 3. Subtle spinning latitude & longitude wireframe arcs
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, R - 0.5, 0, Math.PI * 2)
      ctx.clip()

      ctx.strokeStyle = pal.gridStroke
      ctx.lineWidth = 0.7
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath()
        let started = false
        for (let lon = -180; lon <= 180; lon += 6) {
          const v = latLonToVec3(lat, lon, rotLon, tiltLat)
          if (v.z > 0) {
            const px = cx + v.x * R
            const py = cy + v.y * R
            if (!started) {
              ctx.moveTo(px, py)
              started = true
            } else {
              ctx.lineTo(px, py)
            }
          } else {
            started = false
          }
        }
        ctx.stroke()
      }
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath()
        let started = false
        for (let lat = -84; lat <= 84; lat += 6) {
          const v = latLonToVec3(lat, lon, rotLon, tiltLat)
          if (v.z > 0) {
            const px = cx + v.x * R
            const py = cy + v.y * R
            if (!started) {
              ctx.moveTo(px, py)
              started = true
            } else {
              ctx.lineTo(px, py)
            }
          } else {
            started = false
          }
        }
        ctx.stroke()
      }

      // 4. Dot-matrix real continents (front-facing depth-faded)
      for (let i = 0; i < LAND_POINTS.length; i++) {
        const pt = LAND_POINTS[i]
        const v = latLonToVec3(pt.lat, pt.lon, rotLon, tiltLat)
        if (v.z <= 0.02) continue
        const alpha = 0.25 + v.z * 0.75
        const r = (1.1 + v.z * 0.95) * pt.s * (size / 460)
        ctx.globalAlpha = alpha
        ctx.fillStyle = pal.landDot
        ctx.beginPath()
        ctx.arc(cx + v.x * R, cy + v.y * R, r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.restore()

      // 5. Sweeping orbital precision rings tilted around the spinning Earth
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(-0.26 + Math.sin(time * 0.4) * 0.04)
      ctx.strokeStyle = pal.ringStroke
      ctx.lineWidth = 1.15
      ctx.beginPath()
      ctx.ellipse(0, 0, R * 1.29, R * 0.34, 0, 0, Math.PI * 2)
      ctx.stroke()

      // Orbiting AI satellite pulse traveling along the ring
      const satAngle = time * 0.72
      const sx = Math.cos(satAngle) * R * 1.29
      const sy = Math.sin(satAngle) * R * 0.34
      ctx.fillStyle = pal.nodeCore
      ctx.shadowColor = pal.arcGlow
      ctx.shadowBlur = 14
      ctx.beginPath()
      ctx.arc(sx, sy, 3.6, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0

      // Counter orbital hairline ring
      ctx.rotate(0.54)
      ctx.setLineDash([4, 6])
      ctx.lineWidth = 0.9
      ctx.globalAlpha = 0.65
      ctx.beginPath()
      ctx.ellipse(0, 0, R * 1.22, R * 0.28, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.globalAlpha = 1
      ctx.restore()

      // 6. Real-time 3D great-circle lead capture arcs + traveling signal comets
      for (let i = 0; i < ARCS.length; i++) {
        const [fromIdx, toIdx, phaseOffset] = ARCS[i]
        const h1 = HUBS[fromIdx]
        const h2 = HUBS[toIdx]
        const v1 = latLonToVec3(h1.lat, h1.lon, rotLon, tiltLat)
        const v2 = latLonToVec3(h2.lat, h2.lon, rotLon, tiltLat)
        if (v1.z < -0.15 && v2.z < -0.15) continue

        const steps = 28
        const lift = 0.26 + (i % 3) * 0.08
        ctx.beginPath()
        for (let s = 0; s <= steps; s++) {
          const p = slerpPoint(v1, v2, s / steps, lift)
          const px = cx + p.x * R
          const py = cy + p.y * R
          if (s === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.strokeStyle = pal.arcMain
        ctx.globalAlpha = Math.max(0.14, Math.min(0.65, (v1.z + v2.z + 1) * 0.34))
        ctx.lineWidth = 1.25
        ctx.stroke()

        // Traveling luminous lead packet along the arc
        const t = (time * 0.34 + phaseOffset) % 1
        const head = slerpPoint(v1, v2, t, lift)
        const tail = slerpPoint(v1, v2, Math.max(0, t - 0.14), lift)
        if (head.z > -0.1) {
          const hx = cx + head.x * R
          const hy = cy + head.y * R
          const tx = cx + tail.x * R
          const ty = cy + tail.y * R
          const seg = ctx.createLinearGradient(tx, ty, hx, hy)
          seg.addColorStop(0, "rgba(0,0,0,0)")
          seg.addColorStop(1, pal.nodeCore)
          ctx.globalAlpha = 0.95
          ctx.strokeStyle = seg
          ctx.lineWidth = 2.6
          ctx.beginPath()
          ctx.moveTo(tx, ty)
          ctx.lineTo(hx, hy)
          ctx.stroke()

          ctx.fillStyle = pal.nodeCore
          ctx.shadowColor = pal.arcGlow
          ctx.shadowBlur = 12
          ctx.beginPath()
          ctx.arc(hx, hy, 2.8, 0, Math.PI * 2)
          ctx.fill()
          ctx.shadowBlur = 0
        }
        ctx.globalAlpha = 1
      }

      // 7. Pulsing city beacons + live lead-captured shockwave rings
      for (let i = 0; i < HUBS.length; i++) {
        const hub = HUBS[i]
        const v = latLonToVec3(hub.lat, hub.lon, rotLon, tiltLat)
        if (v.z <= 0.04) continue
        const px = cx + v.x * R
        const py = cy + v.y * R
        const pulse = (time * 0.85 + i * 0.31) % 1
        const alpha = (1 - pulse) * (0.35 + v.z * 0.65)

        // Shockwave ping ring
        ctx.strokeStyle = pal.arcMain
        ctx.globalAlpha = alpha * 0.9
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.arc(px, py, 4 + pulse * 16, 0, Math.PI * 2)
        ctx.stroke()

        // Beacon core dot
        ctx.globalAlpha = 0.45 + v.z * 0.55
        ctx.fillStyle = pal.nodeCore
        ctx.shadowColor = pal.arcGlow
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.arc(px, py, i === 5 ? 4.2 : 2.9, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0

        // Crisp subtle city tag on front-most featured hubs
        if (v.z > 0.62 && (i === 0 || i === 2 || i === 4 || i === 5 || i === 7 || i === 8)) {
          ctx.font = `600 9.5px "JetBrains Mono", monospace`
          const txt = hub.name.split(",")[0].toUpperCase()
          const tw = ctx.measureText(txt).width
          ctx.globalAlpha = Math.min(0.95, (v.z - 0.58) * 2.4)
          ctx.fillStyle = pal.labelBg
          ctx.strokeStyle = pal.labelBorder
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.roundRect(px + 7, py - 8, tw + 10, 15, 7)
          ctx.fill()
          ctx.stroke()
          ctx.fillStyle = pal.labelText
          ctx.fillText(txt, px + 12, py + 2.5)
        }
        ctx.globalAlpha = 1
      }

      raf = window.requestAnimationFrame(draw)
    }

    raf = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(raf)
  }, [size])

  const liveEvent = HUBS[activeTicker]

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          dragRef.current.active = true
          dragRef.current.lastX = e.clientX
          dragRef.current.lastY = e.clientY
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return
          const dx = e.clientX - dragRef.current.lastX
          const dy = e.clientY - dragRef.current.lastY
          rotRef.current.lon += dx * 0.45
          rotRef.current.tilt = Math.max(-0.55, Math.min(0.55, rotRef.current.tilt - dy * 0.006))
          dragRef.current.velX = dx * 0.25
          dragRef.current.lastX = e.clientX
          dragRef.current.lastY = e.clientY
        }}
        onPointerUp={() => {
          dragRef.current.active = false
        }}
        onPointerCancel={() => {
          dragRef.current.active = false
        }}
        style={{ width: "100%", maxWidth: `${size}px`, aspectRatio: "1 / 1" }}
        className="cursor-grab active:cursor-grabbing touch-pan-y"
        aria-label="Interactive rotating 3D Earth showing simulated live AI lead captures worldwide"
      />

      {/* Crisp live simulated lead-capture toast pill directly beneath spinning globe */}
      <div
        className="mt-1 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 backdrop-blur-xl text-[10.5px] font-mono-tech transition-colors duration-500"
        style={{
          backgroundColor: palette.labelBg,
          border: `1px solid ${palette.labelBorder}`,
          color: palette.labelText,
        }}
      >
        <span
          className="h-2 w-2 rounded-full animate-pulse shrink-0"
          style={{ backgroundColor: palette.arcMain }}
        />
        <span className="font-semibold">{liveEvent.name}</span>
        <span className="opacity-55">·</span>
        <span style={{ color: palette.arcMain }}>{liveEvent.action}</span>
        <span className="opacity-45 text-[9px] uppercase tracking-wider hidden sm:inline">
          · Demo
        </span>
      </div>
    </div>
  )
}
