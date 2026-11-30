import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { invalidate, useFrame } from "@react-three/fiber";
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

/** Same nude mannequin for both — featureless, no clothes (Mixamo woman had face/clothes geometry). */
const MODEL: Record<Gender, string> = {
  woman: "/models/man.glb",
  man: "/models/man.glb",
};

const FIT: Record<
  Gender,
  {
    scale: number;
    position: [number, number, number];
    rotation: [number, number, number];
  }
> = {
  woman: {
    scale: 0.94,
    position: [0, -0.98, 0],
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
      position: [0, 1.3, 0.1],
      rotation: [0, 0, 0],
      wrap: 0.12,
      baseScale: [0.5, 0.19],
    },
    man: {
      position: [0, 1.32, 0.1],
      rotation: [0, 0, 0],
      wrap: 0.12,
      baseScale: [0.52, 0.2],
    },
  },
  back: {
    woman: {
      position: [0, 1.32, -0.09],
      rotation: [0, Math.PI, 0],
      wrap: 0.12,
      baseScale: [0.52, 0.19],
    },
    man: {
      position: [0, 1.34, -0.09],
      rotation: [0, Math.PI, 0],
      wrap: 0.12,
      baseScale: [0.54, 0.2],
    },
  },
  calf: {
    woman: {
      position: [0.13, 0.42, 0.08],
      rotation: [0.08, 0.25, 0.04],
      wrap: 0.09,
      baseScale: [0.32, 0.14],
    },
    man: {
      position: [0.14, 0.42, 0.08],
      rotation: [0.08, 0.25, 0.04],
      wrap: 0.09,
      baseScale: [0.34, 0.15],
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
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const display = text.trim() || " ";
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  let fontSize = 64;
  ctx.font = canvasFontSpec(fontId, fontSize);
  while (ctx.measureText(display).width > canvas.width - 40 && fontSize > 22) {
    fontSize -= 2;
    ctx.font = canvasFontSpec(fontId, fontSize);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  // Strong halo so lettering reads on light mannequin skin
  ctx.strokeStyle = "rgba(255, 250, 240, 0.55)";
  ctx.lineWidth = Math.max(5, fontSize * 0.1);
  ctx.strokeText(display, cx, cy);

  ctx.fillStyle = inkColor;
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 1;
  ctx.fillText(display, cx, cy);
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.5;
  ctx.fillText(display, cx + 0.4, cy + 0.5);
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function makeMannequinSkin(hex: string) {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: 0.58,
    metalness: 0.02,
    envMapIntensity: 0.3,
  });
  mat.emissive = new THREE.Color(hex).multiplyScalar(0.1);
  mat.emissiveIntensity = 0.14;
  return mat;
}

function tintMannequin(mats: THREE.MeshStandardMaterial[], hex: string) {
  const c = new THREE.Color(hex);
  const e = c.clone().multiplyScalar(0.1);
  for (const m of mats) {
    m.color.copy(c);
    m.emissive.copy(e);
    m.emissiveIntensity = 0.14;
  }
}

function FittedModel({ url, skin }: { url: string; skin: string }) {
  const { scene } = useGLTF(url);

  const clone = useMemo(() => {
    const root = cloneSkinned(scene) as THREE.Object3D;
    const mats: THREE.MeshStandardMaterial[] = [];

    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;

      const name = mesh.name.toLowerCase();
      if (
        name.includes("eye") ||
        name.includes("teeth") ||
        name.includes("hair") ||
        name.includes("beard") ||
        name.includes("headwear") ||
        name.includes("glasses") ||
        name.includes("outfit") ||
        name.includes("footwear")
      ) {
        mesh.visible = false;
        return;
      }

      mesh.visible = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mat = makeMannequinSkin("#c4a07a");
      mesh.material = mat;
      mats.push(mat);
    });

    root.userData.mannequinMats = mats;
    return root;
  }, [scene, url]);

  useLayoutEffect(() => {
    const mats = (clone.userData.mannequinMats ?? []) as THREE.MeshStandardMaterial[];
    tintMannequin(mats, skin);
    invalidate();
  }, [skin, clone]);

  useEffect(
    () => () => {
      const mats = (clone.userData.mannequinMats ?? []) as THREE.MeshStandardMaterial[];
      for (const m of mats) m.dispose();
      clone.userData.mannequinMats = [];
    },
    [clone],
  );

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
    const geo = new THREE.PlaneGeometry(w, h, 16, 4);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = x / (w / 2);
      const ny = y / (h / 2);
      pos.setZ(i, curve * (1 - nx * nx) - 0.022 * ny * ny);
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
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        depthTest
        side={THREE.DoubleSide}
        opacity={0.96}
        toneMapped={false}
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
    group.current.rotation.y += Math.sin(performance.now() * 0.0002) * 0.00006;
    invalidate();
  });

  useEffect(() => {
    invalidate();
  }, [gender, tattooText, tattooSize, inkColor, focus, fontId, skinTone]);

  return (
    <group ref={group}>
      <group scale={fit.scale} position={fit.position} rotation={fit.rotation}>
        <FittedModel key={`${url}-${gender}`} url={url} skin={skinTone} />
        <ContourTattoo pose={pose} tattooSize={tattooSize} texture={tattooTexture} />
      </group>
    </group>
  );
}

useGLTF.preload(MODEL.man);
