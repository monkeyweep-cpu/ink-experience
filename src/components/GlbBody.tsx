import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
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

function FittedModel({
  url,
  skin,
}: {
  url: string;
  skin: string;
}) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => {
    const root = scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    // Normalize to ~1.75 units tall, feet on y=0
    const targetHeight = 1.75;
    const s = targetHeight / Math.max(size.y, 0.001);
    root.scale.setScalar(s);
    root.position.set(-center.x * s, -box.min.y * s, -center.z * s);

    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const source = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const cloned = source.map((m) => {
        const mat = (m as THREE.Material).clone() as THREE.MeshStandardMaterial;
        if ("color" in mat && mat.color) {
          mat.color = new THREE.Color(skin);
        }
        if ("roughness" in mat) mat.roughness = 0.65;
        if ("metalness" in mat) mat.metalness = 0.05;
        // Prefer clean mannequin look: drop busy clothing maps when present
        if ("map" in mat) mat.map = null;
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

  const tattooTexture = useMemo(
    () => createTattooTexture(tattooText, inkColor),
    [tattooText, inkColor],
  );

  useEffect(() => () => tattooTexture.dispose(), [tattooTexture]);

  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y += Math.sin(performance.now() * 0.00025) * 0.00012;
  });

  // Chest tattoo placement relative to normalized ~1.75 figure
  const tattooY = gender === "woman" ? 1.18 : 1.22;
  const tattooZ = gender === "woman" ? 0.14 : 0.16;

  return (
    <group ref={group} position={[0, -0.95, 0]}>
      <FittedModel key={url} url={url} skin={skin} />
      <group position={[0, tattooY, tattooZ]}>
        <mesh scale={[tattooSize * 0.7, tattooSize * 0.24, 1]}>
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
  );
}

useGLTF.preload(MODEL.woman);
useGLTF.preload(MODEL.man);
