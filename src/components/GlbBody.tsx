import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { Gender } from "../types";
import { SKIN_TONES } from "../types";

interface GlbBodyProps {
  gender: Gender;
  tattooText: string;
  tattooSize: number;
  inkColor: string;
}

const MODEL: Record<Gender, string> = {
  woman: "/models/woman.glb",
  man: "/models/man.glb",
};

/** Explicit framing per asset — skinned Mixamo/RPM bounds are unreliable. */
const FIT: Record<
  Gender,
  {
    scale: number;
    position: [number, number, number];
    rotation: [number, number, number];
    tattoo: [number, number, number];
  }
> = {
  woman: {
    // Michelle (Mixamo)
    scale: 1.05,
    position: [0, -0.95, 0],
    rotation: [0, 0, 0],
    tattoo: [0, 1.22, 0.18],
  },
  man: {
    // Ready Player Me sample — faces +Z toward camera by default
    scale: 1.05,
    position: [0, -0.95, 0],
    rotation: [0, 0, 0],
    tattoo: [0, 1.25, 0.16],
  },
};

function createTattooTexture(text: string, inkColor: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const display = text.trim() || " ";
  ctx.fillStyle = inkColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 3;

  let fontSize = 132;
  ctx.font = `italic 600 ${fontSize}px "Cormorant Garamond", "Playfair Display", serif`;
  while (ctx.measureText(display).width > canvas.width - 64 && fontSize > 48) {
    fontSize -= 4;
    ctx.font = `italic 600 ${fontSize}px "Cormorant Garamond", "Playfair Display", serif`;
  }
  ctx.fillText(display, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function FittedModel({ url, skin }: { url: string; skin: string }) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => {
    const root = cloneSkinned(scene) as THREE.Object3D;
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!(mesh as THREE.Mesh).isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const source = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const cloned = source.map((m) => {
        const mat = (m as THREE.Material).clone() as THREE.MeshStandardMaterial;
        // Soft skin tint while keeping face/body albedo maps for human detail
        if ("color" in mat && mat.color) {
          mat.color = new THREE.Color(skin).multiplyScalar(1.05);
        }
        if ("roughness" in mat) mat.roughness = Math.min(mat.roughness ?? 0.7, 0.75);
        if ("metalness" in mat) mat.metalness = 0.04;
        mat.needsUpdate = true;
        return mat;
      });
      mesh.material = cloned.length === 1 ? cloned[0] : cloned;
    });
    return root;
  }, [scene, skin]);

  return <primitive object={clone} />;
}

export function GlbBody({
  gender,
  tattooText,
  tattooSize,
  inkColor,
}: GlbBodyProps) {
  const group = useRef<THREE.Group>(null);
  const skin = SKIN_TONES[gender];
  const url = MODEL[gender];
  const fit = FIT[gender];

  const tattooTexture = useMemo(
    () => createTattooTexture(tattooText, inkColor),
    [tattooText, inkColor],
  );

  useEffect(() => () => tattooTexture.dispose(), [tattooTexture]);

  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y += Math.sin(performance.now() * 0.00025) * 0.00012;
  });

  return (
    <group ref={group}>
      <group
        scale={fit.scale}
        position={fit.position}
        rotation={fit.rotation}
      >
        <FittedModel key={`${url}-${skin}`} url={url} skin={skin} />
        <group position={fit.tattoo}>
          <mesh scale={[tattooSize * 0.72, tattooSize * 0.26, 1]}>
            <planeGeometry args={[1.05, 0.42]} />
            <meshBasicMaterial
              map={tattooTexture}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

useGLTF.preload(MODEL.woman);
useGLTF.preload(MODEL.man);
