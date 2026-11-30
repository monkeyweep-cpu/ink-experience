import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { CameraFocus, FontId, Gender } from "../types";
import { FONT_STYLES } from "../types";

interface GlbBodyProps {
  gender: Gender;
  tattooText: string;
  tattooSize: number;
  inkColor: string;
  focus: CameraFocus;
  fontId: FontId;
  skinTone: string;
}

const MODEL: Record<Gender, string> = {
  woman: "/models/woman.glb",
  /** CC0 Grab3D male — shorts, standing A-pose, feet at y=0 */
  man: "/models/man.glb",
};

/**
 * Man (Grab3D): height 1.80, feet at 0 → lift so feet sit on ContactShadows (−0.98)
 * Woman: Mixamo-scale (proven)
 */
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
    scale: 1,
    position: [0, -0.98, 0],
    rotation: [0, 0, 0],
  },
};

const TATTOO_POSE: Record<
  CameraFocus,
  Record<
    Gender,
    {
      position: [number, number, number];
      rotation: [number, number, number];
      wrap: number;
      baseScale: [number, number];
    }
  >
> = {
  torso: {
    woman: {
      position: [0, 1.08, 0.15],
      rotation: [0, 0, 0],
      wrap: 0.14,
      baseScale: [0.74, 0.27],
    },
    man: {
      // Upper chest / sternum on Grab3D (local y, feet=0)
      position: [0, 1.28, 0.12],
      rotation: [0, 0, 0],
      wrap: 0.13,
      baseScale: [0.58, 0.22],
    },
  },
  back: {
    woman: {
      position: [0, 1.15, -0.13],
      rotation: [0, Math.PI, 0],
      wrap: 0.14,
      baseScale: [0.74, 0.27],
    },
    man: {
      position: [0, 1.3, -0.11],
      rotation: [0, Math.PI, 0],
      wrap: 0.13,
      baseScale: [0.6, 0.22],
    },
  },
  calf: {
    woman: {
      position: [0.16, 0.38, 0.11],
      rotation: [0.12, 0.4, 0.06],
      wrap: 0.1,
      baseScale: [0.48, 0.2],
    },
    man: {
      position: [0.13, 0.42, 0.1],
      rotation: [0.08, 0.28, 0.04],
      wrap: 0.1,
      baseScale: [0.36, 0.16],
    },
  },
};

function canvasFontSpec(fontId: FontId, size: number): string {
  const style = FONT_STYLES.find((f) => f.id === fontId) ?? FONT_STYLES[0];
  if (fontId === "editorial" || fontId === "bodoni") {
    return `italic 600 ${size}px ${style.canvas.replace(/^italic\s+\d+\s+1em\s+/, "")}`;
  }
  if (fontId === "fineline" || fontId === "classic") {
    return `600 ${size}px ${style.canvas.replace(/^\d+\s+1em\s+/, "")}`;
  }
  return `600 ${size}px ${style.canvas}`;
}

function createTattooTexture(
  text: string,
  inkColor: string,
  fontId: FontId,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const display = text.trim() || " ";
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  let fontSize = 118;
  ctx.font = canvasFontSpec(fontId, fontSize);
  while (ctx.measureText(display).width > canvas.width - 80 && fontSize > 36) {
    fontSize -= 4;
    ctx.font = canvasFontSpec(fontId, fontSize);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.strokeStyle = "rgba(255, 248, 235, 0.22)";
  ctx.lineWidth = Math.max(5, fontSize * 0.06);
  ctx.strokeText(display, cx, cy);

  ctx.fillStyle = inkColor;
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 1;
  ctx.fillText(display, cx, cy);

  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.4;
  ctx.fillText(display, cx + 0.5, cy + 0.7);
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function makeSkinTint(hex: string, map: THREE.Texture | null) {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    map,
    roughness: 0.55,
    metalness: 0.04,
    envMapIntensity: 0.5,
  });
  mat.emissive = new THREE.Color(hex).multiplyScalar(0.1);
  mat.emissiveIntensity = 0.12;
  return mat;
}

