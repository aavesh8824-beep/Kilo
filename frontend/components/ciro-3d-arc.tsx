"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { Canvas, useFrame } from "@react-three/fiber"

export interface ArcAgent3D {
  id: string
  code: string
  name: string
  label: string
  metric: string
  metricLabel: string
  accent: string
  glow: string
}

/**
 * Generates a crisp 1024x1024 procedural wrapped cylinder label texture
 * so each 3D metallic capsule looks like an award-winning physical CIRO ENERGY can.
 */
function makeCanTexture(agent: ArcAgent3D): THREE.CanvasTexture {
  const c = document.createElement("canvas")
  c.width = 1024
  c.height = 1024
  const ctx = c.getContext("2d")
  if (!ctx) return new THREE.CanvasTexture(c)

  // Deep brushed anodized metallic gradient
  const grad = ctx.createLinearGradient(0, 0, 1024, 1024)
  grad.addColorStop(0, "#101014")
  grad.addColorStop(0.28, "#1F2026")
  grad.addColorStop(0.5, agent.accent + "55")
  grad.addColorStop(0.72, "#191A20")
  grad.addColorStop(1, "#09090C")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1024, 1024)

  // Vertical brushed metal sheen lines
  for (let x = 0; x < 1024; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)"
    ctx.fillRect(x, 0, 2, 1024)
  }

  // Top & Bottom metallic trim bands
  ctx.fillStyle = agent.accent
  ctx.fillRect(0, 82, 1024, 12)
  ctx.fillRect(0, 930, 1024, 12)

  // Subtle geometric grid band across the middle
  ctx.strokeStyle = "rgba(255,255,255,0.08)"
  ctx.lineWidth = 2
  for (let y = 140; y < 900; y += 64) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(1024, y)
    ctx.stroke()
  }

  // Render crisp centered label on front face (cx=512) sized tightly inside front curve!
  const drawFace = (cx: number) => {
    // Accent pill ring
    ctx.fillStyle = agent.accent
    ctx.beginPath()
    ctx.roundRect(cx - 102, 186, 204, 56, 28)
    ctx.fill()

    ctx.fillStyle = "#FFFFFF"
    ctx.font = "800 26px Arial, sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(`REVPILOT · ${agent.code}`, cx, 214)

    // Giant metric (tight fit inside front curve)
    ctx.fillStyle = "#FFFFFF"
    ctx.font = "italic 900 132px Arial, sans-serif"
    ctx.fillText(agent.metric, cx, 430, 310)

    // Metric label on crisp dark capsule so it pops 10:1 against EVERY accent color!
    ctx.fillStyle = "rgba(0,0,0,0.52)"
    ctx.beginPath()
    ctx.roundRect(cx - 122, 520, 244, 46, 23)
    ctx.fill()
    ctx.fillStyle = "#FFFFFF"
    ctx.font = "700 24px Arial, sans-serif"
    ctx.fillText(agent.metricLabel.toUpperCase(), cx, 543, 220)

    // Divider line
    ctx.fillStyle = "rgba(255,255,255,0.45)"
    ctx.fillRect(cx - 115, 608, 230, 3)

    // Bold italic agent name with maxWidth clamp so AI LINKEDIN / AI WHATSAPP never clip!
    ctx.fillStyle = "#FFFFFF"
    ctx.font = "italic 900 54px Arial, sans-serif"
    ctx.fillText(agent.name.toUpperCase(), cx, 692, 290)

    // Edition subtitle
    ctx.fillStyle = "rgba(255,255,255,0.88)"
    ctx.font = "700 22px Arial, sans-serif"
    ctx.fillText(agent.label, cx, 764, 280)
  }

  drawFace(512)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function AgentCylinder({
  agent,
  index,
  activeIndex,
  total,
  onSelect,
}: {
  agent: ArcAgent3D
  index: number
  activeIndex: number
  total: number
  onSelect: (idx: number) => void
}) {
  const groupRef = useRef<THREE.Group>(null)
  const spinRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  const tex = useMemo(() => makeCanTexture(agent), [agent])
  useEffect(() => () => tex.dispose(), [tex])

  // Shortest signed circular arc offset (-3 .. +3)
  let offset = index - activeIndex
  if (offset > total / 2) offset -= total
  if (offset < -total / 2) offset += total
  const abs = Math.abs(offset)
  const isCenter = offset === 0

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const g = groupRef.current
    const m = spinRef.current
    if (!g || !m) return

    const t = state.clock.elapsedTime
    const targetX = offset * 2.15
    const targetZ = -abs * 1.45 - (abs > 1 ? 0.5 : 0)
    const targetY = (isCenter ? 0.14 + Math.sin(t * 2.0) * 0.12 : -abs * 0.08) + (hovered ? 0.12 : 0)
    const targetScale = isCenter ? 1.12 : abs === 1 ? 0.86 : abs === 2 ? 0.68 : 0.52
    const targetTiltZ = -offset * 0.05

    g.position.x = THREE.MathUtils.lerp(g.position.x, targetX, dt * 6.5)
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, dt * 6.5)
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetZ, dt * 6.5)
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, dt * 6.5))
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, targetTiltZ, dt * 6.5)

    // Smooth continuous showcase rotation — +Math.PI aligns canvas x=512 (front face) straight toward +Z camera!
    if (isCenter) {
      m.rotation.y = Math.PI + Math.sin(t * 0.9) * 0.28
    } else {
      m.rotation.y = THREE.MathUtils.lerp(m.rotation.y, Math.PI - offset * 0.26, dt * 5.0)
    }
  })

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(index)
      }}
      onPointerOver={() => {
        setHovered(true)
        document.body.style.cursor = "pointer"
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = "auto"
      }}
    >
      {/* Main Glossy Metallic Capsule Body (Bright crisp emissiveMap label + clearcoat sheen!) */}
      <mesh ref={spinRef} castShadow receiveShadow rotation={[0, Math.PI, 0]}>
        <cylinderGeometry args={[0.84, 0.84, 2.58, 64, 1, false]} />
        <meshPhysicalMaterial
          map={tex}
          emissiveMap={tex}
          emissive="#FFFFFF"
          emissiveIntensity={isCenter ? 0.82 : 0.48}
          metalness={0.32}
          roughness={0.22}
          clearcoat={1.0}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Chrome Top Cap Bevel */}
      <mesh position={[0, 1.31, 0]}>
        <cylinderGeometry args={[0.78, 0.85, 0.09, 48]} />
        <meshStandardMaterial color="#E4E4E7" metalness={0.96} roughness={0.12} />
      </mesh>

      {/* Chrome Bottom Cap Bevel */}
      <mesh position={[0, -1.31, 0]}>
        <cylinderGeometry args={[0.85, 0.78, 0.09, 48]} />
        <meshStandardMaterial color="#D4D4D8" metalness={0.96} roughness={0.14} />
      </mesh>

      {/* Subtle Glowing Accent Ring on Active Cylinder */}
      {isCenter && (
        <mesh position={[0, -1.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.88, 0.028, 16, 64]} />
          <meshBasicMaterial color={agent.accent} />
        </mesh>
      )}
    </group>
  )
}

