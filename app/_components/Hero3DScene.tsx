"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Float,
} from "@react-three/drei";
import * as THREE from "three";

/* ─────────────────────────────────────────────
   Procedural 3D Sofa
   ───────────────────────────────────────────── */
function Sofa({ position = [0, 0, 0] as [number, number, number], color = "#6b5a4f" }) {
  const groupRef = useRef<THREE.Group>(null);
  const fabricMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85,
        metalness: 0.05,
      }),
    [color]
  );
  const woodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#5c3a1e",
        roughness: 0.6,
        metalness: 0.1,
      }),
    []
  );

  return (
    <group ref={groupRef} position={position}>
      {/* Seat base */}
      <mesh position={[0, 0.35, 0]} material={fabricMat} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.35, 1.0]} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.75, -0.38]} material={fabricMat} castShadow>
        <boxGeometry args={[2.4, 0.5, 0.25]} />
      </mesh>
      {/* Left armrest */}
      <mesh position={[-1.1, 0.6, 0]} material={fabricMat} castShadow>
        <boxGeometry args={[0.2, 0.35, 1.0]} />
      </mesh>
      {/* Right armrest */}
      <mesh position={[1.1, 0.6, 0]} material={fabricMat} castShadow>
        <boxGeometry args={[0.2, 0.35, 1.0]} />
      </mesh>
      {/* Seat cushions */}
      {[-0.55, 0.55].map((x, i) => (
        <mesh key={i} position={[x, 0.58, 0.02]} castShadow>
          <boxGeometry args={[1.0, 0.12, 0.85]} />
          <meshStandardMaterial color="#7d6b5d" roughness={0.9} />
        </mesh>
      ))}
      {/* Back cushions */}
      {[-0.55, 0.55].map((x, i) => (
        <mesh key={`bc-${i}`} position={[x, 0.82, -0.28]} castShadow>
          <boxGeometry args={[0.9, 0.3, 0.15]} />
          <meshStandardMaterial color="#8a7868" roughness={0.9} />
        </mesh>
      ))}
      {/* Wooden legs */}
      {[
        [-1.0, 0.08, 0.35],
        [1.0, 0.08, 0.35],
        [-1.0, 0.08, -0.35],
        [1.0, 0.08, -0.35],
      ].map((pos, i) => (
        <mesh key={`leg-${i}`} position={pos as [number, number, number]} material={woodMat} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.16, 8]} />
        </mesh>
      ))}
    </group>
  );
}

/* ─────────────────────────────────────────────
   Procedural 3D Coffee Table
   ───────────────────────────────────────────── */
function CoffeeTable({ position = [0, 0, 0] as [number, number, number] }) {
  const woodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#8b5e3c",
        roughness: 0.5,
        metalness: 0.1,
      }),
    []
  );
  const metalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c9a24b",
        roughness: 0.3,
        metalness: 0.8,
      }),
    []
  );

  return (
    <group position={position}>
      {/* Table top */}
      <mesh position={[0, 0.42, 0]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.06, 0.7]} />
      </mesh>
      {/* Metal legs */}
      {[
        [-0.5, 0.2, 0.25],
        [0.5, 0.2, 0.25],
        [-0.5, 0.2, -0.25],
        [0.5, 0.2, -0.25],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} material={metalMat} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
        </mesh>
      ))}
      {/* Lower shelf */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[0.9, 0.03, 0.5]} />
        <meshStandardMaterial color="#a0714e" roughness={0.5} metalness={0.05} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────────────────────────
   Procedural 3D Floor Lamp
   ───────────────────────────────────────────── */
