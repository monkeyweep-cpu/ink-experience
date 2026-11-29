import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Gender } from "../types";
import { SKIN_TONES } from "../types";

interface StylizedBodyProps {
  gender: Gender;
  tattooText: string;
  tattooSize: number;
  inkColor: string;
}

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
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 4;

  // Script-like serif for tattoo lettering
  let fontSize = 140;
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

function Limb({
  radius,
  length,
  position,
  rotation,
  material,
}: {
  radius: number;
  length: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  material: THREE.Material;
}) {
  return (
    <mesh position={position} rotation={rotation} material={material} castShadow>
      <capsuleGeometry args={[radius, length, 6, 12]} />
    </mesh>
  );
}

export function StylizedBody({
  gender,
  tattooText,
  tattooSize,
  inkColor,
}: StylizedBodyProps) {
  const group = useRef<THREE.Group>(null);
  const skin = SKIN_TONES[gender];
  const scale = gender === "woman" ? 0.92 : 1;

  const skinMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: skin,
        roughness: 0.55,
        metalness: 0.05,
      }),
    [skin],
  );

  const tattooTexture = useMemo(
    () => createTattooTexture(tattooText, inkColor),
    [tattooText, inkColor],
  );

  useEffect(() => {
    return () => {
      tattooTexture.dispose();
    };
  }, [tattooTexture]);

  useFrame(() => {
    if (!group.current) return;
    // Subtle idle sway — keeps the figure alive without fighting drag rotate
    group.current.rotation.y += Math.sin(performance.now() * 0.0003) * 0.00015;
  });

  const chestY = 0.95;
  const hipY = 0.15;
  const shoulderW = gender === "woman" ? 0.38 : 0.48;

  return (
    <group ref={group} scale={scale * 0.88} position={[0, -0.55, 0]}>
      {/* Head */}
      <mesh position={[0, 1.72, 0]} material={skinMat} castShadow>
        <sphereGeometry args={[0.18, 32, 32]} />
      </mesh>
      {/* Neck */}
      <mesh position={[0, 1.52, 0]} material={skinMat} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 0.14, 16]} />
      </mesh>

      {/* Torso — upper */}
      <mesh position={[0, chestY, 0]} material={skinMat} castShadow>
        <capsuleGeometry
          args={[
            gender === "woman" ? 0.28 : 0.34,
            gender === "woman" ? 0.55 : 0.62,
            8,
            16,
          ]}
        />
      </mesh>

      {/* Hips */}
      <mesh position={[0, hipY, 0]} material={skinMat} castShadow>
        <capsuleGeometry
          args={[
            gender === "woman" ? 0.3 : 0.28,
            0.28,
            8,
            16,
          ]}
        />
      </mesh>

      {/* Arms */}
      <Limb
        radius={0.07}
        length={0.55}
        position={[-shoulderW - 0.12, 0.95, 0]}
        rotation={[0, 0, 0.35]}
        material={skinMat}
      />
      <Limb
        radius={0.07}
        length={0.55}
        position={[shoulderW + 0.12, 0.95, 0]}
        rotation={[0, 0, -0.35]}
        material={skinMat}
      />

      {/* Legs */}
      <Limb
        radius={0.09}
        length={0.75}
        position={[-0.14, -0.55, 0]}
        material={skinMat}
      />
      <Limb
        radius={0.09}
        length={0.75}
        position={[0.14, -0.55, 0]}
        material={skinMat}
      />

      {/* Tattoo plane on chest */}
      <group position={[0, 1.08, 0.3]}>
        <mesh scale={[tattooSize * 1.05, tattooSize * 0.36, 1]}>
          <planeGeometry args={[1.1, 0.45]} />
          <meshBasicMaterial
            map={tattooTexture}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Back tattoo silhouette hint (visible when rotated) */}
      <group position={[0, 1.05, -0.29]} rotation={[0, Math.PI, 0]}>
        <mesh scale={[tattooSize * 0.55, tattooSize * 0.18, 1]} visible={tattooText.length > 0}>
          <planeGeometry args={[1.1, 0.45]} />
          <meshBasicMaterial
            map={tattooTexture}
            transparent
            opacity={0.35}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
