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

interface LaunchSceneProps {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  hovered: React.MutableRefObject<boolean>;
  pulseTrigger: number;
  isCompact: boolean;
}

/**
 * Subtle upward-drifting ambient starfield echoing launch altitude.
 */
function StarfieldStream({ count }: { count: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cSky = new THREE.Color('#38BDF8');
    const cIndigo = new THREE.Color('#818CF8');
    const cWhite = new THREE.Color('#F8FAFC');

    for (let i = 0; i < count; i++) {
      const angle = i * 2.399963;
      const radius = 1.9 + ((i * 37) % 100) / 36;
      const y = ((i / count) - 0.5) * 5.2;

      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * radius - 0.6;

      const mix = i % 3 === 0 ? cWhite : i % 3 === 1 ? cSky : cIndigo;
      col[i * 3] = mix.r;
      col[i * 3 + 1] = mix.g;
      col[i * 3 + 2] = mix.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (pointsRef.current) {
      pointsRef.current.rotation.y += dt * 0.045;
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
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Stylized 3D Career Rocket inspired directly by the CampusLaunch emblem.
 */
function CareerRocket({
  isCompact,
  hovered,
  localPulse,
}: {
  isCompact: boolean;
  hovered: React.MutableRefObject<boolean>;
  localPulse: React.MutableRefObject<number>;
}) {
  const rocketRef = useRef<THREE.Group>(null);
  const plumeCoreRef = useRef<THREE.Mesh>(null);
  const plumeHaloRef = useRef<THREE.Mesh>(null);
  const segs = isCompact ? 20 : 36;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const boost = localPulse.current;

    if (rocketRef.current) {
      rocketRef.current.position.y = Math.sin(t * 2.1) * 0.08 + boost * 0.22;
      rocketRef.current.rotation.y += dt * (0.35 + boost * 2.4 + (hovered.current ? 0.35 : 0));
    }

    const flicker = 1 + Math.sin(t * 24) * 0.08 + boost * 0.65 + (hovered.current ? 0.2 : 0);
    if (plumeCoreRef.current) {
      plumeCoreRef.current.scale.set(1 + boost * 0.25, flicker, 1 + boost * 0.25);
    }
    if (plumeHaloRef.current) {
      plumeHaloRef.current.scale.set(1.05 + boost * 0.35, flicker * 1.15, 1.05 + boost * 0.35);
    }
  });

  return (
    <group rotation={[0.08, -0.25, -0.34]} position={[0, 0.22, 0.15]}>
      <group ref={rocketRef}>
        {/* Royal-Blue Nosecone */}
        <mesh position={[0, 1.05, 0]}>
          <coneGeometry args={[0.38, 0.72, segs]} />
          {isCompact ? (
            <meshStandardMaterial color="#2563EB" roughness={0.2} metalness={0.35} />
          ) : (
            <meshPhysicalMaterial
              color="#2563EB"
              roughness={0.12}
              metalness={0.3}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          )}
        </mesh>

        {/* Crisp White Main Fuselage */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.38, 0.42, 1.04, segs]} />
          {isCompact ? (
            <meshStandardMaterial color="#F8FAFC" roughness={0.22} metalness={0.15} />
          ) : (
            <meshPhysicalMaterial
              color="#F8FAFC"
              roughness={0.14}
              metalness={0.12}
              clearcoat={0.9}
              clearcoatRoughness={0.1}
            />
          )}
        </mesh>

        {/* Indigo Tech Collar */}
        <mesh position={[0, 0.66, 0]}>
          <cylinderGeometry args={[0.388, 0.388, 0.1, segs]} />
          <meshStandardMaterial color="#4F46E5" roughness={0.25} metalness={0.45} />
        </mesh>

        {/* Glowing Sky-Blue Porthole Window + Metallic Frame */}
        <group position={[0, 0.25, 0.37]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.17, 0.17, 0.06, 24]} />
            <meshStandardMaterial color="#1E3A8A" metalness={0.75} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.025, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.04, 24]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#0EA5E9"
              emissiveIntensity={1.1}
              roughness={0.1}
            />
          </mesh>
        </group>

        {/* Lower Skirt & Engine Nozzle */}
        <mesh position={[0, -0.42, 0]}>
          <cylinderGeometry args={[0.42, 0.3, 0.2, segs]} />
          <meshStandardMaterial color="#1E3A8A" roughness={0.3} metalness={0.65} />
        </mesh>
        <mesh position={[0, -0.58, 0]}>
          <cylinderGeometry args={[0.2, 0.26, 0.16, segs]} />
          <meshStandardMaterial color="#0F172A" roughness={0.4} metalness={0.8} />
        </mesh>

        {/* 3 Radial Swept Stabilizer Fins */}
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
          <group key={i} rotation={[0, angle, 0]}>
            <RoundedBox
              args={[0.07, 0.5, 0.36]}
              radius={0.02}
              smoothness={2}
              position={[0, -0.26, 0.44]}
              rotation={[-0.36, 0, 0]}
            >
              <meshStandardMaterial color="#2563EB" roughness={0.22} metalness={0.4} />
            </RoundedBox>
          </group>
        ))}

        {/* Luminous Exhaust Plume */}
        <group position={[0, -0.7, 0]}>
          <mesh ref={plumeCoreRef} position={[0, -0.34, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.17, 0.72, 18]} />
            <meshStandardMaterial
              color="#E0F2FE"
              emissive="#38BDF8"
              emissiveIntensity={2.0}
              transparent
              opacity={0.95}
            />
          </mesh>
          <mesh ref={plumeHaloRef} position={[0, -0.44, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.28, 0.96, 18]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.32} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * 3D Project Blueprint Window Slab representing "Build Your Project With CampusLaunch".
 */
