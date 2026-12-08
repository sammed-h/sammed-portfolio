# Cinematic Hero V2 — Kinetic Text Intro → Text-to-Particle Morph → 3D Depth Portrait

Technical documentation for the upgraded 4-stage hero in this Next.js portfolio:

1. **Kinetic Word Storm intro** (GSAP, 3D camera-fly typography)
2. **Text → Particle Morph** (the words themselves become the particle cloud)
3. **Portrait Assembly** (particles fly into the stipple portrait)
4. **Interactive 3D Depth Portrait** (depth-displaced particles, parallax, bloom, GPU physics)

> Goal: the first 3 seconds must grab attention, and the portrait must feel like a *volume* you can move around in, not a flat picture made of dots.

---

## High-Level Flow

```mermaid
flowchart LR
    A["Stage 1: Kinetic Word Storm (0 – 3.4s)"] -->|"words collapse into name lockup"| B["Stage 2: Text → Particle Morph (3.4 – 4.4s)"]
    B -->|"particles re-target to portrait"| C["Stage 3: Portrait Assembly (4.4 – 6.2s)"]
    C -->|"globalProgress >= 0.85"| D["Stage 4: Interactive 3D Depth Portrait"]
    D -->|"Pointer / Gyro"| E["Parallax + Depth Tilt + Repel / Vortex / Attract"]
    D -->|"Click / Tap"| F["Shockwave + Chromatic Ring"]
    D -->|"Scroll"| G["Portrait disperses into next section"]
```

`HeroStage` becomes: `"intro" | "morph" | "assembling" | "interactive"`.

---

## Core Files

| Layer | File | Responsibility |
| --- | --- | --- |
| Orchestrator | `src/components/hero/HeroSection.tsx` | Owns `HeroStage`, pointer/touch/gyro NDC tracking, click shockwaves, `physicsMode`, scroll progress. |
| Stage 1 Timeline | `src/lib/animations/introTimeline.ts` | GSAP master timeline: word storm, camera fly-through, lockup, sheen, exit. |
| Stage 1 View | `src/components/hero/IntroAnimation.tsx` | Perspective container, per-word / per-letter DOM spans, skip button, reduced-motion bypass. |
| Text Sampler (new) | `src/lib/particles/textParticles.ts` | Rasterizes the final lockup to an offscreen canvas and returns `textTargets` for the morph. |
| Image + Depth Sampler | `src/lib/particles/particleUtils.ts` | Samples portrait color/luminance **and depth** into typed arrays and builds the underlay canvas. |
| Shaders | `src/lib/particles/particleShaders.ts` | Vertex/fragment shaders: depth displacement, depth-of-field sizing, additive glow, underlay dimming. |
| GPU Simulation (new) | `src/lib/particles/gpgpu.ts` | FBO ping-pong position/velocity textures so 100k+ particles simulate on the GPU. |
| Three.js Engine | `src/components/hero/ParticleCanvas.tsx` | R3F `<Canvas>`, camera rig, bloom post-processing, stage uniforms, disposal. |
| Loader & Fallback | `src/components/hero/ParticlePortrait.tsx` | Dynamic import (`ssr: false`), device-tier resolution, static fallback. |
| Device Tiering | `src/hooks/useDevicePerformance.ts` | WebGL support, viewport class, cores, memory → particle budget, DPR, post-FX on/off. |

---

## 1. Stage 1 — Kinetic Word Storm (the attention grabber)

The old intro was one wordmark fading in. V2 is a **fast, rhythmic typographic burst** where words rush *at* the viewer through 3D space, then lock into your name.

### Concept

- A `perspective: 1200px` stage with a slow camera push-in (`z: 0 → 220`).
- Short, punchy words slam in on the beat (≈0.16s apart), each from a different direction and depth.
- Words alternate between **solid chrome** and **outlined (stroke-only)** to create visual rhythm.
- The last beat collapses all words toward the center and resolves into the name lockup.

### Word Script (edit freely)

```ts
export const INTRO_WORDS = [
  { text: "HELLO.",        style: "outline", from: "left"   },
  { text: "I BUILD",       style: "chrome",  from: "right"  },
  { text: "INTERFACES",    style: "chrome",  from: "bottom" },
  { text: "THAT FEEL",     style: "outline", from: "top"    },
  { text: "ALIVE.",        style: "chrome",  from: "z-deep" },
  { text: "REACT",         style: "outline", from: "z-deep" },
  { text: "NEXT.JS",       style: "chrome",  from: "z-deep" },
  { text: "REACT NATIVE",  style: "outline", from: "z-deep" },
] as const;

export const INTRO_NAME = "SAMMED HUNCHIMARE";
export const INTRO_ROLE = "FRONT-END DEVELOPER · BENGALURU";
```

