# Portfolio Architecture & Implementation (`SKILL.md`)

Complete reference of everything currently implemented in `/Users/sammed/Desktop/My-Portfolio` — covering framework configuration, visual identity, the 3-stage interactive particle Hero, the 3D developer scroll backdrop, frosted glass UI components, Web Audio mechanical sound synthesis, and CV-backed sections.

---

## 1. Tech Stack & Configuration

- **Framework**: Next.js `16.5.0` (App Router, Turbopack), React `19.3.1`, TypeScript `^5.8.0` ([package.json](package.json))
- **Styling & Fonts**: Tailwind CSS `^4.0.0` (`@tailwindcss/postcss`), `Inter` & `Space Grotesk` via `next/font/google` ([src/app/layout.tsx](src/app/layout.tsx), [src/app/globals.css](src/app/globals.css))
- **3D & Animation**: `three` (`^0.187.0`), `@react-three/fiber` (`^9.8.2`), `@react-three/drei` (`^10.7.9`), `gsap` (`^3.15.1`), `framer-motion` (`^12.0.0`), `lenis` (`^1.3.30`), `lucide-react` (`^1.88.0`)
- **Next.js Config** ([next.config.ts](next.config.ts)):
  - `images.formats: ["image/avif", "image/webp"]`
  - `experimental.turbopackPluginRuntimeStrategy: "workerThreads"`
- **ESLint Config** ([eslint.config.mjs](eslint.config.mjs)): Flat config extending `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.

---

## 2. Project File Inventory

```text
public/
  Sammed-Hunchimare-Resume.pdf
  images/
    profile-fallback.webp        # 1024x1024 monochrome stipple portrait on #000000
    profile-original.webp        # Original uploaded photograph

src/
  app/
    globals.css                  # Pure black theme, .text-glossy-chrome, .glossy-surface, .perspective-1200
    layout.tsx                   # Inter + Space Grotesk font variables & metadata
    page.tsx                     # Lenis smooth scroll, ScrollProgress3D, ScrollScene3D, dynamic sections, scroll SFX
  components/
    hero/
      HeroSection.tsx            # Orchestrates HeroStage ("intro" | "assembling" | "interactive"), pointer/touch & shockwave
      IntroAnimation.tsx         # Stage 1 DOM + GSAP timeline overlay
      ParticlePortrait.tsx       # Dynamic ParticleCanvas loader + static fallback
      ParticleCanvas.tsx         # Three.js R3F <Canvas> + CPU spring-damper particle engine
      HeroContent.tsx            # Left hero typography, CTAs, ScrollIndicator, physics mode switcher
    layout/
      Navbar.tsx                 # Floating navbar + active section IntersectionObserver + SFX toggle
      Footer.tsx                 # Monochrome footer + Back to top
    sections/
      ScrollScene3D.tsx          # Fixed below-the-fold 3D backdrop wrapper (activates after 52% viewport scroll)
      ScrollSceneCanvas.tsx      # Three.js 3D code editor panes, circuit/git traces, pulses, depth stars
      AboutSection.tsx           # 01 / About (summary, 3D metric cards, profile details)
      ExperienceSection.tsx      # 02 / Experience (scroll-driven timeline spine + 3 roles)
      ProjectsSection.tsx        # 03 / Projects (BuddyLoan, Conferbot, Littra Shopy, Petcare Management System)
      SkillsSection.tsx          # 04 / Skills (category filter tabs, skill pills, sticky Module Inspector)
      ContactSection.tsx         # 05 / Contact (email copy, mailto, resume download, phone, LinkedIn)
    ui/
      Button.tsx                 # Monochrome primary/secondary/ghost CTA button
      CoderCassetteToggle.tsx    # DEV.TAPE-01 floating cassette audio deck with reels & EQ meter
      GlossyCard3D.tsx           # Cursor 3D tilt, border-glow mask, specular glare, corner reticles
      Parallax3DLayer.tsx        # Scroll-linked differential Y & rotateX parallax wrapper
      ScrollIndicator.tsx        # Animated hero scroll indicator
      ScrollPerspective3D.tsx    # Scroll-linked 3D perspective stage (rotateX, scale, y, opacity)
      ScrollProgress3D.tsx       # Fixed top monochrome scroll progress hairline
      SectionHeader.tsx          # Terminal prompt eyebrow, blinking cursor, parallax index numeral
  data/
    portfolio.ts                 # CV-backed data (Sammed Hunchimare)
  hooks/
    useDevicePerformance.ts      # WebGL detection, DPR cap, and particle budget tiering
    useReducedMotion.ts          # prefers-reduced-motion media query listener
  lib/
    animations/
      introTimeline.ts           # GSAP timeline + deterministic PORTFOLIO_LETTER_OFFSETS
    audio/
      coderAudio.ts              # Procedural Web Audio mechanical keyboard & cassette SFX engine
    particles/
      particleShaders.ts         # Custom GLSL vertex & fragment shaders for pure monochrome dots
      particleUtils.ts           # Offscreen 2D Canvas portrait sampler & elliptical brightness lift
    utils.ts                     # cn(), clamp(), lerp()
