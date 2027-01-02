"use client"

import { useRef, useState } from "react"
import * as THREE from "three"
import { Canvas, useFrame } from "@react-three/fiber"

function BlueGlassRibbon() {
  const meshRef = useRef<THREE.Mesh>(null)
  const haloRef = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    if (meshRef.current) {
      meshRef.current.rotation.y += dt * 0.26
      meshRef.current.rotation.x = Math.sin(t * 0.45) * 0.28 + 0.35
      meshRef.current.position.y = Math.sin(t * 0.7) * 0.14
    }
    if (haloRef.current) {
      haloRef.current.rotation.z -= dt * 0.18
      haloRef.current.rotation.x = 1.15 + Math.cos(t * 0.35) * 0.12
    }
  })

  return (
    <group>
      <mesh ref={meshRef} scale={1.15}>
        <torusKnotGeometry args={[1.25, 0.26, 160, 28, 2, 3]} />
        <meshPhysicalMaterial
          color="#0070F3"
          metalness={0.25}
          roughness={0.08}
          transmission={0.62}
          thickness={1.4}
          ior={1.45}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          transparent
          opacity={0.78}
        />
      </mesh>
      <mesh ref={haloRef} scale={1.55}>
        <torusGeometry args={[1.75, 0.025, 16, 100]} />
        <meshStandardMaterial color="#FFFFFF" metalness={0.8} roughness={0.18} emissive="#38BDF8" emissiveIntensity={0.45} />
      </mesh>
    </group>
  )
}

/**
 * Real-time 60fps WebGL BLUEBIRD 3D Blue Glass Sculpture floating cleanly
 * in the Band 2 / Hero atmosphere (zero external assets, zero credits!).
 */
export function Hero3DGlass() {
  const [ok, setOk] = useState(true)
  if (!ok) return null
  return (
    <div className="pointer-events-none w-full h-full">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", () => setOk(false), false)
        }}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 6, 5]} intensity={2.4} color="#FFFFFF" />
        <directionalLight position={[-5, -2, 3]} intensity={1.4} color="#38BDF8" />
        <pointLight position={[0, 1, 4]} intensity={2.0} color="#DCEAF2" />
        <BlueGlassRibbon />
      </Canvas>
    </div>
  )
}
