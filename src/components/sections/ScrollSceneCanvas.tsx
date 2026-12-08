"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";

interface ScrollWorldProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}

interface CodeSnippetSpec {
  filename: string;
  lines: string[];
  x: number;
  y: number;
  z: number;
  rotY: number;
  rotX: number;
}

const CODE_PANELS: CodeSnippetSpec[] = [
  {
    filename: "profile.ts",
    lines: [
      "export interface Engineer {",
      "  name: 'Sammed Hunchimare';",
      "  role: 'Front-End Developer';",
      "  experienceYears: 4;",
      "  location: 'Bengaluru, IN';",
      "  stack: ['React', 'Next.js', 'TS'];",
      "}",
    ],
    x: -2.75,
    y: 1.1,
    z: -3.4,
    rotY: 0.34,
    rotX: 0.06,
  },
  {
    filename: "buddyloan.tsx",
    lines: [
      "async function fetchCreditEligibility(id: string) {",
      "  const res = await api.get(`/credit/${id}`);",
      "  return {",
      "    score: res.data.score,",
      "    eligible: res.data.offers.length > 0,",
      "    realtime: true,",
      "  };",
      "}",
    ],
    x: 2.85,
    y: -1.9,
    z: -3.8,
    rotY: -0.36,
    rotX: 0.04,
  },
  {
    filename: "conferbot.flow.ts",
    lines: [
      "const builderNodes = useNodesState([",
      "  { id: 'trigger', type: 'start' },",
      "  { id: 'webhook', type: 'restApi' },",
      "  { id: 'reply',   type: 'message' },",
      "]);",
      "// ReactFlow visual no-code engine",
      "export const FlowCanvas = () => <ReactFlow />;",
    ],
    x: -2.8,
    y: -5.1,
    z: -3.6,
    rotY: 0.32,
    rotX: -0.05,
  },
  {
    filename: "stack.config.json",
    lines: [
      "{",
      '  "core": ["React.js", "Next.js", "TypeScript"],',
      '  "state": ["Redux", "ReactFlow", "Router v6"],',
      '  "ui": ["Tailwind CSS", "shadcn/ui", "SASS"],',
      '  "data": ["REST APIs", "Axios", "MongoDB"],',
      '  "mobile": "React Native"',
      "}",
    ],
    x: 2.7,
    y: -8.2,
    z: -3.5,
    rotY: -0.32,
    rotX: 0.05,
  },
  {
    filename: "petcare.api.ts",
    lines: [
      "export async function POST(req: Request) {",
      "  const payload = await req.json();",
      "  const db = await connectMongo();",
      "  await db.collection('care').insertOne(payload);",
      "  return Response.json({ ok: true });",
      "}",
    ],
    x: -2.4,
    y: -11.3,
    z: -3.9,
    rotY: 0.28,
    rotX: -0.04,
  },
];

