"use client";

import { useEffect } from "react";

export function PortfolioEffects() {
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>(".portfolio-shell");
    const progress = document.querySelector<HTMLElement>(".scroll-progress > span");
    const hero = document.querySelector<HTMLElement>(".hero");
    if (!shell) return;

    const motionAllowed = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scrollFrame = 0;
    let cleanupMotion = () => {};

    const updateScrollState = () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const percentage = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        if (progress) progress.style.width = `${Math.min(100, Math.max(0, percentage))}%`;

        const sections = Array.from(document.querySelectorAll<HTMLElement>(".portfolio-shell section[id]"));
        const current = sections
          .filter((section) => section.getBoundingClientRect().top <= window.innerHeight * 0.38)
          .at(-1)?.id ?? "beranda";
        document.querySelectorAll<HTMLAnchorElement>(".nav-links a[href^='#']").forEach((link) => {
          if (link.hash === `#${current}`) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    };

    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    updateScrollState();

    let revealObserver: IntersectionObserver | undefined;
    if (motionAllowed) {
      shell.classList.add("is-motion-ready");
      const revealTargets = shell.querySelectorAll<HTMLElement>(
        ".hero-copy > *, .hero-visual, .intro-grid > div, .section-heading, .skill-group, .project-card, .contact-inner > *",
      );
      revealTargets.forEach((element, index) => {
        element.classList.add("reveal-on-scroll");
        element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 75}ms`);
      });

      if ("IntersectionObserver" in window) {
        revealObserver = new IntersectionObserver((entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
        revealTargets.forEach((element) => revealObserver?.observe(element));
      } else {
        revealTargets.forEach((element) => element.classList.add("is-visible"));
      }

      const tiltTargets = shell.querySelectorAll<HTMLElement>(".portrait-frame, .project-card");
      const handleTilt = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const element = event.currentTarget as HTMLElement;
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        element.style.setProperty("--tilt-x", `${((x - 0.5) * 7).toFixed(2)}deg`);
        element.style.setProperty("--tilt-y", `${((0.5 - y) * 6).toFixed(2)}deg`);
        element.style.setProperty("--spot-x", `${(x * 100).toFixed(1)}%`);
        element.style.setProperty("--spot-y", `${(y * 100).toFixed(1)}%`);
      };
      const resetTilt = (event: PointerEvent) => {
        const element = event.currentTarget as HTMLElement;
        element.style.setProperty("--tilt-x", "0deg");
        element.style.setProperty("--tilt-y", "0deg");
        element.style.setProperty("--spot-x", "50%");
        element.style.setProperty("--spot-y", "50%");
      };
      tiltTargets.forEach((element) => {
        element.addEventListener("pointermove", handleTilt);
        element.addEventListener("pointerleave", resetTilt);
      });

      const handleHeroPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || !hero) return;
        const rect = hero.getBoundingClientRect();
        hero.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
        hero.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
      };
      hero?.addEventListener("pointermove", handleHeroPointer);

      cleanupMotion = () => {
        shell.classList.remove("is-motion-ready");
        revealObserver?.disconnect();
        tiltTargets.forEach((element) => {
          element.removeEventListener("pointermove", handleTilt);
          element.removeEventListener("pointerleave", resetTilt);
        });
        hero?.removeEventListener("pointermove", handleHeroPointer);
      };
    }

    return () => {
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      cleanupMotion();
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true"><span /></div>;
}
