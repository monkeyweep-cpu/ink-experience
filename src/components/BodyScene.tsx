import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { GlbBody } from "./GlbBody";
import type { CameraFocus, TattooConfig } from "../types";

const FOCUS_TARGETS: Record<
  CameraFocus,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  torso: { position: [0, 0.55, 2.75], target: [0, 0.48, 0] },
  back: { position: [0, 0.55, -2.75], target: [0, 0.48, 0] },
  calf: { position: [0.42, -0.22, 2.05], target: [0.08, -0.32, 0] },
};

function CameraRig({ focus }: { focus: CameraFocus }) {
  const { camera } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const goal = FOCUS_TARGETS[focus];
  const anim = useRef({
    active: false,
    t: 0,
    startPos: new THREE.Vector3(),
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
    a.startTarget.copy(controls.current?.target ?? new THREE.Vector3());
    a.endTarget.set(...goal.target);
  }, [focus, camera, goal.position, goal.target]);

  useFrame((_, delta) => {
    const a = anim.current;
    if (!a.active) return;
    // ~1.1s ease — smooth, not snappy
    a.t = Math.min(1, a.t + delta / 1.1);
    const ease = 1 - Math.pow(1 - a.t, 4);
    camera.position.lerpVectors(a.startPos, a.endPos, ease);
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
      minDistance={1.55}
      maxDistance={4.8}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 1.55}
      target={goal.target}
      enableDamping
      dampingFactor={0.06}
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
        camera={{ position: [0, 0.55, 2.75], fov: 34, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.05;
        }}
      >
        <color attach="background" args={["#030201"]} />
        <fog attach="fog" args={["#030201", 5.5, 14]} />

        {/* Soft warm key + fill — atelier light, not clinic fluorescents */}
        <ambientLight intensity={0.28} color="#e8dcc8" />
        <directionalLight
          position={[2.8, 4.5, 3.2]}
          intensity={1.05}
          color="#fff5e8"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0002}
        />
        <directionalLight position={[-2.5, 1.8, -1.5]} intensity={0.35} color="#b8a890" />
        <spotLight
          position={[0.2, 3.8, 1.8]}
          intensity={0.55}
          angle={0.5}
          penumbra={0.9}
          color="#f0e4d0"
          castShadow
        />
        <pointLight position={[0, 0.2, 1.5]} intensity={0.18} color="#c4a574" distance={4} />

        <Suspense fallback={null}>
          <GlbBody
            gender={config.gender}
            tattooText={config.text}
            tattooSize={config.size}
            inkColor={config.inkColor}
            focus={config.focus}
          />
          <ContactShadows
            position={[0, -0.98, 0]}
            opacity={0.55}
            scale={9}
            blur={2.8}
            far={4.5}
            color="#1a1008"
          />
          <Environment preset="apartment" environmentIntensity={0.32} />
        </Suspense>

        <CameraRig focus={config.focus} />
      </Canvas>
    </div>
  );
}
