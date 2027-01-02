"use client"

import { useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { Canvas, useFrame } from "@react-three/fiber"

/**
 * Original 60fps WebGL 3D "Revenue Neural Core" for RevPilot:
 * - Sculpted dark brushed-titanium geodesic core
 * - 3 counter-rotating architectural sapphire/emerald orbital rings
 * - 20 glowing autonomous AI agent nodes orbiting along real Fibonacci 3D paths
 * - Smooth mouse-reactive camera tilt — zero external assets, zero credits!
 */
function NeuralCoreScene() {
  const rootRef = useRef<THREE.Group>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const wireRef = useRef<THREE.Mesh>(null)
  const r1Ref = useRef<THREE.Mesh>(null)
  const r2Ref = useRef<THREE.Mesh>(null)
  const r3Ref = useRef<THREE.Mesh>(null)
  const nodesRef = useRef<THREE.Group>(null)

  // Generate 20 deterministic Fibonacci sphere positions for the 20 AI Agents
  const nodes = useMemo(() => {
    const arr: Array<{ pos: [number, number, number]; emerald: boolean; size: number }> = []
    const n = 20
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2
      const radiusAtY = Math.sqrt(1 - y * y)
      const theta = goldenAngle * i
      const dist = 2.25 + (i % 3) * 0.24
      arr.push({
        pos: [
          Math.cos(theta) * radiusAtY * dist,
          y * dist * 0.85,
          Math.sin(theta) * radiusAtY * dist,
        ],
        emerald: i % 3 === 0,
        size: i % 5 === 0 ? 0.11 : 0.075,
      })
    }
    return arr
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const { x: mx, y: my } = state.pointer

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, mx * 0.42 + t * 0.08, dt * 3.0)
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, -my * 0.28, dt * 3.0)
    }
    if (coreRef.current) {
      coreRef.current.rotation.y -= dt * 0.22
      coreRef.current.rotation.x += dt * 0.12
      const s = 1 + Math.sin(t * 2.1) * 0.035
      coreRef.current.scale.setScalar(s)
    }
    if (wireRef.current) {
      wireRef.current.rotation.y += dt * 0.14
      wireRef.current.rotation.z -= dt * 0.09
    }
    if (r1Ref.current) r1Ref.current.rotation.z += dt * 0.35
    if (r2Ref.current) r2Ref.current.rotation.z -= dt * 0.24
    if (r3Ref.current) r3Ref.current.rotation.x += dt * 0.19
    if (nodesRef.current) nodesRef.current.rotation.y += dt * 0.18
  })

  return (
    <group ref={rootRef}>
      {/* Brushed Titanium Geodesic Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.18, 1]} />
        <meshPhysicalMaterial
          color="#111827"
          metalness={0.88}
          roughness={0.2}
          clearcoat={1.0}
          clearcoatRoughness={0.12}
          emissive="#0F2942"
          emissiveIntensity={0.65}
          flatShading
        />
      </mesh>

      {/* Luminous Inner Sapphire Heart */}
      <mesh>
        <sphereGeometry args={[0.88, 32, 32]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.14} />
      </mesh>

      {/* Architectural Wireframe Shell */}
      <mesh ref={wireRef}>
        <icosahedronGeometry args={[1.65, 1]} />
        <meshBasicMaterial color="#3B82F6" wireframe transparent opacity={0.28} />
      </mesh>

      {/* 3 Counter-Rotating Precision Orbital Data Rings */}
      <mesh ref={r1Ref} rotation={[1.28, 0.25, 0]}>
        <torusGeometry args={[2.15, 0.018, 16, 128]} />
        <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.1} metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh ref={r2Ref} rotation={[0.92, -0.55, 0]}>
        <torusGeometry args={[2.48, 0.014, 16, 128]} />
        <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={0.9} metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh ref={r3Ref} rotation={[-0.6, 0.85, 0]}>
        <torusGeometry args={[2.76, 0.01, 16, 128]} />
        <meshStandardMaterial color="#E2E8F0" emissive="#93C5FD" emissiveIntensity={0.4} metalness={0.95} roughness={0.2} />
      </mesh>

      {/* 20 Live Orbiting Autonomous AI Agent Nodes */}
      <group ref={nodesRef}>
        {nodes.map((node, idx) => (
          <mesh key={idx} position={node.pos}>
            <sphereGeometry args={[node.size, 16, 16]} />
            <meshBasicMaterial color={node.emerald ? "#10B981" : "#60A5FA"} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function NeuralCore3D() {
  const [ok, setOk] = useState(true)
  if (!ok) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="h-48 w-48 rounded-full border border-emerald-400/40 bg-emerald-500/10 animate-pulse" />
      </div>
    )
  }

  return (
    <div className="w-full h-full">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 7.2], fov: 39 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", () => setOk(false), false)
        }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[5, 6, 5]} intensity={2.4} color="#FFFFFF" />
        <pointLight position={[-4, 2, 4]} intensity={2.8} color="#3B82F6" distance={15} />
        <pointLight position={[4, -2, 3]} intensity={2.8} color="#10B981" distance={15} />
        <NeuralCoreScene />
      </Canvas>
    </div>
  )
}
