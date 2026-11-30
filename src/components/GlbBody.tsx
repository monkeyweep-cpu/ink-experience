import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { CameraFocus, Gender } from "../types";
import { SKIN_TONES } from "../types";

interface GlbBodyProps {
  gender: Gender;
  tattooText: string;
  tattooSize: number;
  inkColor: string;
  focus: CameraFocus;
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
  }
> = {
  woman: {
    scale: 1.05,
    position: [0, -0.95, 0],
    rotation: [0, 0, 0],
  },
  man: {
    scale: 1.05,
    position: [0, -0.95, 0],
    rotation: [0, 0, 0],
  },
};

/** Placement per body zone so the ink follows the camera focus. */
const TATTOO_POSE: Record<
  CameraFocus,
  Record<Gender, { position: [number, number, number]; rotation: [number, number, number] }>
> = {
  torso: {
    woman: { position: [0, 1.22, 0.17], rotation: [0, 0, 0] },
    man: { position: [0, 1.25, 0.15], rotation: [0, 0, 0] },
  },
  back: {
    woman: { position: [0, 1.2, -0.14], rotation: [0, Math.PI, 0] },
    man: { position: [0, 1.22, -0.13], rotation: [0, Math.PI, 0] },
  },
  calf: {
    woman: { position: [0.14, 0.42, 0.1], rotation: [0.15, 0.35, 0.08] },
    man: { position: [0.15, 0.4, 0.1], rotation: [0.15, 0.35, 0.08] },
  },
};

function createTattooTexture(text: string, inkColor: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const display = text.trim() || " ";

  // Soft edge vignette so ink doesn't read as a hard decal rectangle
  const fade = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    canvas.height * 0.15,
    canvas.width / 2,
    canvas.height / 2,
    canvas.width * 0.48,
  );
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = inkColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;

  let fontSize = 128;
  ctx.font = `italic 600 ${fontSize}px "Cormorant Garamond", "Playfair Display", serif`;
  while (ctx.measureText(display).width > canvas.width - 96 && fontSize > 44) {
    fontSize -= 4;
    ctx.font = `italic 600 ${fontSize}px "Cormorant Garamond", "Playfair Display", serif`;
  }
  ctx.fillText(display, canvas.width / 2, canvas.height / 2);

  // Subtle second pass for ink density / settled-in-skin feel
  ctx.globalAlpha = 0.35;
  ctx.shadowBlur = 0;
  ctx.fillText(display, canvas.width / 2 + 0.5, canvas.height / 2 + 0.5);
  ctx.globalAlpha = 1;
  void fade;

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
        if ("color" in mat && mat.color) {
          mat.color = new THREE.Color(skin).multiplyScalar(1.08);
        }
        // Softer, skin-like response
        if ("roughness" in mat) mat.roughness = Math.min(Math.max(mat.roughness ?? 0.55, 0.48), 0.72);
        if ("metalness" in mat) mat.metalness = 0.02;
        if ("envMapIntensity" in mat) mat.envMapIntensity = 0.45;
        // Tiny warm emissive so skin doesn't go dead-flat in shadow
        if ("emissive" in mat && mat.emissive) {
          mat.emissive = new THREE.Color("#3a2818");
          mat.emissiveIntensity = 0.04;
        }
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
  focus,
}: GlbBodyProps) {
  const group = useRef<THREE.Group>(null);
  const tattooGroup = useRef<THREE.Group>(null);
  const skin = SKIN_TONES[gender];
  const url = MODEL[gender];
  const fit = FIT[gender];
  const pose = TATTOO_POSE[focus][gender];

  const tattooTexture = useMemo(
    () => createTattooTexture(tattooText, inkColor),
    [tattooText, inkColor],
  );

  useEffect(() => () => tattooTexture.dispose(), [tattooTexture]);

  // Ease tattoo to new zone when focus changes
  useEffect(() => {
    if (!tattooGroup.current) return;
    tattooGroup.current.position.set(...pose.position);
    tattooGroup.current.rotation.set(...pose.rotation);
  }, [pose]);

  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y += Math.sin(performance.now() * 0.00022) * 0.0001;
  });

  const curvedGeo = useMemo(() => {
    const w = 1.05;
    const h = 0.42;
    const segs = 16;
    const curve = 0.09;
    const geo = new THREE.PlaneGeometry(w, h, segs, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      // Bow the plane so lettering hugs the torso/limb
      pos.setZ(i, curve * (1 - (x / (w / 2)) ** 2));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => () => curvedGeo.dispose(), [curvedGeo]);

  const sx = tattooSize * 0.72;
  const sy = tattooSize * 0.26;

  return (
    <group ref={group}>
      <group scale={fit.scale} position={fit.position} rotation={fit.rotation}>
        <FittedModel key={`${url}-${skin}`} url={url} skin={skin} />
        <group ref={tattooGroup} position={pose.position} rotation={pose.rotation}>
          <mesh
            geometry={curvedGeo}
            scale={[sx, sy, 1]}
            position={[0, 0, 0.012]}
          >
            <meshStandardMaterial
              map={tattooTexture}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              roughness={0.88}
              metalness={0}
              opacity={0.94}
              polygonOffset
              polygonOffsetFactor={-2}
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