```

---

## 3. Hero Experience (Stages 1–3)

### Stage 1: Glossy Large-to-Small `PORTFOLIO` Intro
- **Files**: `src/lib/animations/introTimeline.ts`, `src/components/hero/IntroAnimation.tsx`, `src/app/globals.css`
- **Behavior**:
  - Mounts over the live cosmic Three.js particle field (`bg-black/50 backdrop-blur-[1.5px]`).
  - Phase A (`0.08s–0.52s`): Glowing center `dot`, `dotHalo`, `glossyRing` aperture, and `hairline` sweep open and fade out.
  - Phase B (`0.42s–2.10s`): `wordWrapper` zooms from `scale: 2.75` down to `scale: 1` (`1.32s`, `expo.out`) while the 9 individual letters of `PORTFOLIO` converge from deterministic `PORTFOLIO_LETTER_OFFSETS` (`blur(16px)` → `blur(0px)`), rendered with `.text-glossy-chrome` metallic gradients. Once aligned (`1.55s`), `sheenBeam` sweeps horizontally across the wordmark while the frosted `subtitle` pill and `counter` fade in.
  - Phase C (`holdEnd` at `2.5s`): `onExitStart()` switches `HeroSection` to `"assembling"`, then the intro lockup compresses (`scale: 0.86`, `blur(10px)`) and fades out (`onComplete()`).
  - Supports `Skip Intro` button, `Escape` / `Enter` / `Space` keyboard skip, and instant bypass when `prefers-reduced-motion: reduce`.
  - Scroll is locked (`document.documentElement.style.overflow = "hidden"`) only while `heroStage === "intro"` and `!reducedMotion`.

### Stage 2: 100% Pure-Particle Portrait Generation & Assembly
- **Files**: `src/lib/particles/particleUtils.ts`, `src/components/hero/ParticlePortrait.tsx`, `src/hooks/useDevicePerformance.ts`
- **No Background Image**: The portrait in WebGL is rendered **exclusively by Three.js `<points>`** with zero underlay `<mesh>` behind it. (A static `<Image src="/images/profile-fallback.webp">` is rendered only if WebGL is unsupported, loses context, or image loading fails.)
- **Device Budgets** (`useDevicePerformance.ts` + `ParticlePortrait.tsx`):
  - `high` (desktop): `maxParticles = 82000`, `sampleResolution = 480`, `dpr <= 2`
  - `medium` (tablet / mid-spec): `maxParticles = 42000`, `sampleResolution = 340`, `dpr <= 1.5`
  - `mobile`: `maxParticles = 22000`, `sampleResolution = 260`
  - `low`: `maxParticles = 12000`, `sampleResolution = 200`, `dpr = 1`
- **Offscreen Canvas Sampling (`samplePortraitParticles`)**:
  - Loads `/images/profile-fallback.webp` onto an offscreen 2D `<canvas>`.
  - `isDarkBackdrop()` detects the `#000000` background (`avg lum < 0.16`) and samples pixels with `lum >= 0.055`, applying `0.92px` micro-jitter to avoid lattice grid lines.
  - **Smooth Elliptical Brightness Lift**: Computes `faceSmooth` continuously from `(0.50, 0.36)` (no rectangular seam across the neck), smoothly interpolating `gammaExp` (`0.72` at face center to `0.80` outside), `boost` (`1.18` to `1.08`), `alpha` (`0.45 + lifted * 0.55`), and `tz` relief (`-0.02` to `+0.06`), lifting midtone visibility on low-brightness screens.
  - **Assembly (`1.95s`)**: Pre-allocated typed arrays interpolate from radial 3D `scatterPositions` to `targetPositions` using `easeOutExpo` with `seeds[i] * 0.28` stagger. Fires `onAssembled()` once at `globalProgress >= 0.85`.

