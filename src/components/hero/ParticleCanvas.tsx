"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  particleFragmentShader,
  particleVertexShader,
} from "@/lib/particles/particleShaders";
import type { PortraitParticleData } from "@/lib/particles/particleUtils";

export type ParticlePhysicsMode = "repel" | "vortex" | "attract";

export interface PointerState {
  ndcX: number;
  ndcY: number;
  active: boolean;
}

export interface ShockwavePulse {
  id: number;
  ndcX: number;
  ndcY: number;
}

export interface ParticlePhysicsConfig {
  cursorInteraction: boolean;
  cursorRadius: number;
  cursorStrength: number;
  springStiffness: number;
  dampingRate: number;
  maxDisplacement: number;
}

export const DEFAULT_PHYSICS_CONFIG: ParticlePhysicsConfig = {
  cursorInteraction: true,
  cursorRadius: 0.85,
  cursorStrength: 18.0,
  springStiffness: 16.5,
  dampingRate: 5.8,
  maxDisplacement: 0.88,
};

interface ParticlePointsProps {
  particleData: PortraitParticleData;
  revealActive: boolean;
  interactiveActive: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  dpr: number;
  paused?: boolean;
  physicsMode: ParticlePhysicsMode;
  pointerRef: React.MutableRefObject<PointerState>;
  shockwaveRef: React.MutableRefObject<ShockwavePulse | null>;
  physicsConfig: ParticlePhysicsConfig;
  onAssembled: () => void;
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function ParticlePoints({
  particleData,
  revealActive,
  interactiveActive,
  reducedMotion,
  isMobile,
  dpr,
  paused = false,
  physicsMode,
  pointerRef,
  shockwaveRef,
  physicsConfig,
  onAssembled,
}: ParticlePointsProps) {
  const { size, viewport } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  const assemblyTimeRef = useRef(0);
  const assembledFiredRef = useRef(false);
  const pointerStrengthRef = useRef(0);
  const hoverScaleRef = useRef(0);
  const smoothPointerLocalRef = useRef({ x: 0, y: 0 });
  const prevPointerLocalRef = useRef({ x: 0, y: 0 });
  const lastShockwaveIdRef = useRef(0);
  const activeShockwaveRef = useRef<{
    active: boolean;
    x: number;
    y: number;
    radius: number;
    strength: number;
  }>({ active: false, x: 0, y: 0, radius: 0, strength: 0 });

  const simRef = useRef<{
    currentPositions: Float32Array;
    velocities: Float32Array;
    energies: Float32Array;
  } | null>(null);

  const simBundle = useMemo(() => {
    const currentPositions = new Float32Array(
      reducedMotion
        ? particleData.targetPositions
        : particleData.scatterPositions,
    );
    const velocities = new Float32Array(particleData.count * 3);
    const energies = new Float32Array(particleData.count);

    const geo = new THREE.BufferGeometry();

    const posAttr = new THREE.BufferAttribute(currentPositions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);

    const energyAttr = new THREE.BufferAttribute(energies, 1);
    energyAttr.setUsage(THREE.DynamicDrawUsage);

    geo.setAttribute("position", posAttr);
    geo.setAttribute("aSize", new THREE.BufferAttribute(particleData.sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(particleData.alphas, 1));
    geo.setAttribute("aShade", new THREE.BufferAttribute(particleData.shades, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(particleData.seeds, 1));
    geo.setAttribute("aEnergy", energyAttr);

    return {
      geometry: geo,
      buffers: {
        currentPositions,
        velocities,
        energies,
      },
    };
  }, [particleData, reducedMotion]);

  const { geometry, buffers } = simBundle;

  useEffect(() => {
    simRef.current = buffers;
  }, [buffers]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uSizeScale: { value: isMobile ? 1.15 : 1.0 },
      uOpacity: { value: reducedMotion ? 1 : 0.48 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerActive: { value: 0 },
      uInteractionRadius: { value: physicsConfig.cursorRadius },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    const mat = materialRef.current;
    if (mat) {
      mat.uniforms.uPixelRatio.value = dpr;
      mat.uniforms.uSizeScale.value = isMobile ? 1.15 : 1.0;
      mat.uniforms.uInteractionRadius.value = physicsConfig.cursorRadius;
    }
  }, [dpr, isMobile, physicsConfig.cursorRadius]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    const mat = materialRef.current;
    return () => {
      mat?.dispose();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion && revealActive && !assembledFiredRef.current) {
      assembledFiredRef.current = true;
      onAssembled();
    }
  }, [onAssembled, reducedMotion, revealActive]);

  useFrame((state, rawDelta) => {
    const points = pointsRef.current;
    const mat = materialRef.current;
    const sim = simRef.current;
    if (!points || !mat || !sim || paused) return;

    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const isDesktopLayout = size.width >= 1024;

    const targetPortraitHeight = isDesktopLayout
      ? viewport.height * 0.88
      : viewport.height * 0.56;
    const baseScale = Math.min(
      targetPortraitHeight / particleData.worldHeight,
      (viewport.width * (isDesktopLayout ? 0.54 : 0.88)) / particleData.worldWidth,
    );

    const posX = isDesktopLayout ? viewport.width * 0.19 : 0;
    const posY = isDesktopLayout ? -viewport.height * 0.01 : viewport.height * 0.15;

    mat.uniforms.uTime.value = reducedMotion ? 0 : elapsed;

    if (!revealActive) {
      points.scale.setScalar(baseScale * 1.15);
      points.position.set(0, 0, 0);
      points.rotation.y = reducedMotion ? 0 : Math.sin(elapsed * 0.4) * 0.18;
      points.rotation.x = reducedMotion ? 0 : Math.cos(elapsed * 0.3) * 0.06;
      mat.uniforms.uOpacity.value = reducedMotion ? 0 : 0.55;
      mat.uniforms.uPointerActive.value = 0;

      if (!reducedMotion) {
        const { count, scatterPositions, seeds } = particleData;
        const { currentPositions } = sim;
        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          const seed = seeds[i];
          const sx = scatterPositions[i3];
          const sy = scatterPositions[i3 + 1];
          const sz = scatterPositions[i3 + 2];
          currentPositions[i3] = sx + Math.sin(elapsed * 0.8 + seed * 6.28) * 0.18;
          currentPositions[i3 + 1] = sy + Math.cos(elapsed * 0.65 + seed * 9.42) * 0.18;
          currentPositions[i3 + 2] = sz + Math.sin(elapsed * 0.5 + seed * 4.1) * 0.2;
        }
        (geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
      }
      return;
    }

    if (reducedMotion) {
      points.scale.setScalar(baseScale);
      points.position.set(posX, posY, 0);
      points.rotation.set(0, 0, 0);
      mat.uniforms.uOpacity.value = 1;
      mat.uniforms.uPointerActive.value = 0;
      return;
    }

    const totalAssemblyDuration = 1.95;
    if (assemblyTimeRef.current < totalAssemblyDuration) {
      assemblyTimeRef.current = Math.min(
        totalAssemblyDuration,
        assemblyTimeRef.current + delta,
      );
    }

    const globalProgress = assemblyTimeRef.current / totalAssemblyDuration;
    mat.uniforms.uOpacity.value = 0.55 + Math.min(0.45, globalProgress * 0.6);

    if (globalProgress >= 0.85 && !assembledFiredRef.current) {
      assembledFiredRef.current = true;
      onAssembled();
    }

    const pointer = pointerRef.current;
    const interactionEnabled = interactiveActive && physicsConfig.cursorInteraction;
    const isHoveringPortrait =
      interactionEnabled &&
      pointer.active &&
      (!isDesktopLayout || pointer.ndcX > -0.22);

    const targetHover = isHoveringPortrait ? 1 : 0;
    hoverScaleRef.current +=
      (targetHover - hoverScaleRef.current) * Math.min(1, delta * 7.5);

    const activeScale = baseScale * (1 + hoverScaleRef.current * 0.055);
    points.scale.setScalar(activeScale);
    points.position.set(posX, posY, 0);

    const targetRotY = interactionEnabled && pointer.active ? pointer.ndcX * 0.085 : 0;
    const targetRotX = interactionEnabled && pointer.active ? -pointer.ndcY * 0.06 : 0;
    points.rotation.y += (targetRotY - points.rotation.y) * Math.min(1, delta * 5.5);
    points.rotation.x += (targetRotX - points.rotation.x) * Math.min(1, delta * 5.5);

    const worldPointerX = pointer.ndcX * (viewport.width * 0.5);
    const worldPointerY = pointer.ndcY * (viewport.height * 0.5);
    const localPointerX = (worldPointerX - posX) / Math.max(activeScale, 0.001);
    const localPointerY = (worldPointerY - posY) / Math.max(activeScale, 0.001);

    const targetPointerActive = interactionEnabled && pointer.active ? 1 : 0;
    pointerStrengthRef.current +=
      (targetPointerActive - pointerStrengthRef.current) * Math.min(1, delta * 10);

    prevPointerLocalRef.current.x = smoothPointerLocalRef.current.x;
    prevPointerLocalRef.current.y = smoothPointerLocalRef.current.y;

    smoothPointerLocalRef.current.x +=
      (localPointerX - smoothPointerLocalRef.current.x) * Math.min(1, delta * 22);
    smoothPointerLocalRef.current.y +=
      (localPointerY - smoothPointerLocalRef.current.y) * Math.min(1, delta * 22);

    const pxCursor = smoothPointerLocalRef.current.x;
    const pyCursor = smoothPointerLocalRef.current.y;
    const cursorVx =
      (pxCursor - prevPointerLocalRef.current.x) / Math.max(delta, 0.004);
    const cursorVy =
      (pyCursor - prevPointerLocalRef.current.y) / Math.max(delta, 0.004);

    const pActive = pointerStrengthRef.current;

    mat.uniforms.uPointer.value.set(pxCursor, pyCursor);
    mat.uniforms.uPointerActive.value = pActive;

    const incomingPulse = shockwaveRef.current;
    if (incomingPulse && incomingPulse.id !== lastShockwaveIdRef.current) {
      lastShockwaveIdRef.current = incomingPulse.id;
      const clickWorldX = incomingPulse.ndcX * (viewport.width * 0.5);
      const clickWorldY = incomingPulse.ndcY * (viewport.height * 0.5);
      activeShockwaveRef.current = {
        active: true,
        x: (clickWorldX - posX) / Math.max(activeScale, 0.001),
        y: (clickWorldY - posY) / Math.max(activeScale, 0.001),
        radius: 0.05,
        strength: 26.0,
      };
    }

    const shock = activeShockwaveRef.current;
    if (shock.active) {
      shock.radius += delta * 3.4;
      shock.strength *= Math.exp(-delta * 1.9);
      if (shock.radius > 4.2 || shock.strength < 0.4) {
        shock.active = false;
      }
    }

    const {
      cursorRadius,
      cursorStrength,
      springStiffness,
      dampingRate,
      maxDisplacement,
    } = physicsConfig;

    const radiusSq = cursorRadius * cursorRadius;
    const maxDispSq = maxDisplacement * maxDisplacement;
    const damp = Math.exp(-dampingRate * delta);

    const { count, targetPositions, scatterPositions, seeds } = particleData;
    const { currentPositions, velocities, energies } = sim;

    const assembling = assemblyTimeRef.current < totalAssemblyDuration;
    const shockBand = 0.28;
    const shockMinR = Math.max(0, shock.radius - shockBand);
    const shockMaxR = shock.radius + shockBand;
    const shockMinSq = shockMinR * shockMinR;
    const shockMaxSq = shockMaxR * shockMaxR;

    const wakeClampedVx = Math.max(-14, Math.min(14, cursorVx * 0.14));
    const wakeClampedVy = Math.max(-14, Math.min(14, cursorVy * 0.14));

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const tx = targetPositions[i3];
      const ty = targetPositions[i3 + 1];
      const tz = targetPositions[i3 + 2];

      let rx = tx;
      let ry = ty;
      let rz = tz;

      if (assembling) {
        const delay = seeds[i] * 0.28;
        const localT = Math.max(
          0,
          Math.min(1, (globalProgress - delay) / (1 - delay)),
        );
        const eased = easeOutExpo(localT);
        const sx = scatterPositions[i3];
        const sy = scatterPositions[i3 + 1];
        const sz = scatterPositions[i3 + 2];
        rx = sx + (tx - sx) * eased;
        ry = sy + (ty - sy) * eased;
        rz = sz + (tz - sz) * eased;
      }

      let px = currentPositions[i3];
      let py = currentPositions[i3 + 1];
      let pz = currentPositions[i3 + 2];

      let vx = velocities[i3];
      let vy = velocities[i3 + 1];
      let vz = velocities[i3 + 2];

      if (!assembling && !shock.active) {
        const nearCursor =
          interactionEnabled &&
          pActive > 0.01 &&
          Math.abs(px - pxCursor) < cursorRadius &&
          Math.abs(py - pyCursor) < cursorRadius;
        const settled =
          Math.abs(px - tx) +
            Math.abs(py - ty) +
            Math.abs(pz - tz) +
            Math.abs(vx) +
            Math.abs(vy) +
            Math.abs(vz) <
          0.0012;

        if (!nearCursor && settled) {
          if (energies[i] !== 0) energies[i] = 0;
          continue;
        }
      }

      if (interactionEnabled && pActive > 0.01) {
        const dx = px - pxCursor;
        const dy = py - pyCursor;
        const distSq = dx * dx + dy * dy;

        if (distSq < radiusSq && distSq > 0.000001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / cursorRadius;
          const falloffSq = falloff * falloff;
          const invDist = 1 / dist;
          const nx = dx * invDist;
          const ny = dy * invDist;

          if (physicsMode === "vortex") {
            const swirlForce = falloff * cursorStrength * 1.45 * pActive * delta;
            vx += (-ny + nx * 0.25) * swirlForce + wakeClampedVx * falloff * delta;
            vy += (nx + ny * 0.25) * swirlForce + wakeClampedVy * falloff * delta;
            vz += falloffSq * cursorStrength * 0.38 * pActive * delta;
          } else if (physicsMode === "attract") {
            const pullForce = falloffSq * cursorStrength * 0.95 * pActive * delta;
            vx += (-nx - ny * 0.22) * pullForce + wakeClampedVx * falloff * delta;
            vy += (-ny + nx * 0.22) * pullForce + wakeClampedVy * falloff * delta;
            vz += falloff * cursorStrength * 0.35 * pActive * delta;
          } else {
            const impulse = falloffSq * cursorStrength * pActive * delta;
            const swirlSign = seeds[i] > 0.5 ? 1 : -1;
            vx +=
              (nx - ny * 0.18 * swirlSign) * impulse +
              wakeClampedVx * falloffSq * delta;
            vy +=
              (ny + nx * 0.18 * swirlSign) * impulse +
              wakeClampedVy * falloffSq * delta;
            vz += falloff * impulse * 0.3;
          }
        }
      }

      if (shock.active && !assembling) {
        const sdx = px - shock.x;
        const sdy = py - shock.y;
        const sDistSq = sdx * sdx + sdy * sdy;
        if (sDistSq > shockMinSq && sDistSq < shockMaxSq && sDistSq > 0.00001) {
          const sDist = Math.sqrt(sDistSq);
          const waveFactor = 1 - Math.abs(sDist - shock.radius) / shockBand;
          const sForce = waveFactor * shock.strength * delta;
          const inv = 1 / sDist;
          vx += sdx * inv * sForce;
          vy += sdy * inv * sForce;
          vz += waveFactor * shock.strength * 0.35 * delta;
        }
      }

      const stiffness = assembling ? springStiffness * 1.4 : springStiffness;
      vx += (rx - px) * stiffness * delta;
      vy += (ry - py) * stiffness * delta;
      vz += (rz - pz) * stiffness * delta;

      vx *= damp;
      vy *= damp;
      vz *= damp;

      px += vx * delta;
      py += vy * delta;
      pz += vz * delta;

      if (!assembling) {
        const offX = px - tx;
        const offY = py - ty;
        const offZ = pz - tz;
        const offSq = offX * offX + offY * offY + offZ * offZ;
        if (offSq > maxDispSq) {
          const ratio = maxDisplacement / Math.sqrt(offSq);
          px = tx + offX * ratio;
          py = ty + offY * ratio;
          pz = tz + offZ * ratio;
        }
        energies[i] = Math.min(1, Math.sqrt(offSq) / maxDisplacement);
      } else {
        energies[i] = 0;
      }

      currentPositions[i3] = px;
      currentPositions[i3 + 1] = py;
      currentPositions[i3 + 2] = pz;

      velocities[i3] = vx;
      velocities[i3 + 1] = vy;
      velocities[i3 + 2] = vz;
    }

    const posAttribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    const energyAttribute = geometry.getAttribute("aEnergy") as THREE.BufferAttribute;
    posAttribute.needsUpdate = true;
    energyAttribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={particleVertexShader}
        fragmentShader={particleFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  );
}

interface ParticleCanvasProps {
  particleData: PortraitParticleData;
  revealActive: boolean;
  interactiveActive: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  dpr: number;
  paused?: boolean;
  physicsMode: ParticlePhysicsMode;
  pointerRef: React.MutableRefObject<PointerState>;
  shockwaveRef: React.MutableRefObject<ShockwavePulse | null>;
  physicsConfig?: ParticlePhysicsConfig;
  onAssembled: () => void;
  onWebGLError: () => void;
}

export default function ParticleCanvas({
  particleData,
  revealActive,
  interactiveActive,
  reducedMotion,
  isMobile,
  dpr,
  paused = false,
  physicsMode,
  pointerRef,
  shockwaveRef,
  physicsConfig = DEFAULT_PHYSICS_CONFIG,
  onAssembled,
  onWebGLError,
}: ParticleCanvasProps) {
  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 0, 6.2], fov: 42, near: 0.1, far: 50 }}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ background: "transparent", width: "100%", height: "100%" }}
      onCreated={({ gl }) => {
        const handleLost = (event: Event) => {
          event.preventDefault();
          onWebGLError();
        };
        gl.domElement.addEventListener("webglcontextlost", handleLost, false);
      }}
    >
      <ParticlePoints
        particleData={particleData}
        revealActive={revealActive}
        interactiveActive={interactiveActive}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
        dpr={dpr}
        paused={paused}
        physicsMode={physicsMode}
        pointerRef={pointerRef}
        shockwaveRef={shockwaveRef}
        physicsConfig={physicsConfig}
        onAssembled={onAssembled}
      />
    </Canvas>
  );
}
