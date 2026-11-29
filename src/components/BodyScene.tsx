import { Suspense, useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { GlbBody } from "./GlbBody";
import type { CameraFocus, TattooConfig } from "../types";

const FOCUS_TARGETS: Record<
  CameraFocus,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  torso: { position: [0, 0.55, 2.8], target: [0, 0.45, 0] },
  back: { position: [0, 0.55, -2.8], target: [0, 0.45, 0] },
  calf: { position: [0.45, -0.25, 2.1], target: [0.08, -0.35, 0] },
};

function CameraRig({ focus }: { focus: CameraFocus }) {
  const { camera } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const goal = FOCUS_TARGETS[focus];

  useEffect(() => {
    const startPos = camera.position.clone();
    const endPos = new THREE.Vector3(...goal.position);
    const startTarget = controls.current?.target.clone() ?? new THREE.Vector3();
    const endTarget = new THREE.Vector3(...goal.target);
    let t = 0;
    let frame = 0;

    const animate = () => {
      t = Math.min(1, t + 0.035);
      const ease = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(startPos, endPos, ease);
      if (controls.current) {
        controls.current.target.lerpVectors(startTarget, endTarget, ease);
        controls.current.update();
      }
      if (t < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [focus, camera, goal.position, goal.target]);

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      minDistance={1.6}
      maxDistance={5}
      minPolarAngle={0.4}
      maxPolarAngle={Math.PI / 1.55}
      target={goal.target}
      enableDamping
      dampingFactor={0.08}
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
        camera={{ position: [0, 0.55, 2.8], fov: 35, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#000000"]} />
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[3, 5, 4]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-3, 2, -2]} intensity={0.4} color="#c8b8a0" />
        <spotLight position={[0, 4, 2]} intensity={0.65} angle={0.45} penumbra={0.8} />

        <Suspense fallback={null}>
          <GlbBody
            gender={config.gender}
            tattooText={config.text}
            tattooSize={config.size}
            inkColor={config.inkColor}
          />
          <ContactShadows
            position={[0, -0.98, 0]}
            opacity={0.5}
            scale={8}
            blur={2.4}
            far={4}
          />
          <Environment preset="studio" environmentIntensity={0.4} />
        </Suspense>

        <CameraRig focus={config.focus} />
      </Canvas>
    </div>
  );
}