function ProjectBlueprintModule({ isCompact }: { isCompact: boolean }) {
  return (
    <Float speed={1.7} rotationIntensity={0.22} floatIntensity={0.42} floatingRange={[-0.08, 0.08]}>
      <group position={[-1.78, -0.18, 0.58]} rotation={[0.12, 0.45, -0.06]}>
        {/* Main Frosted Dark-Indigo UI Frame */}
        <RoundedBox args={[1.38, 0.98, 0.08]} radius={0.06} smoothness={isCompact ? 2 : 4}>
          <meshStandardMaterial color="#1E3A8A" roughness={0.25} metalness={0.35} />
        </RoundedBox>

        {/* Clean White Inner App Screen Canvas */}
        <RoundedBox args={[1.24, 0.84, 0.04]} radius={0.04} smoothness={2} position={[0, 0, 0.04]}>
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} metalness={0.05} />
        </RoundedBox>

        {/* Top Header Bar + Window Dots */}
        <RoundedBox args={[1.14, 0.12, 0.03]} radius={0.02} position={[0, 0.31, 0.07]}>
          <meshStandardMaterial color="#2563EB" roughness={0.25} />
        </RoundedBox>
        {[-0.48, -0.4, -0.32].map((x, idx) => (
          <mesh key={idx} position={[x, 0.31, 0.09]}>
            <sphereGeometry args={[0.022, 10, 10]} />
            <meshStandardMaterial color={idx === 0 ? '#38BDF8' : idx === 1 ? '#A5B4FC' : '#FFFFFF'} emissive="#38BDF8" emissiveIntensity={0.4} />
          </mesh>
        ))}

        {/* Code / Architecture Stack Blocks */}
        <RoundedBox args={[0.36, 0.48, 0.035]} radius={0.02} position={[-0.36, -0.04, 0.075]}>
          <meshStandardMaterial color="#E0E7FF" roughness={0.35} />
        </RoundedBox>
        <RoundedBox args={[0.68, 0.18, 0.045]} radius={0.025} position={[0.21, 0.11, 0.08]}>
          <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.25} roughness={0.2} />
        </RoundedBox>
        <RoundedBox args={[0.68, 0.12, 0.035]} radius={0.02} position={[0.21, -0.08, 0.075]}>
          <meshStandardMaterial color="#6366F1" roughness={0.25} />
        </RoundedBox>
        <RoundedBox args={[0.48, 0.1, 0.035]} radius={0.02} position={[0.11, -0.23, 0.075]}>
          <meshStandardMaterial color="#CBD5E1" roughness={0.3} />
        </RoundedBox>
      </group>
    </Float>
  );
}

