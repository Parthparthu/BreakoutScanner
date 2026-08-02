import { useRef, useMemo, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sphere, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Floating distorted sphere — the hero 3D object
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function HeroSphere({ loading, hasScanned }) {
  const meshRef = useRef()
  
  // Base color is emerald, scanning color is amber, scanned color is violet/sky
  const targetColor = useMemo(() => new THREE.Color(
    loading ? '#fbbf24' : (hasScanned ? '#38bdf8' : '#10b981')
  ), [loading, hasScanned])

  const currentColor = useRef(new THREE.Color('#10b981'))

  useFrame((state, delta) => {
    if (meshRef.current) {
      // Rotate faster when loading
      const speedMultiplier = loading ? 4 : 1
      meshRef.current.rotation.x += delta * 0.15 * speedMultiplier
      meshRef.current.rotation.y += delta * 0.2 * speedMultiplier

      // Smoothly transition colors
      currentColor.current.lerp(targetColor, 0.05)
      meshRef.current.material.color.copy(currentColor.current)
      
      // Pulse distortion when loading
      if (loading) {
        meshRef.current.material.distort = THREE.MathUtils.lerp(meshRef.current.material.distort, 0.6, 0.05)
      } else {
        meshRef.current.material.distort = THREE.MathUtils.lerp(meshRef.current.material.distort, 0.35, 0.05)
      }
    }
  })

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={1.5}>
      <Sphere ref={meshRef} args={[1, 64, 64]} scale={2.2} position={[3, 0, -2]}>
        <MeshDistortMaterial 
          envMapIntensity={0.6} 
          clearcoat={0.8} 
          clearcoatRoughness={0.1} 
          metalness={0.9} 
          roughness={0.15} 
          distort={0.35} 
          speed={1.5} 
          transparent
          opacity={0.7}
        />
      </Sphere>
    </Float>
  )
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Floating particles — ambient depth effect
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function Particles({ count = 80, loading }) {
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  
  const particles = useMemo(() => {
    const temp = []
    for (let i = 0; i < count; i++) {
      temp.push({
        t: Math.random() * 100,
        speed: 0.002 + Math.random() * 0.008,
        xFactor: -30 + Math.random() * 60,
        yFactor: -20 + Math.random() * 40,
        zFactor: -15 + Math.random() * 30,
        scale: 0.3 + Math.random() * 0.7,
      })
    }
    return temp
  }, [count])

  useFrame(() => {
    if (!mesh.current) return
    const speedMult = loading ? 5 : 1
    particles.forEach((p, i) => {
      p.t += p.speed * speedMult
      const s = p.scale * (0.5 + 0.5 * Math.sin(p.t))
      dummy.position.set(
        p.xFactor + Math.cos(p.t * 0.7) * 3,
        p.yFactor + Math.sin(p.t * 0.5) * 2,
        p.zFactor + Math.sin(p.t * 0.3) * 2
      )
      dummy.scale.setScalar(s * 0.15)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[null, null, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.2} />
    </instancedMesh>
  )
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Mouse-responsive camera rig — smooth parallax effect
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function Rig() {
  useFrame((state) => {
    const { pointer } = state
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, pointer.x * 1.5, 0.03)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, pointer.y * 1, 0.03)
    state.camera.lookAt(0, 0, 0)
  })
  return null
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Grid lines — subtle financial aesthetic
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function GridLines() {
  const points = useMemo(() => {
    const lines = []
    for (let i = -20; i <= 20; i += 4) {
      lines.push(
        new THREE.Vector3(i, -20, -5),
        new THREE.Vector3(i, 20, -5)
      )
      lines.push(
        new THREE.Vector3(-20, i, -5),
        new THREE.Vector3(20, i, -5)
      )
    }
    return new Float32Array(lines.flatMap(v => [v.x, v.y, v.z]))
  }, [])

  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={points.length / 3}
          array={points}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial color="#10b981" transparent opacity={0.04} />
    </lineSegments>
  )
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   Main Scene Export — fixed fullscreen WebGL background
   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
export default function Scene({ loading = false, hasScanned = false }) {
  // Mobile degradation check
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  const particleCount = isMobile ? 20 : 60
  const dpr = isMobile ? 1 : [1, 1.5] // Cap DPR on mobile for 60FPS

  return (
    <div className="fixed inset-0 w-full h-full -z-10 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 15], fov: 45 }}
        dpr={dpr}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#09090b']} />
        
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={0.8} color={loading ? "#fbbf24" : "#10b981"} />
        <directionalLight position={[-10, -5, -5]} intensity={0.3} color="#8b5cf6" />
        <pointLight position={[0, 5, 5]} intensity={0.5} color="#38bdf8" distance={20} />
        
        <Suspense fallback={null}>
          <HeroSphere loading={loading} hasScanned={hasScanned} />
          <Particles count={particleCount} loading={loading} />
          <GridLines />
        </Suspense>
        
        <Rig />
        
        {/* Fog for depth */}
        <fog attach="fog" args={['#09090b', 15, 40]} />
      </Canvas>
      
      {/* Dark gradient overlays for text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/60 via-transparent to-[#09090b] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#09090b]/40 via-transparent to-[#09090b]/40 pointer-events-none" />
    </div>
  )
}
