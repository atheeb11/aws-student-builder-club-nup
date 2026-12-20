"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

export function SiteDialog({ title, close, children }: {
  title: string; close: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = ref.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="fixed inset-0 m-auto w-fit max-w-[calc(100%-2rem)] max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl border-0 bg-transparent p-0 text-white shadow-2xl backdrop:bg-[#030B17]/80 backdrop:backdrop-blur-sm"
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
    >
      {children}
    </dialog>
  );
}
