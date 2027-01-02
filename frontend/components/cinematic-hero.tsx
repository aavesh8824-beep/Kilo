"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

/**
 * Cinematic WebGL hero: a gold flight over a night planet, with lead signals
 * rising into it. The intro is a short camera fly-in inside the same scene.
 * Three.js is loaded on demand so the first paint stays light.
 */
export function CinematicHero() {
  const mount = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = mount.current
    if (!host) return
    let disposed = false
    let cleanup = () => {}

    ;(async () => {
      const THREE = await import("three")
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js")
      const { EffectComposer } = await import("three/examples/jsm/postprocessing/EffectComposer.js")
      const { RenderPass } = await import("three/examples/jsm/postprocessing/RenderPass.js")
      const { UnrealBloomPass } = await import("three/examples/jsm/postprocessing/UnrealBloomPass.js")
      const { OutputPass } = await import("three/examples/jsm/postprocessing/OutputPass.js")
      if (disposed) return

      let renderer: InstanceType<typeof THREE.WebGLRenderer>
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" })
      } catch {
        return // no WebGL: the CSS background and the copy still show
      }

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const small = window.matchMedia("(max-width: 900px)").matches
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      host.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      scene.background = new THREE.Color("#04060c")
      const pmrem = new THREE.PMREMGenerator(renderer)
      const env = pmrem.fromScene(new RoomEnvironment(), 0.04)
      scene.environment = env.texture

      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200)

      const key = new THREE.DirectionalLight("#ffe2a6", 2.0)
      key.position.set(-3, 5, 6)
      const rim = new THREE.DirectionalLight("#6f93d6", 2.4)
      rim.position.set(6, 1, -4)
      scene.add(key, rim)

      // Seeded random so every visit composes the same shot
      let seed = 7
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

      // The flight: a folded dart in brushed gold
      const P = {
        nose: [2.1, 0, 0], tail: [-1.2, 0.04, 0], keel: [-1.1, -0.5, 0],
        left: [-1.5, 0.34, -1.35], right: [-1.5, 0.34, 1.35],
        inL: [-1.25, 0.03, -0.17], inR: [-1.25, 0.03, 0.17],
      }
      const faces = [
        [P.nose, P.left, P.inL], [P.nose, P.inR, P.right],
        [P.nose, P.inL, P.tail], [P.nose, P.tail, P.inR],
        [P.nose, P.keel, P.inL], [P.nose, P.inR, P.keel],
      ]
      const dartGeo = new THREE.BufferGeometry()
      dartGeo.setAttribute("position", new THREE.Float32BufferAttribute(faces.flat(2), 3))
      dartGeo.computeVertexNormals()
      const dart = new THREE.Mesh(
        dartGeo,
        new THREE.MeshPhysicalMaterial({
          color: "#c99a34", metalness: 0.95, roughness: 0.38, clearcoat: 0.6, envMapIntensity: 1.0,
          emissive: "#2a1d05", emissiveIntensity: 0.6,
          clearcoatRoughness: 0.18, side: THREE.DoubleSide, flatShading: true,
        })
      )
      dart.add(
        new THREE.LineSegments(
          new THREE.EdgesGeometry(dartGeo, 1),
          new THREE.LineBasicMaterial({ color: "#fff0bd", transparent: true, opacity: 0.75 })
        )
      )
      const flight = new THREE.Group()
      flight.add(dart)
      scene.add(flight)

      // Night planet
      const R = 14
      const planet = new THREE.Group()
      planet.position.set(0, -R - 2.4, -2)
      scene.add(planet)
      planet.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(R, 96, 96),
          new THREE.MeshStandardMaterial({ color: "#070d1c", roughness: 0.92, metalness: 0.1, envMapIntensity: 0.15 })
        )
      )
      const atmosphere = new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.035, 96, 96),
        new THREE.ShaderMaterial({
          transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
          vertexShader: "varying vec3 n; varying vec3 v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }",
          fragmentShader: "varying vec3 n; varying vec3 v; void main(){ float f=clamp(-dot(n,v)/0.26,0.,1.); gl_FragColor=vec4(vec3(0.28,0.5,1.0)*pow(f,2.2),pow(f,2.2)); }",
        })
      )
      planet.add(atmosphere)

      // Soft round sprite for lights and signals
      const c = document.createElement("canvas")
      c.width = c.height = 64
      const g = c.getContext("2d")!
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      grad.addColorStop(0, "rgba(255,255,255,1)")
      grad.addColorStop(0.35, "rgba(255,255,255,0.7)")
      grad.addColorStop(1, "rgba(255,255,255,0)")
      g.fillStyle = grad
      g.fillRect(0, 0, 64, 64)
      const sprite = new THREE.CanvasTexture(c)
      const points = (pos: number[], color: string, size: number, opacity: number) => {
        const geo = new THREE.BufferGeometry()
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
        return new THREE.Points(
          geo,
          new THREE.PointsMaterial({
            color, size, map: sprite, transparent: true, opacity,
            depthWrite: false, blending: THREE.AdditiveBlending,
          })
        )
      }

      // City clusters on the visible cap of the planet
      const onPlanet = (x: number, z: number) => {
        const v = new THREE.Vector3(x, Math.sqrt(Math.max(R * R - x * x - z * z, 0)), z)
        return v.multiplyScalar(1.002)
      }
      const cities: { x: number; z: number }[] = []
      for (let i = 0; i < 38; i++) cities.push({ x: (rand() - 0.5) * 17, z: rand() * 9 - 2 })
      const lights: number[] = []
      cities.forEach((city) => {
        for (let i = 0; i < 34; i++) {
          const r = rand() * rand() * 0.75
          const a = rand() * Math.PI * 2
          lights.push(...onPlanet(city.x + Math.cos(a) * r, city.z + Math.sin(a) * r).toArray())
        }
      })
      planet.add(points(lights, "#ffc76a", 0.07, 0.85))

      const stars: number[] = []
      for (let i = 0; i < 700; i++) stars.push((rand() - 0.5) * 80, rand() * 30 - 4, -25 - rand() * 30)
      const starField = points(stars, "#c9d8ff", 0.12, 0.7)
      scene.add(starField)

      // Lead signals: arcs from cities up into the flight
      const target = new THREE.Vector3()
      const arcs = cities.slice(0, small ? 7 : 11).map((city) => {
        const from = onPlanet(city.x, city.z).add(planet.position)
        const curve = new THREE.QuadraticBezierCurve3(from, new THREE.Vector3(), new THREE.Vector3())
        const line = new THREE.Line(
          new THREE.BufferGeometry(),
          new THREE.LineBasicMaterial({ color: "#d4af37", transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending })
        )
        const head = points([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "#ffe9ad", 0.17, 1)
        head.frustumCulled = false
        scene.add(line, head)
        return { curve, line, head, offset: rand(), speed: 0.13 + rand() * 0.1 }
      })

      const composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
      const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.35, 0.35, 0.9)
      composer.addPass(bloom)
      composer.addPass(new OutputPass())

      let wide = true
      const resize = () => {
        const w = host.clientWidth || 1
        const h = host.clientHeight || 1
        wide = w > 900
        renderer.setSize(w, h)
        composer.setSize(w, h)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
      }
      resize()
      const ro = new ResizeObserver(() => { resize(); if (reduced) draw(6) })
      ro.observe(host)

      let pointerX = 0
      let pointerY = 0
      const onPointer = (e: PointerEvent) => {
        pointerX = e.clientX / window.innerWidth - 0.5
        pointerY = e.clientY / window.innerHeight - 0.5
      }
      window.addEventListener("pointermove", onPointer, { passive: true })

      const look = new THREE.Vector3()
      const tmp = new THREE.Vector3()
      const draw = (t: number) => {
        // Intro: camera sweeps from close behind the flight to the wide shot
        const k = reduced ? 1 : Math.min(t / 3.6, 1)
        const e = 1 - Math.pow(1 - k, 4)
        const end = wide ? new THREE.Vector3(0, 1.1, 10.5) : new THREE.Vector3(0, 1.0, 14.5)
        camera.position.set(-5.5, 0.7, 2.6).lerp(end, e)
        camera.position.x += pointerX * 0.7 * e
        camera.position.y -= pointerY * 0.45 * e
        look.set(0, 0.2, 0).lerp(tmp.set(wide ? -1.5 : 0, wide ? 0 : -1.7, 0), e)
        camera.lookAt(look)

        flight.position.set(wide ? 1.6 : 0, (wide ? 0.25 : 0.55) + Math.sin(t * 0.9) * 0.12, 0)
        flight.rotation.set(0.62 + Math.sin(t * 0.7) * 0.07, -0.42 + Math.sin(t * 0.33) * 0.12, 0.22)
        flight.scale.setScalar(wide ? 1.05 : 0.9)

        target.copy(flight.position)
        arcs.forEach((a) => {
          a.curve.v2.copy(target)
          a.curve.v1.copy(a.curve.v0).lerp(target, 0.5).y += 1.7
          a.line.geometry.setFromPoints(a.curve.getPoints(40))
          const u = (a.offset + t * a.speed) % 1
          const attr = a.head.geometry.getAttribute("position")
          for (let i = 0; i < 4; i++) {
            a.curve.getPoint(Math.max(u - i * 0.018, 0), tmp)
            attr.setXYZ(i, tmp.x, tmp.y, tmp.z)
          }
          attr.needsUpdate = true
        })
        starField.rotation.z = t * 0.004
        composer.render()
      }

      let raf = 0
      let start = 0
      let visible = true
      const loop = (now: number) => {
        if (!start) start = now
        draw((now - start) / 1000)
        raf = visible ? requestAnimationFrame(loop) : 0
      }
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        if (visible && !raf && !reduced) raf = requestAnimationFrame(loop)
      })
      if (reduced) draw(6)
      else { io.observe(host); raf = requestAnimationFrame(loop) }
      setReady(true)

      cleanup = () => {
        cancelAnimationFrame(raf)
        io.disconnect()
        ro.disconnect()
        window.removeEventListener("pointermove", onPointer)
        scene.traverse((o: any) => {
          o.geometry?.dispose()
          o.material?.dispose()
        })
        sprite.dispose()
        env.dispose()
        pmrem.dispose()
        composer.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
    })().catch(() => {})

    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return (
    <section className="relative isolate min-h-[calc(100svh-72px)] overflow-hidden bg-[#04060c] text-white">
      <div
        ref={mount}
        aria-hidden="true"
        className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04060c] via-[#04060c]/35 to-transparent lg:bg-gradient-to-r lg:from-[#04060c]/95 lg:via-[#04060c]/45" />

      <div className="relative mx-auto flex min-h-[calc(100svh-72px)] max-w-7xl flex-col justify-end px-5 pb-12 sm:px-8 lg:justify-center lg:pb-0">
        <div className="max-w-xl">
          <h1
            className="font-display font-extrabold leading-[1.08] tracking-tight"
            style={{ fontSize: "clamp(2.1rem, 5vw, 4rem)" }}
          >
            Your leads, on autopilot.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300 sm:text-lg">
            RevPilot scans your website, drafts follow-ups you send from your own Gmail, and keeps every lead in one place.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/analyze"
              className="rounded-full bg-gradient-to-b from-[#f6e3a1] to-[#c99b2e] px-7 py-3.5 text-center text-sm font-bold text-[#1a1303] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6e3a1]"
            >
              Scan my website free
            </Link>
            <a
              href="#demo-video"
              className="rounded-full border border-white/25 px-7 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Watch the demo
            </a>
          </div>
          <p className="mt-5 text-sm text-slate-400">
            Plans from $79.20/mo for your first 2 months, then $99.{" "}
            <Link href="/#pricing" className="text-[#f6e3a1] underline underline-offset-4">See pricing</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