### Stage 3: Interactive Particle Physics & Custom GLSL Shaders
- **Files**: `src/components/hero/ParticleCanvas.tsx`, `src/lib/particles/particleShaders.ts`, `src/components/hero/HeroContent.tsx`
- **Physics Defaults (`DEFAULT_PHYSICS_CONFIG`)**:
  - `cursorInteraction: true`, `cursorRadius: 0.85`, `cursorStrength: 18.0`, `springStiffness: 16.5`, `dampingRate: 5.8`, `maxDisplacement: 0.88`.
- **Interactive Behaviors**:
  - **3 Switchable Cursor Modes**: `repel` (radial push + `±0.18` curl + cursor velocity wake), `vortex` (orbital swirl), and `attract` (magnetic pull + gentle spin).
  - **Hover Scale & 3D Tilt**: Hovering scales the portrait group `+5.5%` and smoothly tilts `rotation.x` / `rotation.y` toward the pointer.
  - **Click / Tap Shockwave**: Emits a circular wavefront (`radius += 3.4 * delta`, decaying `strength: 26.0`) rippling across the portrait.
  - **GLSL Dot Shader**: `particleVertexShader` applies subtle GPU breathing (`sin`/`cos` via `aSeed`), camera-distance point sizing (`1.12` base multiplier, scaling up `1 + proximity * 1.4 + aEnergy * 0.9` on hover), and `particleFragmentShader` renders crisp circular stipples (`smoothstep(0.5, 0.24, dist)`).
  - **Stability & Cleanup**: Uses stable `BufferGeometry` + `DynamicDrawUsage`, clamps `delta <= 0.05`, skips settled particles outside the cursor bounding box for 60 FPS performance, and disposes `geometry` and `ShaderMaterial` on unmount.

---

## 4. Below-the-Fold 3D Architecture, Audio & CV Sections

### 3D Developer Scroll Backdrop (`ScrollScene3D` + `ScrollSceneCanvas`)
- **Files**: `src/components/sections/ScrollScene3D.tsx`, `src/components/sections/ScrollSceneCanvas.tsx`
- Activates smoothly once `window.scrollY > window.innerHeight * 0.52` and pauses (`frameloop="never"`) when above Hero or when `document.hidden` is true.
- Renders:
  1. **5 Floating 3D Code Editor Panels** (`1024×576` `CanvasTexture` panes showing `profile.ts`, `buddyloan.tsx`, `conferbot.flow.ts`, `stack.config.json`, `petcare.api.ts`) staggered down a vertical 3D scroll corridor (`corridorRef.position.y = p * 12.2`) with cursor tilt.
  2. **3D Manhattan Circuit / Git-Branch Network**: 24 desktop (`12` mobile) right-angled + 45° trace lines with bright travelling data pulse nodes (`Points`).
  3. **Depth-Streamed Starfield**: `1,400` desktop (`600` mobile) monochrome stars streaming in Z proportional to scroll velocity.
- Disposes all geometries, materials, and `CanvasTexture`s on unmount.

