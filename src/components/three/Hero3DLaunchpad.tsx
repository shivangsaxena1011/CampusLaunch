import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface OrbitalRigProps {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  hovered: React.MutableRefObject<boolean>;
  pulseTrigger: number;
  isCompact: boolean;
}

function ParticleHalo({ count }: { count: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cBlue = new THREE.Color('#38BDF8');
    const cIndigo = new THREE.Color('#818CF8');
    const cWhite = new THREE.Color('#E0F2FE');

    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = i * 2.399963;
      const shell = i % 3 === 0 ? 2.55 : i % 3 === 1 ? 3.2 : 3.9;
      const radius = shell + Math.sin(i * 1.7) * 0.35;
      const y = (t - 0.5) * 2.6 + Math.cos(angle * 2) * 0.28;

      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * radius;

      const mix = i % 3 === 0 ? cWhite : i % 3 === 1 ? cBlue : cIndigo;
      col[i * 3] = mix.r;
      col[i * 3 + 1] = mix.g;
      col[i * 3 + 2] = mix.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (pointsRef.current) {
      pointsRef.current.rotation.y += dt * 0.06;
      pointsRef.current.rotation.z += dt * 0.015;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

function IsometricTiles({ isCompact }: { isCompact: boolean }) {
  const tiles: { pos: [number, number, number]; color: string; scale: [number, number, number] }[] = isCompact
    ? [
        { pos: [-1.95, -0.95, 0.55], color: '#38BDF8', scale: [0.38, 0.14, 0.38] },
        { pos: [1.95, -0.9, 0.5], color: '#6366F1', scale: [0.4, 0.14, 0.4] },
        { pos: [-1.7, 1.15, -0.6], color: '#60A5FA', scale: [0.26, 0.26, 0.26] },
        { pos: [1.85, 1.1, -0.45], color: '#E0E7FF', scale: [0.24, 0.24, 0.24] },
      ]
    : [
        { pos: [-2.05, -1.05, 0.65], color: '#38BDF8', scale: [0.42, 0.14, 0.42] },
        { pos: [-1.45, -1.25, 1.35], color: '#F8FAFC', scale: [0.34, 0.12, 0.34] },
        { pos: [2.05, -1.0, 0.55], color: '#6366F1', scale: [0.44, 0.14, 0.44] },
        { pos: [1.55, -1.32, -1.15], color: '#2563EB', scale: [0.36, 0.12, 0.36] },
        { pos: [-1.75, 1.18, -0.7], color: '#60A5FA', scale: [0.28, 0.28, 0.28] },
        { pos: [1.95, 1.15, -0.45], color: '#E0E7FF', scale: [0.26, 0.26, 0.26] },
      ];

  return (
    <group>
      {tiles.map((tile, idx) => (
        <Float
          key={idx}
          speed={1.7 + idx * 0.12}
          rotationIntensity={0.4}
          floatIntensity={0.55}
          floatingRange={[-0.1, 0.1]}
        >
          <RoundedBox
            args={tile.scale}
            radius={0.04}
            smoothness={isCompact ? 2 : 4}
            position={tile.pos}
            rotation={[0.4, 0.6 + idx * 0.4, 0.2]}
          >
            <meshStandardMaterial color={tile.color} roughness={0.18} metalness={0.35} />
          </RoundedBox>
        </Float>
      ))}
    </group>
  );
}

function OrbitalLaunchpadRig({ pointer, hovered, pulseTrigger, isCompact }: OrbitalRigProps) {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const corePhysicalMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const coreStdMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const localPulse = useRef(0);

  useEffect(() => {
    if (pulseTrigger > 0) {
      localPulse.current = 1;
    }
  }, [pulseTrigger]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (localPulse.current > 0) {
      localPulse.current = Math.max(0, localPulse.current - dt * 1.4);
    }

    const boost = 1 + localPulse.current * 3.0 + (hovered.current ? 0.45 : 0);

    if (rootRef.current) {
      const targetRotY = pointer.current.x * 0.5;
      const targetRotX = -pointer.current.y * 0.3;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, dt * 4.5);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, dt * 4.5);
    }

    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.42 * boost;
      coreRef.current.rotation.x = Math.sin(t * 0.7) * 0.25;
      const s = 1 + Math.sin(t * 2) * 0.025 + localPulse.current * 0.08;
      coreRef.current.scale.setScalar(s);
    }

    if (cageRef.current) {
      cageRef.current.rotation.y -= dt * 0.28 * boost;
      cageRef.current.rotation.z += dt * 0.18;
    }

    if (ring1Ref.current) ring1Ref.current.rotation.z += dt * 0.55 * boost;
    if (ring2Ref.current) ring2Ref.current.rotation.z -= dt * 0.42 * boost;
    if (ring3Ref.current) ring3Ref.current.rotation.z += dt * 0.32 * boost;

    const targetEmissive = hovered.current ? 0.5 : 0.28 + localPulse.current * 0.45;
    if (corePhysicalMatRef.current) {
      corePhysicalMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        corePhysicalMatRef.current.emissiveIntensity,
        targetEmissive,
        dt * 5
      );
    }
    if (coreStdMatRef.current) {
      coreStdMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        coreStdMatRef.current.emissiveIntensity,
        targetEmissive,
        dt * 5
      );
    }
  });

  return (
    <group ref={rootRef}>
      {/* Central Sculpted Torus-Knot Core */}
      <Float speed={2.1} rotationIntensity={0.2} floatIntensity={0.35}>
        <mesh ref={coreRef}>
          <torusKnotGeometry args={isCompact ? [0.78, 0.24, 112, 22, 2, 3] : [0.82, 0.26, 168, 32, 2, 3]} />
          {isCompact ? (
            <meshStandardMaterial
              ref={coreStdMatRef}
              color="#3B82F6"
              emissive="#1D4ED8"
              emissiveIntensity={0.32}
              roughness={0.14}
              metalness={0.48}
            />
          ) : (
            <meshPhysicalMaterial
              ref={corePhysicalMatRef}
              color="#3B82F6"
              emissive="#1D4ED8"
              emissiveIntensity={0.28}
              roughness={0.08}
              metalness={0.38}
              clearcoat={1}
              clearcoatRoughness={0.05}
              iridescence={0.9}
              iridescenceIOR={1.45}
            />
          )}
        </mesh>

        {/* Translucent Geodesic Cage */}
        <mesh ref={cageRef}>
          <icosahedronGeometry args={[1.46, 1]} />
          <meshBasicMaterial color="#93C5FD" wireframe transparent opacity={0.22} />
        </mesh>
      </Float>

      {/* Orbital Track 1 + Bright Sky Satellite */}
      <group rotation={[Math.PI * 0.36, Math.PI * 0.18, 0]}>
        <group ref={ring1Ref}>
          <mesh>
            <torusGeometry args={[1.86, 0.022, 12, isCompact ? 72 : 112]} />
            <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.8} metalness={0.8} roughness={0.16} />
          </mesh>
          <mesh position={[1.86, 0, 0]}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#38BDF8" emissiveIntensity={1.5} />
          </mesh>
        </group>
      </group>

      {/* Orbital Track 2 + Indigo Satellite */}
      <group rotation={[-Math.PI * 0.28, -Math.PI * 0.24, Math.PI * 0.14]}>
        <group ref={ring2Ref}>
          <mesh>
            <torusGeometry args={[2.2, 0.018, 12, isCompact ? 72 : 112]} />
            <meshStandardMaterial color="#818CF8" emissive="#4F46E5" emissiveIntensity={0.65} metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[-2.2, 0, 0]}>
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial color="#C7D2FE" emissive="#6366F1" emissiveIntensity={1.4} />
          </mesh>
        </group>
      </group>

      {/* Orbital Track 3 */}
      <group rotation={[Math.PI * 0.45, -Math.PI * 0.08, Math.PI * 0.42]}>
        <group ref={ring3Ref}>
          <mesh>
            <torusGeometry args={[2.56, 0.012, 10, isCompact ? 64 : 112]} />
            <meshBasicMaterial color="#60A5FA" transparent opacity={0.45} />
          </mesh>
          <mesh position={[0, 2.56, 0]}>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#FFFFFF" emissive="#93C5FD" emissiveIntensity={1.5} />
          </mesh>
        </group>
      </group>

      {/* Illuminated Launchpad Base Rings */}
      <group position={[0, -1.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <ringGeometry args={[1.38, 1.42, 64]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <ringGeometry args={[2.06, 2.09, 64]} />
          <meshBasicMaterial color="#6366F1" transparent opacity={0.24} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <circleGeometry args={[1.36, 48]} />
          <meshBasicMaterial color="#1E3A8A" transparent opacity={0.2} />
        </mesh>
      </group>

      <IsometricTiles isCompact={isCompact} />
      <ParticleHalo count={isCompact ? 160 : 300} />
    </group>
  );
}

const Static3DFallback: React.FC = () => (
  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-8 text-center">
    <div className="space-y-2">
      <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-tr from-blue-500 via-indigo-500 to-sky-400 blur-[1px] shadow-2xl shadow-blue-500/50 animate-pulse" />
      <p className="text-xs font-semibold text-blue-200 tracking-wider uppercase pt-3">CampusLaunch 3D Launchpad</p>
    </div>
  </div>
);

export const Hero3DLaunchpad: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const hovered = useRef(false);
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(
    () => (typeof document !== 'undefined' ? document.visibilityState === 'visible' : true)
  );
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== 'undefined' && (window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches)
  );
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotion);

    const onResize = () => {
      setIsCompact(window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onVis = () => setTabVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);

    return () => {
      mq.removeEventListener('change', onMotion);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isCompact) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };

  if (reducedMotion) {
    return <Static3DFallback />;
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        hovered.current = true;
      }}
      onPointerLeave={() => {
        hovered.current = false;
        pointer.current = { x: 0, y: 0 };
      }}
      onClick={() => {
        setPulseTrigger((c) => c + 1);
      }}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none touch-pan-y"
      aria-label="Interactive 3D CampusLaunch sculpture — move cursor or tap to energize orbit"
    >
      <WebGLErrorBoundary fallback={<Static3DFallback />}>
        <Canvas
          dpr={isCompact ? [1, 1.35] : [1, 1.75]}
          camera={{ position: [0, 0.35, isCompact ? 7.0 : 6.4], fov: 44 }}
          frameloop={inView && tabVisible ? 'always' : 'never'}
          gl={{ antialias: !isCompact, alpha: true, powerPreference: 'default' }}
        >
          <ambientLight intensity={0.8} color="#DBEAFE" />
          <directionalLight position={[5, 6, 5]} intensity={2.0} color="#FFFFFF" />
          <pointLight position={[-4, 2, 3]} intensity={3.0} color="#38BDF8" />
          <pointLight position={[4, -3, 2]} intensity={2.6} color="#6366F1" />

          {/* Procedural inline studio reflections — zero external HDRI CDN requests (CSP-safe) */}
          <Environment resolution={isCompact ? 64 : 128} frames={1}>
            <Lightformer form="rect" intensity={3} color="#FFFFFF" position={[0, 5, 2]} scale={[8, 2, 1]} rotation={[Math.PI / 2, 0, 0]} />
            <Lightformer form="ring" intensity={2.5} color="#38BDF8" position={[-5, 1, 3]} scale={4} rotation={[0, Math.PI / 2, 0]} />
            <Lightformer form="rect" intensity={2.2} color="#6366F1" position={[5, -2, -2]} scale={[6, 3, 1]} rotation={[0, -Math.PI / 2, 0]} />
          </Environment>

          <OrbitalLaunchpadRig
            pointer={pointer}
            hovered={hovered}
            pulseTrigger={pulseTrigger}
            isCompact={isCompact}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};

export default Hero3DLaunchpad;
