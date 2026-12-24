"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Scene3DHandle, SceneName } from "@/lib/scenes-3d";

type Scene3DProps = {
  scene: SceneName;
  className?: string;
  /** Affiché tant que la 3D n'est pas prête, ou si l'appareil ne la gère pas. */
  children?: ReactNode;
};

/**
 * Decorative Three.js scene. The library is only downloaded when the scene gets
 * close to the screen, and drawing stops as soon as it is out of view.
 */
export default function Scene3D({ scene, className = "", children }: Scene3DProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0 };
    // Un canevas neuf à chaque montage : un contexte WebGL libéré ne se réutilise pas.
    const canvas = document.createElement("canvas");
    let handle: Scene3DHandle | undefined;
    let loading = false;
    let cancelled = false;
    let onScreen = false;
    let frame = 0;
    let time = 1.2;
    let last = 0;
    let slowFrames = 0;
    let lowered = false;

    const draw = (now: number) => {
      frame = 0;
      if (!handle) return;
      // Appareil lent : au plus 22 images de 3D par seconde, pour que la page reste fluide.
      if (lowered && last && now - last < 45) {
        frame = requestAnimationFrame(draw);
        return;
      }
      if (last && !lowered) {
        slowFrames = now - last > 40 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames > 12) {
          lowered = true;
          handle.lowerQuality();
          handle.resize(root.clientWidth, root.clientHeight);
        }
      }
      if (last) time += Math.min((now - last) / 1000, 0.1);
      last = now;
      handle.render(time, pointer);
      if (onScreen && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(draw);
    };
    const start = () => {
      if (!handle || frame) return;
      last = 0;
      frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      const { clientWidth, clientHeight } = root;
      if (!handle || !clientWidth || !clientHeight) return;
      handle.resize(clientWidth, clientHeight);
      start();
    };
    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const { createScene } = await import("@/lib/scenes-3d");
        if (cancelled) return;
        handle = createScene(scene, canvas);
        root.append(canvas);
        resize();
        setReady(true);
      } catch {
        // Pas de WebGL ou chargement interrompu : l'image de remplacement reste affichée.
      }
    };

    // Mode économie de données : on garde l'image, sans télécharger la 3D.
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || connection?.saveData) return;
        nearby.disconnect();
        void load();
      },
      { rootMargin: "300px" },
    );
    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
    });
    const resizer = new ResizeObserver(resize);
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !onScreen) return;
      const rect = root.getBoundingClientRect();
      const limit = (value: number) => Math.max(-1, Math.min(1, value));
      pointer.x = limit((event.clientX - rect.left - rect.width / 2) / (window.innerWidth / 2));
      pointer.y = limit((event.clientY - rect.top - rect.height / 2) / (window.innerHeight / 2));
    };
    const onClick = () => {
      if (!reducedMotion.matches) handle?.cheer(time);
    };

    nearby.observe(root);
    visible.observe(root);
    resizer.observe(root);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", start);
    reducedMotion.addEventListener("change", start);
    root.addEventListener("click", onClick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      nearby.disconnect();
      visible.disconnect();
      resizer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", start);
      reducedMotion.removeEventListener("change", start);
      root.removeEventListener("click", onClick);
      handle?.dispose();
      handle = undefined;
      canvas.remove();
      setReady(false);
    };
  }, [scene]);

  return (
    <div aria-hidden="true" className={`scene-3d ${className}`} data-ready={ready} ref={rootRef}>
      {children && <div className="scene-3d-fallback">{children}</div>}
    </div>
  );
}