/**
 * Stylized 3D Mortarboard Cap + Credential Node representing College Students & Internships.
 */
function CampusCapAndTrackModule({ isCompact }: { isCompact: boolean }) {
  return (
    <Float speed={1.9} rotationIntensity={0.25} floatIntensity={0.45} floatingRange={[-0.09, 0.09]}>
      <group position={[1.72, 0.56, 0.28]} rotation={[0.2, -0.42, -0.14]}>
        {/* Mortarboard Top Square */}
        <RoundedBox
          args={[0.88, 0.07, 0.88]}
          radius={0.025}
          smoothness={isCompact ? 2 : 3}
          position={[0, 0.18, 0]}
          rotation={[0, Math.PI / 4, 0]}
        >
          <meshStandardMaterial color="#1E40AF" roughness={0.22} metalness={0.4} />
        </RoundedBox>

        {/* Cap Crown Base */}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.28, 0.34, 0.24, isCompact ? 16 : 24]} />
          <meshStandardMaterial color="#312E81" roughness={0.35} metalness={0.25} />
        </mesh>

        {/* Amber-Gold Tassel Button & Drop Accent */}
        <mesh position={[0, 0.23, 0]}>
          <sphereGeometry args={[0.055, 14, 14]} />
          <meshStandardMaterial color="#FBBF24" emissive="#D97706" emissiveIntensity={0.4} metalness={0.6} roughness={0.2} />
        </mesh>
        <mesh position={[0.36, 0.12, 0.12]} rotation={[0, 0, -0.45]}>
          <cylinderGeometry args={[0.025, 0.04, 0.24, 10]} />
          <meshStandardMaterial color="#FBBF24" emissive="#D97706" emissiveIntensity={0.35} roughness={0.3} />
        </mesh>

        {/* Internship Credential Tile Hanging Below Cap */}
        <group position={[0.12, -0.52, 0.15]}>
          <RoundedBox args={[0.86, 0.44, 0.07]} radius={0.04} smoothness={2}>
            <meshStandardMaterial color="#F8FAFC" roughness={0.25} metalness={0.1} />
          </RoundedBox>
          <RoundedBox args={[0.24, 0.24, 0.03]} radius={0.03} position={[-0.22, 0, 0.04]}>
            <meshStandardMaterial color="#2563EB" roughness={0.2} />
          </RoundedBox>
          <RoundedBox args={[0.38, 0.07, 0.025]} radius={0.015} position={[0.15, 0.06, 0.04]}>
            <meshStandardMaterial color="#38BDF8" roughness={0.25} />
          </RoundedBox>
          <RoundedBox args={[0.3, 0.06, 0.025]} radius={0.015} position={[0.11, -0.06, 0.04]}>
            <meshStandardMaterial color="#94A3B8" roughness={0.3} />
          </RoundedBox>
        </group>
      </group>
    </Float>
  );
}

/**
 * Illuminated Career Orbit Ribbon, Waypoint Nodes & Launchpad Platform.
 */