### Timeline Beats

| Time | Beat | Motion |
| --- | --- | --- |
| `0.00s` | Void | Pure black, single hairline draws from center (`scaleX 0 → 1`, `0.35s`). |
| `0.20s` | Words 1–4 | Per-letter stagger (`0.018s`), `rotateX: -90 → 0`, `z: -600 → 0`, `blur(18px) → 0`, `expo.out`. Each word enters from its `from` direction and **holds ~0.14s** before being pushed back by the next. |
| `1.30s` | Words 5–8 (tunnel) | Words spawn at `z: -2000` and **fly past the camera** (`z: 0 → 900`, `opacity 1 → 0`). Stack of 3–4 words visible at once, creating a tunnel. Camera FOV widens `50° → 75°` for speed feel. |
| `2.40s` | Collapse | All remaining words scale toward the center (`scale: 0.2`, `x/y: 0`, `power4.in`, `0.35s`) with a white flash overlay (`opacity 0 → 0.35 → 0`). |
| `2.75s` | Name lockup | `INTRO_NAME` letters snap in with a **chromatic split** (R/B text-shadow offsets collapse from `±14px → 0`). `INTRO_ROLE` fades in below with `letter-spacing: 0.6em → 0.28em`. |
| `3.05s` | Specular sheen | White gradient beam sweeps once across the lockup (`xPercent: -140 → 180`, `0.55s`). |
| `3.40s` | Exit | `onExitStart()` fires; HeroSection switches to `"morph"`. |

### GSAP Skeleton

```ts
// src/lib/animations/introTimeline.ts
import gsap from "gsap";

export function createIntroTimeline(opts: {
  root: HTMLElement;
  words: HTMLElement[];
  nameLetters: HTMLElement[];
  role: HTMLElement;
  flash: HTMLElement;
  sheen: HTMLElement;
  onExitStart: () => void;
}) {
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

  // Camera push-in for the whole storm
  tl.fromTo(opts.root, { z: 0 }, { z: 220, duration: 2.6, ease: "power1.in" }, 0);

  // Words 1-4: letter-level 3D slam-ins
  opts.words.slice(0, 4).forEach((word, i) => {
    const letters = word.querySelectorAll("[data-l]");
    const t = 0.2 + i * 0.28;
    tl.fromTo(
      letters,
      { rotateX: -90, z: -600, opacity: 0, filter: "blur(18px)" },
      { rotateX: 0, z: 0, opacity: 1, filter: "blur(0px)",
        duration: 0.55, stagger: 0.018 },
      t
    );
    tl.to(word, { z: 400, opacity: 0, duration: 0.3, ease: "power2.in" }, t + 0.42);
  });

  // Words 5-8: tunnel fly-through
  opts.words.slice(4).forEach((word, i) => {
    const t = 1.3 + i * 0.2;
    tl.fromTo(word, { z: -2000, opacity: 0 }, { z: 900, opacity: 1, duration: 0.7, ease: "power2.in" }, t);
    tl.to(word, { opacity: 0, duration: 0.15 }, t + 0.55);
  });

  // Collapse + flash
  tl.to(opts.flash, { opacity: 0.35, duration: 0.12, yoyo: true, repeat: 1 }, 2.4);

  // Name lockup with chromatic split
  tl.fromTo(
    opts.nameLetters,
    { opacity: 0, y: 40, scale: 1.3, textShadow: "14px 0 #f0f, -14px 0 #0ff" },
    { opacity: 1, y: 0, scale: 1, textShadow: "0px 0 #f0f, 0px 0 #0ff",
      duration: 0.7, stagger: 0.025 },
    2.75
  );
  tl.fromTo(opts.role, { opacity: 0, letterSpacing: "0.6em" },
    { opacity: 1, letterSpacing: "0.28em", duration: 0.6 }, 2.95);
  tl.fromTo(opts.sheen, { xPercent: -140 }, { xPercent: 180, duration: 0.55, ease: "power2.inOut" }, 3.05);

  tl.call(opts.onExitStart, [], 3.4);
  return tl;
}
```

### Visual Rules