function PedestalsAndHalo({ accent }: { accent: string }) {
  const ringRef = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += Math.min(delta, 0.05) * 0.25
    }
  })

  return (
    <group>
      {/* Dynamic Colored Studio Point Light illuminating cans & floor */}
      <pointLight position={[0, 0.8, 3.8]} intensity={3.2} color={accent} distance={14} />
      <pointLight position={[-4.5, 2.2, 2.5]} intensity={1.8} color="#FFFFFF" distance={14} />
      <pointLight position={[4.5, -1.2, 2.8]} intensity={1.6} color="#93C5FD" distance={14} />

      {/* Upper Brushed-Metal Pedestal Puck */}
      <mesh position={[0, 2.02, 0]}>
        <cylinderGeometry args={[1.08, 1.15, 0.16, 64]} />
        <meshStandardMaterial color="#27272A" metalness={0.92} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.94, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.025, 16, 64]} />
        <meshBasicMaterial color={accent} />
      </mesh>

      {/* Lower Brushed-Metal Pedestal Puck */}
      <mesh position={[0, -1.92, 0]}>
        <cylinderGeometry args={[1.28, 1.38, 0.2, 64]} />
        <meshStandardMaterial color="#18181B" metalness={0.94} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.28, 0.032, 16, 64]} />
        <meshBasicMaterial color={accent} />
      </mesh>

      {/* Slow Tilted Orbital Chrome Halo Behind Center Can */}
      <mesh ref={ringRef} position={[0, 0.05, -0.8]} rotation={[0.45, -0.25, 0]}>
        <torusGeometry args={[2.15, 0.018, 16, 96]} />
        <meshStandardMaterial color={accent} metalness={0.9} roughness={0.15} emissive={accent} emissiveIntensity={0.4} />
      </mesh>
    </group>
  )
}

export function Ciro3DArc({
  agents,
  activeIndex,
  onSelect,
}: {
  agents: ArcAgent3D[]
  activeIndex: number
  onSelect: (idx: number) => void
}) {
  const [webglOk, setWebglOk] = useState(true)
  const active = agents[activeIndex]

  if (!webglOk) {
    return (
      <div className="h-[340px] flex items-center justify-center rounded-3xl border border-white/15 bg-black/50 text-sm text-zinc-300">
        {active.name} · {active.metric} {active.metricLabel}
      </div>
    )
  }

  return (
    <div className="relative w-full h-[360px] sm:h-[430px] touch-pan-y">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.2, 7.6], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", () => setWebglOk(false), false)
        }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[0, 6, 5]} intensity={2.2} color="#FFFFFF" />
        <directionalLight position={[0, -5, 3]} intensity={0.9} color={active.accent} />

        <PedestalsAndHalo accent={active.accent} />

        {agents.map((agent, i) => (
          <AgentCylinder
            key={agent.id}
            agent={agent}
            index={i}
            activeIndex={activeIndex}
            total={agents.length}
            onSelect={onSelect}
          />
        ))}
      </Canvas>
    </div>
  )
}
