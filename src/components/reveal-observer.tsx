"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]";

/**
 * Reveals elements marked with data-reveal as they scroll into view.
 * Uses the Web Animations API rather than classes: nothing changes in the DOM,
 * so sections streamed by React hydrate cleanly, and content stays visible
 * without JavaScript.
 */
export default function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const animations = new Map<Element, Animation>();
    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animations.get(entry.target)?.play();
            animations.delete(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const prepare = () => {
      for (const element of document.querySelectorAll<HTMLElement>(SELECTOR)) {
        if (seen.has(element)) continue;
        const rect = element.getBoundingClientRect();
        // Section encore masquée par React pendant son chargement : on y reviendra.
        if (!rect.height) continue;
        seen.add(element);
        // Déjà à l'écran ou déjà dépassé : rien à animer.
        if (rect.top < window.innerHeight) continue;

        const animation = element.animate(
          [
            { opacity: 0, transform: "translateY(26px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            delay: parseFloat(getComputedStyle(element).getPropertyValue("--delay")) || 0,
            duration: 800,
            easing: "cubic-bezier(.2, .7, .2, 1)",
            fill: "backwards",
          },
        );
        animation.pause();
        animations.set(element, animation);
        observer.observe(element);
      }
    };

    prepare();
    // Les sections qui dépendent de la base de données arrivent après le reste.
    let scheduled = 0;
    const additions = new MutationObserver(() => {
      cancelAnimationFrame(scheduled);
      scheduled = requestAnimationFrame(prepare);
    });
    additions.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(scheduled);
      additions.disconnect();
      observer.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, []);

  return null;
}
