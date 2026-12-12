"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";

export function RepositoryReveal({ children, artwork }: { children: ReactNode; artwork?: ReactNode }) {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const hero = layer?.parentElement;
    const artwork = layer?.querySelector(".repository-window-art");
    const accentHeading = layer?.querySelector<HTMLElement>(".repository-ink");
    const heading = hero?.querySelector("h1");
    if (!layer || !hero || !artwork || !heading || !accentHeading) return;

    const media = gsap.matchMedia();
    media.add("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const position = { duration: 0.24, ease: "power3.out" };
      const moveX = gsap.quickTo(layer, "--window-x", position);
      const moveY = gsap.quickTo(layer, "--window-y", position);
      const shiftX = gsap.quickTo(artwork, "x", { ...position, duration: 0.42 });
      const shiftY = gsap.quickTo(artwork, "y", { ...position, duration: 0.42 });
      const reveal = gsap.to(layer, {
        "--reveal-open": 1,
        duration: 0.28,
        ease: "power2.inOut",
        paused: true,
      });
      let pointer: { x: number; y: number } | undefined;
      let frame = 0;
      let open = false;

      // Keep the light headline aligned with the real one through wrapping and resizing.
      function alignHeading() {
        if (!hero || !heading || !accentHeading) return;
        const bounds = hero.getBoundingClientRect();
        const text = heading.getBoundingClientRect();
        accentHeading.style.left = `${text.left - bounds.left}px`;
        accentHeading.style.top = `${text.top - bounds.top}px`;
      }

      const layout = new ResizeObserver(alignHeading);
      layout.observe(hero);
      layout.observe(heading);
      const form = hero.querySelector(".repo-form");
      if (form) layout.observe(form);
      alignHeading();

      function setOpen(next: boolean) {
        if (open === next) return;
        open = next;
        if (next) reveal.play();
        else reveal.reverse();
      }

      function render() {
        frame = 0;
        if (!pointer || !hero) return;
        const bounds = hero.getBoundingClientRect();
        const x = pointer.x - bounds.left;
        const y = pointer.y - bounds.top;
        if (x < 0 || y < 0 || x >= bounds.width || y >= bounds.height) {
          setOpen(false);
          return;
        }

        // Place the lens at the pointer before its first frame or after it has fully closed.
        if (!open && reveal.progress() === 0) {
          moveX(x, x);
          moveY(y, y);
        } else {
          moveX(x);
          moveY(y);
        }
        shiftX((0.5 - x / bounds.width) * 20);
        shiftY((0.5 - y / bounds.height) * 20);
        setOpen(true);
      }

      function scheduleRender() {
        if (pointer && !frame) frame = requestAnimationFrame(render);
      }

      function follow(event: PointerEvent) {
        if (event.pointerType !== "mouse") return;
        pointer = { x: event.clientX, y: event.clientY };
        scheduleRender();
      }

      function leave() {
        pointer = undefined;
        cancelAnimationFrame(frame);
        frame = 0;
        setOpen(false);
      }

      hero.addEventListener("pointerenter", follow);
      hero.addEventListener("pointermove", follow, { passive: true });
      hero.addEventListener("pointerleave", leave);
      hero.addEventListener("pointercancel", leave);
      window.addEventListener("scroll", scheduleRender, { passive: true });
      window.addEventListener("resize", scheduleRender);
      window.addEventListener("blur", leave);

      return () => {
        hero.removeEventListener("pointerenter", follow);
        hero.removeEventListener("pointermove", follow);
        hero.removeEventListener("pointerleave", leave);
        hero.removeEventListener("pointercancel", leave);
        window.removeEventListener("scroll", scheduleRender);
        window.removeEventListener("resize", scheduleRender);
        window.removeEventListener("blur", leave);
        cancelAnimationFrame(frame);
        moveX.tween.kill();
        moveY.tween.kill();
        shiftX.tween.kill();
        shiftY.tween.kill();
        reveal.kill();
        layout.disconnect();
        gsap.set(artwork, { clearProps: "transform" });
        layer.style.removeProperty("--window-x");
        layer.style.removeProperty("--window-y");
        layer.style.removeProperty("--reveal-open");
      };
    });

    return () => media.revert();
  }, []);

  return (
    <div ref={layerRef} className="repository-reveal" aria-hidden="true">
      <div className="repository-window">
        <div className="repository-window-art">{artwork}</div>
      </div>
      <div className="repository-ink">{children}</div>
    </div>
  );
}