- **Chrome words**: `.text-glossy-chrome` (multi-stop silver gradient, `background-clip: text`).
- **Outline words**: `-webkit-text-stroke: 1.5px rgba(255,255,255,0.85); color: transparent;`
- Font: a heavy, tightly tracked display face (e.g. `Anton`, `Clash Display`, or `Inter Tight 800`), `font-size: clamp(3rem, 12vw, 11rem)`.
- Live particle cloud (`ParticleCanvas`) stays mounted **behind** the intro on a `bg-black/50 backdrop-blur-[1.5px]` layer and drifts slowly so the scene never feels empty.
- Optional: 20–40ms sound tick per word (muted by default; only after first user gesture).

### Accessibility & Skip

- `Escape`, `Enter`, `Space`, or **Skip Intro** jumps the timeline to the end (`tl.progress(1)`) and goes straight to `"assembling"`.
- `prefers-reduced-motion: reduce` replaces the storm with a single `0.6s` fade of the name lockup.
- Provide a visually-hidden `<h1>` with the real name and role so screen readers never depend on animated letters.
- Return visitors (`sessionStorage.introSeen`) get a shortened 1.2s version.

---

## 2. Stage 2 — Text → Particle Morph

The name lockup does not just fade out; it **disintegrates into the particles that build your face**.

### How it works

1. `textParticles.ts` draws `INTRO_NAME` (and role) to an offscreen canvas at the same size/position as the DOM lockup.
2. It samples opaque pixels into `textTargets` (`Float32Array`, same length as `maxParticles`; surplus particles are assigned random positions inside the text bounding box).
3. On entering `"morph"`:
   - DOM lockup fades to `opacity 0` over `0.25s`.
   - Particles snap to `textTargets` exactly where the letters were (so the swap is invisible).
   - Each particle then releases with a **curl-noise burst** (`uMorph` 0 → 1 over `1.0s`), creating a swirling cloud of white dust.

```glsl
// vertex shader snippet — three-way blend: scatter → text → portrait
vec3 pText     = aTextTarget;
vec3 pPortrait = aTarget;
vec3 swirl     = curlNoise(pText * 0.6 + uTime * 0.25) * 2.4 * sin(uMorph * 3.14159);

vec3 base = mix(pText, pPortrait, easeOutExpo(clamp(uAssemble - aSeed * 0.28, 0.0, 1.0)));
vec3 pos  = base + swirl;
```

---

## 3. Stage 3 — Portrait Assembly

Source asset: `/images/profile-fallback.webp` (`1024×1024` monochrome stipple portrait on pure `#000000`, high contrast, dots concentrated on face, hair, beard, and checked shirt).

### Adaptive Resolution & Budget

| Tier | `maxParticles` | `sampleResolution` | `dpr` | Post-FX |
| --- | --- | --- | --- | --- |
| `high` (desktop) | **90,000** | 440 | `<= 2` | Bloom + DoF |
| `medium` (tablet) | 45,000 | 340 | `<= 1.5` | Bloom |
| `mobile` | 22,000 | 260 | `<= 1.5` | Off |
| `low` | 11,000 | 200 | `1` | Off |

The budget is higher than V1 because physics moves to the GPU (section 4.5).

### Sampling Rules

- `isDarkBackdrop()` checks top-corner luminance (`< 0.16`); pixels with `lum >= 0.085` are sampled directly, preserving eyes, nose, hair, mustache, beard, collar, and shirt checks.
- **Importance sampling**: pixel selection probability is weighted by `lum^1.4`, so bright facial detail (eyes, nose bridge, cheekbones) gets denser particles than flat dark areas.
- Pre-allocate typed arrays once per mount: `targetPositions`, `textTargets`, `scatterPositions`, `sizes`, `alphas`, `shades`, `seeds`, `depths`.
- Assembly timing: `totalAssemblyDuration = 1.8s`, `easeOutExpo`, per-particle stagger `seeds[i] * 0.28`.
- Once `globalProgress >= 0.85`, `onAssembled()` fires once → reveals `HeroContent` and `Navbar`, enables Stage 4.

---

## 4. Stage 4 — Interactive 3D Depth Portrait

This is where the portrait stops feeling flat.

### 4.1 Real Depth, Not Just a Flat Plane

**Problem:** with a pure luminance-to-Z mapping, dark hair and the dark shirt would sink to the back and the face would look like a bumpy mask.

**Solution:** generate a proper depth map once, offline.

