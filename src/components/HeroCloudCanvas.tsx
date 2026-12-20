"use client";

import { useEffect, useRef } from "react";

export function HeroCloudCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let generation = 0;
    const start = async () => {
      const current = ++generation;
      dispose?.();
      dispose = undefined;
      if (motion.matches) return;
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
    motion.addEventListener("change", start);
    return () => {
      generation++;
      motion.removeEventListener("change", start);
      dispose?.();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-[380px] sm:h-[460px] lg:h-[540px] relative select-none bg-[url('/icon.svg')] bg-center bg-no-repeat bg-size-[66%_auto]"
      aria-hidden="true"
    />
  );
}
