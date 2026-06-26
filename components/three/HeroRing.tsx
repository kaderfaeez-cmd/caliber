"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * The hero centerpiece: a floating iridescent glass ring — a 3D echo of the
 * ATS score gauge. Self-contained lighting (Lightformers, no external HDRI) so
 * it renders identically on any host. Slow turn + subtle pointer parallax.
 */
function Ring({ calm }: { calm: boolean }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    g.rotation.z += delta * (calm ? 0.04 : 0.12);
    // gentle parallax toward the pointer
    const tx = state.pointer.x * 0.25;
    const ty = state.pointer.y * 0.25;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, tx, 0.04);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -ty, 0.04);
  });

  return (
    <Float speed={calm ? 0 : 1.6} rotationIntensity={0.3} floatIntensity={0.5}>
      <group ref={group} rotation={[0.5, 0, 0]}>
        <mesh>
          <torusGeometry args={[1.15, 0.42, 96, 220]} />
          <MeshTransmissionMaterial
            thickness={0.65}
            roughness={0.08}
            transmission={1}
            ior={1.4}
            chromaticAberration={0.06}
            anisotropy={0.3}
            iridescence={1}
            iridescenceIOR={1.3}
            iridescenceThicknessRange={[80, 380]}
            distortion={0.12}
            distortionScale={0.25}
            temporalDistortion={0.1}
            color="#ffffff"
            background={new THREE.Color("#09090e")}
          />
        </mesh>
      </group>
    </Float>
  );
}

export function HeroRing({ calm }: { calm: boolean }) {
  return (
    <>
      <ambientLight intensity={0.35} />
      <Ring calm={calm} />
      {/* Reflections + soft color, all off-screen — no network HDRI */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[-3, 3, 4]} scale={[7, 7, 1]} />
        <Lightformer form="rect" intensity={2.6} color="#c7b8ff" position={[4, 1, 3]} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#a5d8ff" position={[0, -3, 2]} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#ffffff" position={[0, 4, -2]} scale={[3, 3, 1]} />
      </Environment>
    </>
  );
}