function deterministicRand(i: number, salt: number): number {
  const h = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

function createCodePanelTexture(spec: CodeSnippetSpec): THREE.CanvasTexture {
  const w = 1024;
  const h = 576;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Obsidian translucent glass card background
    ctx.fillStyle = "rgba(8, 8, 10, 0.86)";
    ctx.fillRect(0, 0, w, h);

    // Subtle crisp top bar & hairline border
    ctx.strokeStyle = "rgba(255, 255, 255, 0.26)";
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fillRect(2, 2, w - 4, 54);
    ctx.beginPath();
    ctx.moveTo(2, 56);
    ctx.lineTo(w - 2, 56);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.stroke();

    // Window dots
    for (let d = 0; d < 3; d++) {
      ctx.beginPath();
      ctx.arc(32 + d * 22, 29, 5.5, 0, Math.PI * 2);
      ctx.fillStyle =
        d === 0 ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.25)";
      ctx.fill();
    }

    // Filename header
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.font = "500 20px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(spec.filename, 114, 36);

    // Code lines with line numbers
    ctx.font = "400 24px ui-monospace, SFMono-Regular, Menlo, monospace";
    spec.lines.forEach((line, idx) => {
      const y = 112 + idx * 54;
      ctx.fillStyle = "rgba(255, 255, 255, 0.26)";
      ctx.fillText(String(idx + 1).padStart(2, "0"), 34, y);

      const isComment = line.trim().startsWith("//");
      ctx.fillStyle = isComment
        ? "rgba(255, 255, 255, 0.42)"
        : "rgba(255, 255, 255, 0.88)";
      ctx.fillText(line, 92, y);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

interface PulseTrack {
  x: number;
  yStart: number;
  yEnd: number;
  z: number;
  speed: number;
  phase: number;
}

function ScrollWorld({
  scrollProgressRef,
  pointerRef,
  isMobile,
}: ScrollWorldProps) {
  const corridorRef = useRef<THREE.Group>(null);
  const panelRefs = useRef<Array<THREE.Mesh | null>>([]);
  const starsRef = useRef<THREE.Points>(null);
  const pulsesRef = useRef<THREE.Points>(null);

  const smoothScrollRef = useRef(0);
  const prevScrollRef = useRef(0);
  const starPosRef = useRef<Float32Array | null>(null);
  const pulsePosRef = useRef<Float32Array | null>(null);

  const resources = useMemo(() => {
    // 1. 3D Code Editor Panel Textures & Shared Plane Geometry
    const panelGeo = new THREE.PlaneGeometry(3.55, 2.0);
    const panelMaterials = CODE_PANELS.map((spec) => {
      const tex = createCodePanelTexture(spec);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: isMobile ? 0.34 : 0.48,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      return { tex, mat };
    });

    // 2. 3D Manhattan Circuit / Git-Commit Network Traces
    const lineVertices: number[] = [];
    const tracks: PulseTrack[] = [];
    const trackCount = isMobile ? 12 : 24;

    for (let t = 0; t < trackCount; t++) {
      const x = (deterministicRand(t, 1) - 0.5) * (isMobile ? 6.5 : 12.0);
      const z = -4.2 - deterministicRand(t, 2) * 4.5;
      const yTop = 5.5 - deterministicRand(t, 3) * 4.0;
      const yMid = yTop - (2.5 + deterministicRand(t, 4) * 5.0);
      const jog = (deterministicRand(t, 5) > 0.5 ? 1 : -1) * (0.6 + deterministicRand(t, 6) * 1.1);
      const yBottom = -16.0;

      // Vertical segment -> 90/45 deg branch jog -> vertical tail
      lineVertices.push(x, yTop, z, x, yMid, z);
      lineVertices.push(x, yMid, z, x + jog, yMid - Math.abs(jog) * 0.65, z);
      lineVertices.push(
        x + jog,
        yMid - Math.abs(jog) * 0.65,
        z,
        x + jog,
        yBottom,
        z,
      );

      tracks.push({
        x,
        yStart: yTop,
        yEnd: yBottom,
        z,
        speed: 0.12 + deterministicRand(t, 7) * 0.16,
        phase: deterministicRand(t, 8),
      });
    }

    const circuitGeo = new THREE.BufferGeometry();
    circuitGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(lineVertices, 3),
    );
    const circuitMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.1,
    });

    // Travelling bright signal nodes along circuit traces
    const pulsePositions = new Float32Array(tracks.length * 3);
    const pulseGeo = new THREE.BufferGeometry();
    const pulseAttr = new THREE.BufferAttribute(pulsePositions, 3);
    pulseAttr.setUsage(THREE.DynamicDrawUsage);
    pulseGeo.setAttribute("position", pulseAttr);
    const pulseMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: isMobile ? 0.085 : 0.065,
      transparent: true,
      opacity: 0.78,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // 3. Subtle 3D Monochrome Starfield / Matrix Dust
    const starCount = isMobile ? 600 : 1400;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      starPositions[i3] = (deterministicRand(i, 21) - 0.5) * 18;
      starPositions[i3 + 1] = 6.0 - deterministicRand(i, 22) * 24;
      starPositions[i3 + 2] = -12 + deterministicRand(i, 23) * 14;
    }
    const starGeo = new THREE.BufferGeometry();
    const starAttr = new THREE.BufferAttribute(starPositions, 3);
    starAttr.setUsage(THREE.DynamicDrawUsage);
    starGeo.setAttribute("position", starAttr);
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: isMobile ? 0.042 : 0.032,
      transparent: true,
      opacity: 0.45,
      sizeAttenuation: true,
      depthWrite: false,
    });

    return {
      panelGeo,
      panelMaterials,
      circuitGeo,
      circuitMat,
      tracks,
      pulseGeo,
      pulsePositions,
      pulseMat,
      starGeo,
      starPositions,
      starMat,
    };
  }, [isMobile]);

  useEffect(() => {
    starPosRef.current = resources.starPositions;
    pulsePosRef.current = resources.pulsePositions;
    return () => {
      resources.panelGeo.dispose();
      resources.panelMaterials.forEach(({ tex, mat }) => {
        tex.dispose();
        mat.dispose();
      });
      resources.circuitGeo.dispose();
      resources.circuitMat.dispose();
      resources.pulseGeo.dispose();
      resources.pulseMat.dispose();
      resources.starGeo.dispose();
      resources.starMat.dispose();
    };
  }, [resources]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;

    const targetScroll = scrollProgressRef.current;
    prevScrollRef.current = smoothScrollRef.current;
    smoothScrollRef.current +=
      (targetScroll - smoothScrollRef.current) * Math.min(1, delta * 8.0);

    const p = smoothScrollRef.current;
    const scrollVel = (p - prevScrollRef.current) / Math.max(delta, 0.005);

    // Move vertical 3D corridor smoothly upward as user scrolls down (camera descends through code layers)
    if (corridorRef.current) {
      corridorRef.current.position.y = p * 12.2;
      corridorRef.current.rotation.y = pointerRef.current.x * 0.04;
      corridorRef.current.rotation.x = -pointerRef.current.y * 0.03;
    }

    // Subtle floating motion & cursor tilt on individual 3D code panes
    panelRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const spec = CODE_PANELS[idx];
      if (!spec) return;
      mesh.position.y = spec.y + Math.sin(elapsed * 0.65 + idx * 1.4) * 0.1;
      mesh.rotation.y =
        spec.rotY + pointerRef.current.x * 0.12 + Math.sin(elapsed * 0.3 + idx) * 0.03;
      mesh.rotation.x = spec.rotX - pointerRef.current.y * 0.08;
    });

    // Update travelling signal pulses along circuit traces
    const pulsePositions = pulsePosRef.current;
    if (pulsesRef.current && pulsePositions) {
      const { tracks } = resources;
      for (let i = 0; i < tracks.length; i++) {
        const tr = tracks[i];
        const progress = (elapsed * tr.speed + tr.phase + p * 1.2) % 1;
        pulsePositions[i * 3] = tr.x;
        pulsePositions[i * 3 + 1] =
          tr.yStart + (tr.yEnd - tr.yStart) * progress;
        pulsePositions[i * 3 + 2] = tr.z + 0.02;
      }
      (
        pulsesRef.current.geometry.getAttribute(
          "position",
        ) as THREE.BufferAttribute
      ).needsUpdate = true;
    }

    // Stream background depth stars with scroll velocity
    const starPositions = starPosRef.current;
    if (starsRef.current && starPositions) {
      const count = starPositions.length / 3;
      const speedZ = delta * 0.3 + scrollVel * delta * 12.0;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        let z = starPositions[i3 + 2] + speedZ;
        if (z > 2) z -= 14;
        if (z < -12) z += 14;
        starPositions[i3 + 2] = z;
      }
      (
        starsRef.current.geometry.getAttribute(
          "position",
        ) as THREE.BufferAttribute
      ).needsUpdate = true;
    }

    const cam = state.camera;
    cam.position.x += (pointerRef.current.x * 0.45 - cam.position.x) * 0.05;
    cam.position.y += (pointerRef.current.y * 0.25 - cam.position.y) * 0.05;
    cam.lookAt(0, 0, -4.0);
  });

  return (
    <>
      <points
        ref={starsRef}
        geometry={resources.starGeo}
        material={resources.starMat}
        frustumCulled={false}
      />

      <group ref={corridorRef}>
        {/* 3D Developer Code Editor Panels */}
        {CODE_PANELS.map((spec, idx) => (
          <mesh
            key={spec.filename}
            ref={(el) => {
              panelRefs.current[idx] = el;
            }}
            geometry={resources.panelGeo}
            material={resources.panelMaterials[idx].mat}
            position={[
              isMobile ? spec.x * 0.55 : spec.x,
              spec.y,
              spec.z,
            ]}
            rotation={[spec.rotX, spec.rotY, 0]}
            scale={isMobile ? 0.72 : 1}
          />
        ))}

        {/* 3D Manhattan Circuit / Git-Branch Traces */}
        <lineSegments
          geometry={resources.circuitGeo}
          material={resources.circuitMat}
        />

        {/* Travelling Data Pulses */}
        <points
          ref={pulsesRef}
          geometry={resources.pulseGeo}
          material={resources.pulseMat}
          frustumCulled={false}
        />
      </group>
    </>
  );
}

interface ScrollSceneCanvasProps {
  active: boolean;
  dpr: number;
  isMobile: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

export default function ScrollSceneCanvas({
  active,
  dpr,
  isMobile,
  scrollProgressRef,
  pointerRef,
}: ScrollSceneCanvasProps) {
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 5.0], fov: 46, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ background: "transparent", width: "100%", height: "100%" }}
    >
      <ScrollWorld
        scrollProgressRef={scrollProgressRef}
        pointerRef={pointerRef}
        isMobile={isMobile}
      />
    </Canvas>
  );
}