### Glassmorphism, 3D Scroll Wrappers & Navigation
- **CSS Surfaces** (`src/app/globals.css`): `.glossy-surface` uses translucent obsidian glass (`backdrop-filter: blur(22px) saturate(135%)`) with specular top/bottom inner rims so the 3D scroll scene refracts behind cards.
- **3D UI Primitives**:
  - `ScrollProgress3D.tsx`: Fixed `2px` top monochrome progress bar driven by `useScroll` + `useSpring`.
  - `ScrollPerspective3D.tsx`: Scroll-linked `rotateX` (`15° → 0° → -10°`), `scale` (`0.9 → 1 → 0.94`), `y` (`64 → 0 → -32`), and `opacity` transitions.
  - `Parallax3DLayer.tsx`: Differential `useScroll` Y-parallax and `rotateX` tilt for right-hand and staggered columns.
  - `GlossyCard3D.tsx`: Spring `rotateX`/`rotateY` cursor tilt, `scale: 1.016` lift, cursor-illuminated `1px` border spotlight mask, radial specular glare, and corner reticle ticks.
  - `SectionHeader.tsx`: Terminal command bar (`~/portfolio $ <command>` with blinking cursor) and scroll-parallax background index numeral.
- **Navigation & Smooth Scroll** (`Navbar.tsx`, `page.tsx`, `Footer.tsx`):
  - Lenis smooth wheel scrolling (`duration: 1.15`), floating navbar (`Home`, `About`, `Experience`, `Projects`, `Skills`, `Contact`), active section indicator, mobile menu drawer, and compact `SFX: ON / OFF` toggle.

### Web Audio Mechanical Typing & Cassette Deck
- **Files**: `src/lib/audio/coderAudio.ts`, `src/components/ui/CoderCassetteToggle.tsx`, `src/app/page.tsx`
- **Procedural Audio (`CoderAudioEngine`)**: Pure Web Audio API synthesis (zero audio files) producing tactile mechanical switch clicks + PBT keycap thocks:
  - `playScrollKeystroke()`: Triggered every `75px` of scroll distance in `page.tsx`, with spacebar cadence every 6th key and velocity-scaled volume.
  - `playEnterClack()`: Mechanical `Enter` double-thock when `IntersectionObserver` switches active section (`HERO`, `01:ABOUT`, `02:EXP`, `03:BUILD`, `04:STACK`, `05:PING`).
  - `playHoverTick()` / `playKeystroke()` / `playCassetteClack()`: Hover micro-ticks on cards/pills, click keystrokes, and physical switch latch clunk on toggle.
- **Cassette Deck (`DEV.TAPE-01`)**: Floating bottom-right obsidian glass deck (visible past Hero) with dual spinning tape reels, live 5-bar activity equalizer, active section channel readout, and mechanical Play/Mute button.

### CV-Backed Content (`src/data/portfolio.ts`)
- **About (`01`, `cat profile.ts`)**: Professional summary (`4+` years, React.js, Next.js, TypeScript, React Native), 3D metric cards, current role (`ValueLeaf Pvt. Ltd.`), education (`BCA — Computer Applications, KLE's BK BCA College, Chikodi`, `2018 – 2021 | 71.86%`), location (`Bengaluru, Karnataka, India`), and languages (`English`, `Hindi`, `Kannada`).
- **Experience (`02`, `git log --graph --stat`)**: Scroll-driven vertical timeline spine across `ValueLeaf Pvt. Ltd.` (`BuddyLoan Application`, `Nov 2024 – Present`), `Netraga Technologies` (`Conferbot`, `Jan 2023 – Nov 2024`), and `Littra Technologies` (`Littra Shopy`, `Dec 2021 – Dec 2022`).
- **Projects (`03`, `ls -la ./builds`)**: Ordered as `BuddyLoan Fintech Platform` → `Conferbot Visual Flow Builder` → `Littra Shopy E-Commerce` → `Petcare Management System` (`petcare-management.vercel.app`, 4th/last).
- **Skills (`04`, `npx stack --inspect --3d`)**: Interactive category filter tabs (`ALL`, `Frontend`, `State & Libraries`, `UI & Styling`, `Backend / Database`, `Tools & Practices`), spring-lifted skill pills with hover ticks, and a sticky 3D parallax **Module Inspector** terminal.
- **Contact (`05`, `ping sammed.dev --connect`)**: Direct email (`sammujain03@gmail.com`) with copy-to-clipboard, `Send Email`, `Download Resume` (`/Sammed-Hunchimare-Resume.pdf`), phone (`+91 9742460778`), and LinkedIn (`linkedin.com/in/sammedhunchimare`).

---

## 5. Verification Commands

- TypeScript check: `npx tsc --noEmit`
- Linter: `npm run lint`
- Production build: `npm run build`