1. Run the portrait through a monocular depth model (e.g. Depth Anything V2 / MiDaS).
2. Save as `/images/profile-depth.webp` (grayscale, near = white).
3. `particleUtils.ts` samples both images at the same UVs and writes `targetPositions.z = (depth - 0.5) * depthScale`.

```ts
const DEPTH_SCALE = 1.35;                       // world units front-to-back
const z = (depthSample - 0.5) * DEPTH_SCALE     // face pushes forward
        + (rand(seed) - 0.5) * 0.04;            // micro-jitter so it reads as volume
```

Fallback if the depth map fails to load: `z = (lum - 0.5) * 0.55` (luminance-only, softer).

### 4.2 Camera Rig & Parallax

- Perspective camera (`fov: 38`, `z: 6`) with **damped look-at** toward the pointer:
  - `camera.position.x += (pointer.x * 0.55 - camera.position.x) * 0.06`
  - `camera.position.y += (pointer.y * 0.35 - camera.position.y) * 0.06`
  - `camera.lookAt(0, 0, 0)`
- Because every particle has real Z, moving the camera produces **true parallax** (nose and chin shift against ears and shoulders).
- Mobile: use `DeviceOrientationEvent` (gyro) for the same rig, requested on first tap (iOS permission).
- Idle: when the pointer is still for >2s, a slow Lissajous orbit (`±0.12 rad`) keeps the portrait alive.

### 4.3 Depth-Aware Shader Look

```glsl
// particleVertexShader (excerpt)
uniform float uFocus;       // focal plane, follows hover point depth
uniform float uAperture;    // 0.0 = everything sharp, 1.0 = strong DoF

float depthN = (pos.z + uDepthScale * 0.5) / uDepthScale;       // 0..1
float coc    = abs(depthN - uFocus) * uAperture;                // circle of confusion

float sizeBoost = 1.0
                + proximity * 1.45          // dots swell near cursor
                + aEnergy   * 0.95          // dots swell when disturbed
                + coc       * 2.2;          // out-of-focus dots become soft & larger

gl_PointSize = aSize * sizeBoost * uPixelRatio * (300.0 / -mvPosition.z);

vShade = mix(0.55, 1.0, depthN)             // nearer = brighter (fake lighting)
       + proximity * 0.35;
vSoft  = coc;                               // fragment shader softens edge using vSoft
```

```glsl
// particleFragmentShader (excerpt)
float d    = length(gl_PointCoord - 0.5);
float edge = mix(0.03, 0.48, vSoft);               // sharp dots in focus, soft bokeh out of focus
float a    = (1.0 - smoothstep(0.5 - edge, 0.5, d)) * vAlpha * mix(1.0, 0.45, vSoft);
gl_FragColor = vec4(vec3(vShade), a);
```

- **Additive blending** (`THREE.AdditiveBlending`, `depthWrite: false`) so overlapping dots glow, giving the stipple a luminous look.
- **Rim light**: edge particles (silhouette of hair and shoulders, detected by depth gradient at sample time) get `+0.25` shade for a cinematic outline.
- **Focus follows cursor**: `uFocus` eases toward the depth under the pointer, so hovering the eyes pulls them into crisp focus while shoulders blur softly.

### 4.4 Layered Depth (Foreground Dust + Background Haze)

- **Foreground dust**: ~1,500 tiny particles at `z: +1.5..+3.0` drifting slowly with 2× parallax, giving strong depth separation.
- **Background haze**: ~2,500 larger, dim particles at `z: -3..-6` with 0.4× parallax.
- Both layers share the same shader with different `uLayer` uniforms; no extra draw calls beyond one `Points` object.

### 4.5 GPU Physics (GPGPU)

CPU `for` loops cap out around 50k particles. V2 moves simulation to the GPU:

- Two `FloatType` textures (position, velocity) ping-pong through a fragment-shader simulation pass each frame.
- The vertex shader reads `texture2D(uPositions, aRef)` to place each point.
- Uniforms drive the interaction: `uPointer`, `uPointerVelocity`, `uMode`, `uShock[4]`, `uDelta`.
- **No per-frame CPU array writes**, no `needsUpdate` on `BufferAttribute`s, no early-skip bookkeeping.

