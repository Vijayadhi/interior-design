"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const clamp = value => Math.max(0, Math.min(1, value));

export function ScrollMotion() {
  const marker = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const site = marker.current?.closest(".editorial-site");
    if (!site) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const scenes = [...site.querySelectorAll("[data-scroll-scene]")];
    const nearby = new Set(scenes);
    let frame = 0;

    function update() {
      frame = 0;
      if (preference.matches) return;
      const height = document.documentElement.clientHeight;
      // Measure all scene containers before writing to their animated children.
      const measurements = [...nearby].map(scene => [scene, scene.getBoundingClientRect()]);
      for (const [scene, rect] of measurements) {
        const distance = height - rect.top;
        const entry = clamp(distance / (height * .94));
        scene.style.setProperty("--entry", entry.toFixed(4));
        scene.style.setProperty("--pass", clamp(distance / (height + rect.height)).toFixed(4));
        scene.style.setProperty("--departure", clamp(-rect.top / Math.max(1, Math.min(height, rect.height))).toFixed(4));
      }
    }

    function schedule() {
      if (!frame && !preference.matches) frame = requestAnimationFrame(update);
    }
    function configure() {
      site.toggleAttribute("data-scroll-motion", !preference.matches);
      schedule();
    }
    configure();
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
      }
      schedule();
    }, {rootMargin: "50% 0px"});
    for (const scene of scenes) visibility.observe(scene);
    const size = new ResizeObserver(schedule);
    size.observe(site);
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", schedule);
    preference.addEventListener("change", configure);
    return () => {
      visibility.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      preference.removeEventListener("change", configure);
      site.removeAttribute("data-scroll-motion");
    };
  }, [pathname]);

  return <span hidden ref={marker} />;
}
