import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, Edges } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Youth Forge ecosystem composition:
 * a luminous core (the company) orbited by nodes (students, clients,
 * mentors, opportunities) connected on orbital rings, with floating
 * glass panels. Pure procedural geometry — no external models or
 * textures to download. Pointer parallax + slow idle drift.
 */

function OrbitingNodes({ radius, count, speed, color, size, tilt }: {
  radius: number; count: number; speed: number; color: string; size: number; tilt: [number, number, number];
}) {
  const ref = useRef<THREE.Group>(null);
  const positions = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        return [Math.cos(a) * radius, Math.sin(a) * radius * 0.32, Math.sin(a) * radius * 0.7] as [number, number, number];
      }),
    [radius, count]
  );
  useFrame((state, delta) => {
    if (ref.current) ref.current.rotation.y += delta * speed;
    void state;
  });
  return (
    <group rotation={tilt}>
      <group ref={ref}>
        {positions.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[size, 16, 16]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.9} roughness={0.3} metalness={0.4} />
          </mesh>
        ))}
      </group>
      <mesh rotation={[Math.PI / 2.4, 0, 0.35]}>
        <torusGeometry args={[radius, 0.008, 8, 120]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

function Core() {
  const ref = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.22;
      ref.current.rotation.x += delta * 0.08;
    }
    if (inner.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 1.6) * 0.08;
      inner.current.scale.setScalar(s);
    }
  });
  return (
    <group ref={ref}>
      <mesh>
        <icosahedronGeometry args={[1.45, 1]} />
        <meshStandardMaterial color="#8B5CF6" wireframe transparent opacity={0.55} roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.05, 0]} />
        <meshStandardMaterial color="#A78BFA" transparent opacity={0.16} roughness={0.15} metalness={0.8} />
        <Edges color="#22D3EE" />
      </mesh>
      <mesh ref={inner}>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2.2} roughness={0.2} />
      </mesh>
      <pointLight color="#8B5CF6" intensity={28} distance={14} />
      <pointLight color="#22D3EE" intensity={10} distance={10} position={[3, -2, 3]} />
    </group>
  );
}

function GlassPanels() {
  const panels: { pos: [number, number, number]; rot: [number, number, number]; color: string; scale: [number, number, number] }[] = [
    { pos: [-2.9, 1.1, -0.6], rot: [0.3, 0.5, 0.1], color: '#8B5CF6', scale: [1.5, 1, 0.06] },
    { pos: [3.1, -1.2, -1], rot: [-0.2, -0.4, -0.15], color: '#22D3EE', scale: [1.3, 0.9, 0.06] },
    { pos: [2.6, 1.7, -1.6], rot: [0.15, -0.6, 0.2], color: '#A78BFA', scale: [0.95, 0.65, 0.06] },
    { pos: [-2.7, -1.6, -1.4], rot: [-0.3, 0.4, -0.1], color: '#22D3EE', scale: [0.85, 0.6, 0.06] },
  ];
  return (
    <>
      {panels.map((p, i) => (
        <Float key={i} speed={1.4} rotationIntensity={0.35} floatIntensity={0.7}>
          <mesh position={p.pos} rotation={p.rot} scale={p.scale}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color={p.color} transparent opacity={0.14} roughness={0.12} metalness={0.35} />
            <Edges color={p.color} threshold={15} />
          </mesh>
        </Float>
      ))}
    </>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const { x, y } = state.pointer;
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, x * 0.35, 0.045);
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -y * 0.22, 0.045);
  });
  return <group ref={ref}>{children}</group>;
}

export default function ForgeScene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.4, 9], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 8, 6]} intensity={1.1} color="#F8FAFC" />
      <Rig>
        <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.45}>
          <Core />
        </Float>
        <OrbitingNodes radius={2.9} count={6} speed={0.32} color="#22D3EE" size={0.075} tilt={[0.5, 0, 0.35]} />
        <OrbitingNodes radius={3.7} count={5} speed={-0.2} color="#A78BFA" size={0.06} tilt={[-0.35, 0, -0.5]} />
        <GlassPanels />
        <Sparkles count={90} scale={[11, 6, 6]} size={2.2} speed={0.25} color="#A78BFA" opacity={0.55} />
        <Sparkles count={40} scale={[9, 5, 5]} size={3} speed={0.18} color="#22D3EE" opacity={0.4} />
      </Rig>
    </Canvas>
  );
}