function LaunchOrbitAndBase({ isCompact }: { isCompact: boolean }) {
  const orbitRef = useRef<THREE.Group>(null);
  const segs = isCompact ? 64 : 112;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (orbitRef.current) {
      orbitRef.current.rotation.z += dt * 0.22;
    }
  });

  return (
    <>
      {/* Tilted Ascending Orbital Ribbon Connecting Student Journey */}
      <group rotation={[Math.PI * 0.34, 0.22, 0.28]} position={[0, 0.05, 0]}>
        <group ref={orbitRef}>
          <mesh>
            <torusGeometry args={[2.12, 0.02, 12, segs]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#0284C7"
              emissiveIntensity={0.75}
              metalness={0.75}
              roughness={0.2}
            />
          </mesh>
          {/* 3 Waypoints: Learn -> Build -> Launch */}
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
            <mesh key={i} position={[Math.cos(ang) * 2.12, Math.sin(ang) * 2.12, 0]}>
              <sphereGeometry args={[0.095, 16, 16]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive={i === 0 ? '#38BDF8' : i === 1 ? '#6366F1' : '#2563EB'}
                emissiveIntensity={1.4}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Circular Architectural Launchpad Platform */}
      <group position={[0, -1.55, 0]}>
        <mesh>
          <cylinderGeometry args={[1.32, 1.46, 0.14, isCompact ? 36 : 64]} />
          <meshStandardMaterial color="#0F172A" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.1, 1.15, 64]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.65, 1.69, 64]} />
          <meshBasicMaterial color="#6366F1" transparent opacity={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </>
  );
}

function CampusLaunchSceneRig({ pointer, hovered, pulseTrigger, isCompact }: LaunchSceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const localPulse = useRef(0);

  useEffect(() => {
    if (pulseTrigger > 0) {
      localPulse.current = 1;
    }
  }, [pulseTrigger]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (localPulse.current > 0) {
      localPulse.current = Math.max(0, localPulse.current - dt * 1.25);
    }

    if (rootRef.current) {
      const targetRotY = pointer.current.x * 0.42;
      const targetRotX = -pointer.current.y * 0.22;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, dt * 4.2);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, dt * 4.2);
    }
  });

  return (
    <group ref={rootRef}>
      <CareerRocket isCompact={isCompact} hovered={hovered} localPulse={localPulse} />
      <ProjectBlueprintModule isCompact={isCompact} />
      <CampusCapAndTrackModule isCompact={isCompact} />
      <LaunchOrbitAndBase isCompact={isCompact} />
      <StarfieldStream count={isCompact ? 140 : 250} />
    </group>
  );
}

const Static3DFallback: React.FC = () => (
  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-8 text-center">
    <div className="space-y-2">
      <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-tr from-blue-500 via-indigo-500 to-sky-400 shadow-2xl shadow-blue-500/40" />
      <p className="text-xs font-semibold text-blue-200 tracking-wider uppercase pt-2">CampusLaunch Career Rocket &amp; Project Lab</p>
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
      className="w-full h-full cursor-pointer select-none touch-pan-y"
      aria-label="Interactive 3D CampusLaunch career rocket, graduation cap, and project blueprint stage — move cursor or tap to boost launch"
    >
      <WebGLErrorBoundary fallback={<Static3DFallback />}>
        <Canvas
          dpr={isCompact ? [1, 1.35] : [1, 1.75]}
          camera={{ position: [0, 0.25, isCompact ? 6.9 : 6.1], fov: 44 }}
          frameloop={inView && tabVisible ? 'always' : 'never'}
          gl={{ antialias: !isCompact, alpha: true, powerPreference: 'default' }}
        >
          <ambientLight intensity={0.85} color="#DBEAFE" />
          <directionalLight position={[5, 6, 5]} intensity={2.1} color="#FFFFFF" />
          <pointLight position={[-4, 1.5, 3.5]} intensity={2.6} color="#38BDF8" />
          <pointLight position={[4, -2, 2.5]} intensity={2.4} color="#6366F1" />

          {/* Procedural inline studio reflections — zero external HDRI CDN requests (CSP-safe) */}
          <Environment resolution={isCompact ? 64 : 128} frames={1}>
            <Lightformer form="rect" intensity={3} color="#FFFFFF" position={[0, 5, 2]} scale={[8, 2, 1]} rotation={[Math.PI / 2, 0, 0]} />
            <Lightformer form="ring" intensity={2.2} color="#38BDF8" position={[-5, 1, 3]} scale={4} rotation={[0, Math.PI / 2, 0]} />
            <Lightformer form="rect" intensity={2.0} color="#6366F1" position={[5, -2, -2]} scale={[6, 3, 1]} rotation={[0, -Math.PI / 2, 0]} />
          </Environment>

          <CampusLaunchSceneRig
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
