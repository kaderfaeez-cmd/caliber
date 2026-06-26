"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { HeroRing } from "./HeroRing";

/**
 * The R3F canvas in its own module so `dynamic(() => import("./RingScene"))`
 * splits three.js / drei into a lazy chunk instead of the initial bundle.
 */
export default function RingScene() {
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setCalm(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 5], fov: 38 }}
    >
      <HeroRing calm={calm} />
    </Canvas>
  );
}