function FloorLamp({ position = [0, 0, 0] as [number, number, number] }) {
  const metalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c9a24b",
        roughness: 0.25,
        metalness: 0.85,
      }),
    []
  );

  return (
    <group position={position}>
      {/* Heavy base */}
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.08, 24]} />
        <meshStandardMaterial color="#2a2320" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Vertical pole */}
      <mesh position={[0, 0.8, 0]} material={metalMat} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 1.5, 8]} />
      </mesh>
      {/* Curved arch (approximated with tilted cylinder) */}
      <mesh position={[0.3, 1.5, 0]} rotation={[0, 0, -0.5]} material={metalMat} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.7, 8]} />
      </mesh>
      {/* Shade */}
      <mesh position={[0.55, 1.35, 0]} castShadow>
        <coneGeometry args={[0.18, 0.2, 24, 1, true]} />
        <meshStandardMaterial
          color="#c9a24b"
          roughness={0.4}
          metalness={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Light source */}
      <pointLight
        position={[0.55, 1.28, 0]}
        color="#ffe4b5"
        intensity={2}
        distance={4}
        decay={2}
        castShadow
      />
    </group>
  );
}

/* ─────────────────────────────────────────────
   Decorative Vase
   ───────────────────────────────────────────── */
function Vase({ position = [0, 0, 0] as [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 0.25, 16]} />
        <meshStandardMaterial color="#d4c5b0" roughness={0.6} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.06, 0.08, 16]} />
        <meshStandardMaterial color="#d4c5b0" roughness={0.6} metalness={0.1} />
      </mesh>
      {/* Tiny plant stem */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.25, 4]} />
        <meshStandardMaterial color="#5a7247" />
      </mesh>
      <mesh position={[0.03, 0.6, 0]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#6b8f54" roughness={0.8} />
      </mesh>
    </group>
  );
}

/* ─────────────────────────────────────────────
   Floating Gold Particles
   ───────────────────────────────────────────── */
function GoldParticles({ count = 60 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => {
    return Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 10,
      y: Math.random() * 5 - 1,
      z: (Math.random() - 0.5) * 10,
      speed: 0.2 + Math.random() * 0.5,
      offset: Math.random() * Math.PI * 2,
      scale: 0.01 + Math.random() * 0.025,
    }));
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    particles.forEach((p, i) => {
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.offset) * 0.3,
        p.y + Math.sin(t * p.speed * 0.5 + p.offset) * 0.5,
        p.z + Math.cos(t * p.speed + p.offset) * 0.3
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshStandardMaterial
        color="#c9a24b"
        emissive="#c9a24b"
        emissiveIntensity={0.8}
        roughness={0.3}
        metalness={0.9}
        transparent
        opacity={0.7}
      />
    </instancedMesh>
  );
}

/* ─────────────────────────────────────────────
   Reflective Floor
   ───────────────────────────────────────────── */
function ShowroomFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial
        color="#1a1613"
        roughness={0.15}
        metalness={0.6}
        transparent
        opacity={0.8}
      />
    </mesh>
  );
}

/* ─────────────────────────────────────────────
   Scene Composition — Auto-Rotating Showroom
   ───────────────────────────────────────────── */
function ShowroomScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.3}>
        <Sofa position={[0, 0, 0.3]} />
      </Float>
      <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.2}>
        <CoffeeTable position={[0, 0, 1.2]} />
      </Float>
      <FloorLamp position={[-1.8, 0, 0]} />
      <Vase position={[0.5, 0.45, 1.2]} />
    </group>
  );
}

/* ─────────────────────────────────────────────
   Exported Component — Hero3DScene
   ───────────────────────────────────────────── */
export default function Hero3DScene() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
      }}
    >
      <Canvas
        shadows
        camera={{ position: [4, 3, 5], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.3} color="#ffe4b5" />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.2}
          color="#ffe4b5"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={50}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />
        <directionalLight position={[-3, 4, -3]} intensity={0.4} color="#c9a24b" />

        {/* Scene */}
        <ShowroomScene />
        <ShowroomFloor />
        <GoldParticles count={50} />

        {/* Contact shadows for extra realism */}
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.6}
          scale={12}
          blur={2.5}
          far={4}
          color="#000000"
        />

        {/* Environment for reflections */}
        <Environment preset="city" />

        {/* Controls */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
          maxPolarAngle={Math.PI / 2.2}
          minPolarAngle={Math.PI / 4}
        />
      </Canvas>
    </div>
  );
}
