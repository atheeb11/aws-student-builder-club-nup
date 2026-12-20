"use client";

import { useEffect, useRef } from "react";

export function HeroCloudCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !("IntersectionObserver" in window)) return;
    // Render the same cloud as a still on touch screens. Avoid creating a GPU
    // context or fetching Three.js unless there is room for mouse parallax.
    const animate = window.matchMedia(
      "(min-width: 64rem) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)"
    );
    let dispose: (() => void) | undefined;
    let generation = 0;
    const start = async () => {
      const current = ++generation;
      dispose?.();
      dispose = undefined;
      if (!animate.matches) return;
      try {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
        if (!context) return;
        const { mountScene } = await import("./heroScene");
        if (current !== generation) return;
        dispose = mountScene(container, canvas, context);
      } catch {
        if (current !== generation) return;
        // Keep the static illustration on unsupported GPUs or interrupted downloads.
        container.replaceChildren();
        container.style.removeProperty("background-image");
      }
    };
    void start();
    animate.addEventListener("change", start);
    return () => {
      generation++;
      animate.removeEventListener("change", start);
      dispose?.();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto aspect-[6/5] w-full max-w-md select-none bg-[url('/images/hero-cloud.webp')] bg-contain bg-center bg-no-repeat lg:aspect-auto lg:h-[540px] lg:max-w-none"
      aria-hidden="true"
    />
  );
}
