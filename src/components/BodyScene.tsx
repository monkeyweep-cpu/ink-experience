import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree, invalidate } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { GlbBody } from "./GlbBody";
import type { CameraFocus, TattooConfig } from "../types";

const FOCUS_TARGETS: Record<
  CameraFocus,
  {
    position: [number, number, number];
    target: [number, number, number];
    arc: [number, number, number];
  }
> = {
  torso: {
    position: [0, 0.34, 2.9],
    target: [0, 0.32, 0],
    arc: [0.6, 0.48, 2.3],
  },
  back: {
    position: [0, 0.34, -2.9],
    target: [0, 0.32, 0],
    arc: [-0.6, 0.48, -2.3],
  },
  calf: {
    position: [0.4, -0.48, 1.5],
    target: [0.12, -0.52, 0],
    arc: [0.7, -0.18, 1.3],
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
    a.midPos.set(...goal.arc);
    a.startTarget.copy(controls.current?.target ?? new THREE.Vector3());
    a.endTarget.set(...goal.target);
    invalidate();
  }, [focus, camera, goal.position, goal.target, goal.arc]);

  useFrame((_, delta) => {
    const a = anim.current;
    const ctrl = controls.current;
    if (a.active) {
      a.t = Math.min(1, a.t + delta / 1.15);
      const ease = 1 - Math.pow(1 - a.t, 3.2);
      const p = ease;
      const inv = 1 - p;
      camera.position.set(
        inv * inv * a.startPos.x + 2 * inv * p * a.midPos.x + p * p * a.endPos.x,
        inv * inv * a.startPos.y + 2 * inv * p * a.midPos.y + p * p * a.endPos.y,
        inv * inv * a.startPos.z + 2 * inv * p * a.midPos.z + p * p * a.endPos.z,
      );
      if (ctrl) {
        ctrl.target.lerpVectors(a.startTarget, a.endTarget, ease);
        ctrl.update();
      }
      if (a.t >= 1) a.active = false;
      invalidate();
      return;
    }
    // Keep rendering while orbit damping settles
    if (ctrl?.enabled) invalidate();
  });

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      minDistance={1.4}
      maxDistance={4.4}
      minPolarAngle={0.32}
      maxPolarAngle={Math.PI / 1.55}
      target={goal.target}
      enableDamping
      dampingFactor={0.08}
      onChange={() => invalidate()}
    />
  );
}

interface BodySceneProps {
  config: TattooConfig;
}

export function BodyScene({ config }: BodySceneProps) {
  useEffect(() => {
    invalidate();
  }, [config]);

  return (
    <div className="config__canvas">
      <Canvas
        shadows
        dpr={[1, 1.25]}
        frameloop="demand"
        camera={{ position: [0, 0.34, 2.9], fov: 34, near: 0.1, far: 30 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          stencil: false,
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.05;
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
        }}
      >
        <color attach="background" args={["#050403"]} />
        <fog attach="fog" args={["#050403", 6, 14]} />

        {/* Lean lighting — no HDR Environment (was a major hitch) */}
        <ambientLight intensity={0.42} color="#e8dcc8" />
        <hemisphereLight args={["#f2e8dc", "#1a120c", 0.4]} />
        <directionalLight
          position={[2.4, 4, 2.8]}
          intensity={1.15}
          color="#fff5e8"
          castShadow
          shadow-mapSize={[512, 512]}
          shadow-bias={-0.0003}
          shadow-camera-far={12}
          shadow-camera-left={-2.5}
          shadow-camera-right={2.5}
          shadow-camera-top={3}
          shadow-camera-bottom={-2}
        />
        <directionalLight position={[-2.2, 1.6, -1.4]} intensity={0.4} color="#a89880" />
        {/* Stronger rim — dark skin tones stay readable on void */}
        <directionalLight position={[0.2, 1.4, -2.4]} intensity={0.55} color="#e8d8c0" />
        <pointLight position={[0.8, 0.6, 1.2]} intensity={0.25} color="#c4a574" distance={5} />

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
            opacity={0.45}
            scale={7}
            blur={2.2}
            far={3.5}
            resolution={256}
            frames={1}
            color="#1a1008"
          />
        </Suspense>

        <CameraRig focus={config.focus} />
      </Canvas>
    </div>
  );
}
