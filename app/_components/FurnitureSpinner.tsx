"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function SpinningChair() {
  const groupRef = useRef<THREE.Group>(null);
  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c9a24b",
        roughness: 0.35,
        metalness: 0.7,
        transparent: true,
        opacity: 0.9,
      }),
    []
  );

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.8;
    }
  });

  return (
    <group ref={groupRef} scale={0.7}>
      {/* Seat */}
      <mesh position={[0, 0.3, 0]} material={goldMat}>
        <boxGeometry args={[0.6, 0.06, 0.6]} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.6, -0.27]} material={goldMat}>
        <boxGeometry args={[0.6, 0.55, 0.06]} />
      </mesh>
      {/* Legs */}
      {[
        [-0.25, 0.13, 0.25],
        [0.25, 0.13, 0.25],
        [-0.25, 0.13, -0.25],
        [0.25, 0.13, -0.25],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} material={goldMat}>
          <cylinderGeometry args={[0.02, 0.02, 0.26, 6]} />
        </mesh>
      ))}
    </group>
  );
}

export default function FurnitureSpinner() {
  return (
    <div
      style={{
        width: 56,
        height: 56,
        display: "inline-block",
        verticalAlign: "middle",
      }}
    >
      <Canvas
        camera={{ position: [0, 0.5, 2], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.6} color="#ffe4b5" />
        <directionalLight position={[2, 3, 2]} intensity={1} color="#c9a24b" />
        <SpinningChair />
      </Canvas>
    </div>
  );
}