| Parameter | V1 | V2 | Purpose |
| --- | --- | --- | --- |
| `cursorRadius` | `0.85` | `1.0` | Interaction radius in portrait world units (now a sphere, uses Z too). |
| `cursorStrength` | `18.0` | `22.0` | Force multiplier for Repel / Vortex / Attract. |
| `springStiffness` | `16.5` | `14.0` | Slightly looser spring → more floaty, premium return. |
| `dampingRate` | `5.8` | `5.2` | Exponential damping `exp(-dampingRate * delta)`. |
| `maxDisplacement` | `0.88` | `1.2` | Lets particles fly further in 3D before being pulled back. |
| `noiseDrift` | n/a | `0.015` | Constant curl-noise "breathing" so settled particles never look frozen. |

### 4.6 Cursor Modes (`ParticlePhysicsMode`)

- **`repel`**: radial push in 3D + tangential curl (`±0.18`) + pointer-velocity wake.
- **`vortex`**: orbital swirl around the pointer axis, with particles spiraling toward the camera.
- **`attract`**: magnetic pull with gentle orbital spin; particles stretch toward the pointer.
- Add **`explode`** (optional): hold pointer down → particles charge backward in Z; release → they snap forward.

### 4.7 Shockwave (Click / Tap)

- Expanding **spherical** wavefront (`radius += 3.4 * dt`, strength `26.0` decaying), pushing particles along the normal from the click point.
- Wavefront ring is rendered as a thin additive shader ring with a **chromatic split** (R/G/B at slightly different radii) for a lens-flare feel.
- Up to 4 simultaneous shockwaves (`uShock[4]`).

### 4.8 Post-Processing (desktop/high tier only)

Using `@react-three/postprocessing`:

- `Bloom` (`intensity 0.55`, `luminanceThreshold 0.35`, `mipmapBlur`) for glow on bright facial dots.
- `Vignette` (`offset 0.25`, `darkness 0.7`) to pull focus to the face.
- Optional `ChromaticAberration` that spikes briefly on shockwave and settles to zero.
- Disable all post-FX if average frame time exceeds `22ms` for 60 consecutive frames (auto-downgrade).

### 4.9 Scroll Integration

- `scrollProgress` (0 → 1 across the hero height) drives `uDisperse`:
  - Portrait slowly rotates (`rotation.y: 0 → -0.5`) and particles drift upward and apart into the next section.
  - Scrolling back re-assembles them (physics spring does it automatically).
- Pause rendering (`frameloop="never"`) when the hero is fully out of view (`IntersectionObserver`).

---

## Performance & Stability Checklist

- `delta` clamped (`Math.min(rawDelta, 0.05)`) to avoid spikes after tab switches.
- `BufferGeometry`, `ShaderMaterial`, and FBO textures are created once; resize only updates `group.scale/position` and uniforms.
- `dpr` capped by tier; post-FX and DoF auto-disable on slow frames.
- Pause on `document.visibilitychange` (hidden).
- Textures decoded with `createImageBitmap` off the main thread where available.
- Lighthouse target: LCP < 2.5s. Render the static fallback image first (`priority`), swap to WebGL when `onAssembled` is ready.

## GPU Cleanup & Fallbacks

- On unmount, `.dispose()` on `geometry`, `planeGeometry`, `underlayTexture`, both FBO render targets, all `ShaderMaterial`s, and the post-processing composer.
- On `webglcontextlost`, image/depth load failure, or `detectWebGLSupport() === false`, `ParticlePortrait.tsx` falls back to the static `/images/profile-fallback.webp` with a CSS-only tilt (`transform: perspective(900px) rotateX/Y` driven by pointer) so even the fallback has a hint of depth.
- If the GPGPU path is unsupported (no float-texture render target), fall back to the V1 CPU simulation with the lower particle budget.

---

## Implementation Order (suggested)

1. Build the Kinetic Word Storm in `IntroAnimation.tsx` + `introTimeline.ts` (pure DOM/GSAP, no 3D risk).
2. Add `textParticles.ts` and the three-way `scatter → text → portrait` shader blend.
3. Generate `profile-depth.webp` and add depth sampling + camera parallax.
4. Add depth-of-field sizing, additive blending, and layered dust/haze.
5. Move physics to GPGPU and raise particle budgets.
6. Add bloom/vignette, scroll dispersal, and the auto-downgrade monitor.

## Asset Notes for the Attached Portrait

- The monochrome stipple portrait on pure black is ideal for this pipeline: the black background means zero masking work and additive blending will look clean.
- Keep the original at `1024×1024` for color/luminance and add a matching `1024×1024` depth map.
- Brightest regions (forehead, cheeks, nose bridge, collar highlights) will receive the densest particles; the shirt checks give a nice mid-density texture that reads well when depth-shaded.
