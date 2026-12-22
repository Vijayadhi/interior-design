"use client";

import { useEffect, useRef } from "react";

// Recycle a small set of soft wisps. Each one finishes its drift independently.
export function CursorSmoke() {
  const layer = useRef(null);

  useEffect(() => {
    const surface = layer.current;
    const enabled = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
    let previous = null;
    let lastEmission = -Infinity;
    let sequence = 0;
    const wisps = [];

    function clear() {
      previous = null;
      lastEmission = -Infinity;
      for (const wisp of wisps) wisp.animation?.cancel();
    }

    function emit(x, y, dx, dy) {
      const slot = sequence % 10;
      if (!wisps[slot]) {
        const element = document.createElement("i");
        surface.appendChild(element);
        wisps[slot] = { element };
      }
      const wisp = wisps[slot];
      wisp.animation?.cancel();
      const curl = Math.sin(++sequence * .48) * 14;
      const angle = Math.atan2(dy, dx) * 180 / Math.PI;
      const pose = (offsetX, offsetY, turn, size) =>
        `translate3d(${x + offsetX}px,${y + offsetY}px,0) translate(-50%,-50%) rotate(${angle + turn}deg) scale(${size})`;
      wisp.animation = wisp.element.animate([
        { transform: pose(-dx * 8, -dy * 8, 0, .55), opacity: .58 },
        { transform: pose(-dx * 9 - dy * curl, -9 + dx * curl, curl, .92), opacity: .32, offset: .42 },
        { transform: pose(-dx * 12 + dy * curl, -26 - dx * curl, curl * 2, 1.24), opacity: 0 },
      ], { duration: 460, easing: "ease-out" });
    }

    function move(event) {
      if (event.pointerType !== "mouse" || event.buttons || event.target.closest?.("input, textarea, select, .signature-art")) {
        if (previous) clear();
        return;
      }
      if (event.timeStamp - lastEmission < 48) return;
      const point = { x: event.clientX, y: event.clientY };
      const last = previous;
      if (!last) {
        previous = point;
        return;
      }
      const dx = point.x - last.x;
      const dy = point.y - last.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 4) return;
      previous = point;
      lastEmission = event.timeStamp;
      emit(point.x, point.y, dx / distance, dy / distance);
    }

    function configure() {
      window.removeEventListener("pointermove", move);
      clear();
      if (enabled.matches && !document.hidden) window.addEventListener("pointermove", move, { passive: true });
    }
    configure();
    enabled.addEventListener("change", configure);
    document.addEventListener("visibilitychange", configure);
    document.documentElement.addEventListener("pointerleave", clear);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", clear);
      document.documentElement.removeEventListener("pointerleave", clear);
      document.removeEventListener("visibilitychange", configure);
      enabled.removeEventListener("change", configure);
      clear();
      surface.replaceChildren();
    };
  }, []);

  return <div className="cursor-smoke" aria-hidden="true" ref={layer} />;
}
