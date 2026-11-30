import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { GlbBody } from "./GlbBody";
import type { CameraFocus, TattooConfig } from "../types";

/**
 * Focus targets for Grab3D male (local chest ≈ 1.28 → world ≈ 0.30 after FIT)
 * and Mixamo woman. Shared midpoints work for both.
 */
const FOCUS_TARGETS: Record<
  CameraFocus,
  {
    position: [number, number, number];
    target: [number, number, number];
    /** Side control point for cinematic arc (not a hard cut) */
    arc: [number, number, number];
  }
> = {
  torso: {
    position: [0, 0.32, 2.95],
    target: [0, 0.3, 0],
    arc: [0.65, 0.5, 2.35],
  },
  back: {
    position: [0, 0.32, -2.95],
    target: [0, 0.3, 0],
    arc: [-0.65, 0.5, -2.35],
  },
  calf: {
    position: [0.42, -0.48, 1.55],
    target: [0.12, -0.52, 0],
    arc: [0.75, -0.2, 1.35],
  },
};

function CameraRig({ focus }: { focus: CameraFocus }) {
  const { camera } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const goal = FOCUS_TARGETS[focus];
  const anim = useRef({
    active: false,
    t: 0,
    startPos: new THREE.Vector3(),
    midPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
  });

  useEffect(() => {
    const a = anim.current;
    a.active = true;
    a.t = 0;
    a.startPos.copy(camera.position);
    a.endPos.set(...goal.position);
    // Arc midpoint for cinematic fly — pull out slightly then settle
    a.midPos.set(...goal.arc);
    a.startTarget.copy(controls.current?.target ?? new THREE.Vector3());
    a.endTarget.set(...goal.target);
  }, [focus, camera, goal.position, goal.target, goal.arc]);

  useFrame((_, delta) => {
    const a = anim.current;
    if (!a.active) return;
    // ~1.35s cinematic ease
    a.t = Math.min(1, a.t + delta / 1.35);
    const ease = 1 - Math.pow(1 - a.t, 3.5);

    // Quadratic Bezier: start → arc → end
    const p = ease;
    const inv = 1 - p;
    camera.position.set(
      inv * inv * a.startPos.x + 2 * inv * p * a.midPos.x + p * p * a.endPos.x,
      inv * inv * a.startPos.y + 2 * inv * p * a.midPos.y + p * p * a.endPos.y,
      inv * inv * a.startPos.z + 2 * inv * p * a.midPos.z + p * p * a.endPos.z,
    );

    if (controls.current) {
      controls.current.target.lerpVectors(a.startTarget, a.endTarget, ease);
      controls.current.update();
    }
    if (a.t >= 1) a.active = false;
  });

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      minDistance={1.45}
      maxDistance={4.6}
      minPolarAngle={0.32}
      maxPolarAngle={Math.PI / 1.55}
      target={goal.target}
      enableDamping
      dampingFactor={0.055}
    />
  );
}

interface BodySceneProps {
  config: TattooConfig;
}

export function BodyScene({ config }: BodySceneProps) {
  return (
    <div className="config__canvas">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.32, 2.95], fov: 34, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.08;
        }}
      >
        <color attach="background" args={["#030201"]} />
        <fog attach="fog" args={["#030201", 5.2, 13]} />

        {/* Cinematic atelier light — warm key, soft fill, rim; lifted for skin read */}
        <ambientLight intensity={0.38} color="#e8dcc8" />
        <directionalLight
          position={[2.6, 4.2, 3.0]}
          intensity={1.35}
          color="#fff5e8"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0002}
        />
        <directionalLight position={[-2.8, 2.0, -1.8]} intensity={0.55} color="#a89880" />
        <spotLight
          position={[0.15, 3.6, 1.6]}
          intensity={0.85}
          angle={0.48}
          penumbra={0.92}
          color="#f0e4d0"
          castShadow
        />
        <pointLight position={[0, 0.15, 1.4]} intensity={0.35} color="#c4a574" distance={4} />
        {/* Rim so skin separates from void */}
        <directionalLight position={[0.2, 1.5, -2.8]} intensity={0.45} color="#d8c4a8" />
        <hemisphereLight args={["#f0e6d8", "#1a120c", 0.35]} />

        <Suspense fallback={null}>
          <GlbBody
            gender={config.gender}
            tattooText={config.text}
            tattooSize={config.size}
            inkColor={config.inkColor}
            focus={config.focus}
            fontId={config.fontId}
            skinTone={config.skinTone}
          />
          <ContactShadows
            position={[0, -0.98, 0]}
            opacity={0.58}
            scale={9}
            blur={2.9}
            far={4.5}
            color="#1a1008"
          />
          <Environment preset="apartment" environmentIntensity={0.28} />
        </Suspense>

        <CameraRig focus={config.focus} />
      </Canvas>
    </div>
  );
}
