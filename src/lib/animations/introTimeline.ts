import gsap from "gsap";

export interface LetterOffset {
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

export const PORTFOLIO_LETTER_OFFSETS: LetterOffset[] = [
  { x: -64, y: -38, rotation: -10, scale: 1.35 },
  { x: -28, y: 44, rotation: 8, scale: 1.28 },
  { x: 18, y: -50, rotation: -7, scale: 1.4 },
  { x: -42, y: 32, rotation: 11, scale: 1.24 },
  { x: 0, y: -34, rotation: -5, scale: 1.32 },
  { x: 38, y: 48, rotation: 9, scale: 1.26 },
  { x: -18, y: -42, rotation: -9, scale: 1.36 },
  { x: 46, y: 30, rotation: 7, scale: 1.28 },
  { x: 68, y: -36, rotation: -10, scale: 1.34 },
];

export interface IntroTimelineTargets {
  container: HTMLElement;
  wordWrapper: HTMLElement;
  dot: HTMLElement;
  dotHalo: HTMLElement;
  glossyRing: HTMLElement;
  hairline: HTMLElement;
  sheenBeam: HTMLElement;
  letters: HTMLElement[];
  subtitle: HTMLElement;
  counter: HTMLElement;
}

export interface IntroTimelineCallbacks {
  onAssembleComplete?: () => void;
  onExitStart?: () => void;
  onComplete: () => void;
}

export function createIntroTimeline(
  targets: IntroTimelineTargets,
  callbacks: IntroTimelineCallbacks,
): gsap.core.Timeline {
  const {
    container,
    wordWrapper,
    dot,
    dotHalo,
    glossyRing,
    hairline,
    sheenBeam,
    letters,
    subtitle,
    counter,
  } = targets;

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
  });

  gsap.set(dot, { scale: 0, opacity: 0 });
  gsap.set(dotHalo, { scale: 0.2, opacity: 0 });
  gsap.set(glossyRing, { scale: 0.4, opacity: 0, rotation: -25 });
  gsap.set(hairline, { scaleX: 0, opacity: 0 });
  gsap.set(sheenBeam, { xPercent: -140, opacity: 0 });
  gsap.set(wordWrapper, { scale: 2.75, opacity: 0 });
  gsap.set(subtitle, { opacity: 0, y: 16, scale: 1.06, filter: "blur(8px)" });
  gsap.set(counter, { opacity: 0, y: 8 });

  letters.forEach((el, index) => {
    const offset = PORTFOLIO_LETTER_OFFSETS[index] ?? {
      x: 0,
      y: 28,
      rotation: 0,
      scale: 1.25,
    };
    gsap.set(el, {
      x: offset.x,
      y: offset.y,
      rotation: offset.rotation,
      scale: offset.scale,
      opacity: 0,
      filter: "blur(16px)",
    });
  });

  tl.to(
    dot,
    {
      scale: 1,
      opacity: 1,
      duration: 0.36,
      ease: "power2.out",
    },
    0.08,
  )
    .to(
      dotHalo,
      {
        scale: 2.4,
        opacity: 0.6,
        duration: 0.45,
        ease: "power2.out",
      },
      0.1,
    )
    .to(
      glossyRing,
      {
        scale: 1.25,
        opacity: 0.65,
        rotation: 0,
        duration: 0.62,
        ease: "expo.out",
      },
      0.12,
    )
    .to(
      hairline,
      {
        scaleX: 1,
        opacity: 0.5,
        duration: 0.48,
        ease: "expo.inOut",
      },
      0.18,
    )
    .to(
      [dot, dotHalo, glossyRing],
      {
        scale: 2.6,
        opacity: 0,
        duration: 0.42,
        ease: "power2.in",
      },
      0.48,
    )
    .to(
      hairline,
      {
        scaleX: 0,
        opacity: 0,
        duration: 0.35,
        ease: "power2.in",
      },
      0.52,
    );

  tl.to(
    wordWrapper,
    {
      opacity: 1,
      duration: 0.25,
      ease: "power2.out",
    },
    0.42,
  )
    .to(
      wordWrapper,
      {
        scale: 1,
        duration: 1.32,
        ease: "expo.out",
      },
      0.42,
    )
    .to(
      letters,
      {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        opacity: 1,
        filter: "blur(0px)",
        duration: 1.22,
        stagger: { amount: 0.26, from: "center" },
        ease: "expo.out",
        onComplete: () => {
          callbacks.onAssembleComplete?.();
        },
      },
      0.48,
    )
    .to(
      sheenBeam,
      {
        opacity: 0.85,
        duration: 0.12,
      },
      1.55,
    )
    .to(
      sheenBeam,
      {
        xPercent: 180,
        duration: 0.72,
        ease: "power2.inOut",
      },
      1.55,
    )
    .to(
      sheenBeam,
      {
        opacity: 0,
        duration: 0.2,
      },
      2.1,
    )
    .to(
      subtitle,
      {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        duration: 0.65,
        ease: "power3.out",
      },
      1.3,
    )
    .to(
      counter,
      {
        opacity: 0.65,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
      },
      1.38,
    );

  tl.addLabel("holdEnd", 2.5)
    .call(
      () => {
        callbacks.onExitStart?.();
      },
      undefined,
      "holdEnd",
    )
    .to(
      wordWrapper,
      {
        scale: 0.86,
        opacity: 0,
        filter: "blur(10px)",
        duration: 0.58,
        ease: "power2.inOut",
      },
      "holdEnd",
    )
    .to(
      [subtitle, counter],
      {
        opacity: 0,
        y: -8,
        filter: "blur(6px)",
        duration: 0.42,
        ease: "power2.in",
      },
      "holdEnd",
    )
    .to(
      container,
      {
        opacity: 0,
        duration: 0.45,
        ease: "power2.inOut",
        onComplete: () => {
          callbacks.onComplete();
        },
      },
      "holdEnd+=0.22",
    );

  return tl;
}