function FittedModel({
  url,
  gender,
  skin,
}: {
  url: string;
  gender: Gender;
  skin: string;
}) {
  const { scene } = useGLTF(url);
  const clone = useMemo(() => {
    const root = cloneSkinned(scene) as THREE.Object3D;

    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const source = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const src = source as THREE.MeshStandardMaterial | undefined;
      const map = src?.map ?? null;
      const normalMap = src?.normalMap ?? null;
      const roughMap = src?.roughnessMap ?? null;
      const metalMap = src?.metalnessMap ?? null;

      const mat = makeSkinTint(skin, map);
      if (normalMap) mat.normalMap = normalMap;
      if (roughMap) mat.roughnessMap = roughMap;
      if (metalMap) mat.metalnessMap = metalMap;
      // Woman / single-mesh assets: keep albedo, multiply tone
      if (map) {
        mat.color = new THREE.Color(skin).multiplyScalar(gender === "man" ? 1.02 : 1.06);
      }
      mesh.material = mat;
    });

    return root;
  }, [scene, skin, gender]);

  return <primitive object={clone} />;
}

function ContourTattoo({
  pose,
  tattooSize,
  texture,
}: {
  pose: {
    position: [number, number, number];
    rotation: [number, number, number];
    wrap: number;
    baseScale: [number, number];
  };
  tattooSize: number;
  texture: THREE.Texture;
}) {
  const curvedGeo = useMemo(() => {
    const w = 1;
    const h = 0.4;
    const curve = pose.wrap;
    const geo = new THREE.PlaneGeometry(w, h, 32, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = x / (w / 2);
      const ny = y / (h / 2);
      pos.setZ(i, curve * (1 - nx * nx) - 0.025 * ny * ny);
    }
    geo.computeVertexNormals();
    return geo;
  }, [pose.wrap]);

  useEffect(() => () => curvedGeo.dispose(), [curvedGeo]);

  const sx = tattooSize * pose.baseScale[0];
  const sy = tattooSize * pose.baseScale[1];

  return (
    <mesh
      geometry={curvedGeo}
      position={pose.position}
      rotation={pose.rotation}
      scale={[sx, sy, 1]}
      renderOrder={2}
    >
      <meshStandardMaterial
        map={texture}
        transparent
        depthWrite={false}
        depthTest
        side={THREE.DoubleSide}
        roughness={0.88}
        metalness={0}
        opacity={0.97}
        polygonOffset
        polygonOffsetFactor={-3}
        toneMapped={false}
        emissive="#ffffff"
        emissiveIntensity={0.14}
        emissiveMap={texture}
      />
    </mesh>
  );
}

export function GlbBody({
  gender,
  tattooText,
  tattooSize,
  inkColor,
  focus,
  fontId,
  skinTone,
}: GlbBodyProps) {
  const group = useRef<THREE.Group>(null);
  const url = MODEL[gender];
  const fit = FIT[gender];
  const pose = TATTOO_POSE[focus][gender];

  const tattooTexture = useMemo(
    () => createTattooTexture(tattooText, inkColor, fontId),
    [tattooText, inkColor, fontId],
  );

  useEffect(() => () => tattooTexture.dispose(), [tattooTexture]);

  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y += Math.sin(performance.now() * 0.00022) * 0.00008;
  });

  return (
    <group ref={group}>
      <group scale={fit.scale} position={fit.position} rotation={fit.rotation}>
        <FittedModel
          key={`${url}-${skinTone}-${gender}`}
          url={url}
          gender={gender}
          skin={skinTone}
        />
        <ContourTattoo pose={pose} tattooSize={tattooSize} texture={tattooTexture} />
      </group>
    </group>
  );
}

useGLTF.preload(MODEL.woman);
useGLTF.preload(MODEL.man);
