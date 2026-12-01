"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

type ProjectGalleryCarouselProps = {
  children: ReactNode;
  total: number;
  label: string;
  previousLabel: string;
  nextLabel: string;
};

export function ProjectGalleryCarousel({
  children,
  total,
  label,
  previousLabel,
  nextLabel,
}: ProjectGalleryCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;
    const updateControls = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const maxScroll = track.scrollWidth - track.clientWidth;
        setCanGoBack(track.scrollLeft > 2);
        setCanGoForward(maxScroll > 2 && track.scrollLeft < maxScroll - 2);
        setProgress(maxScroll > 2 ? Math.min(100, (track.scrollLeft / maxScroll) * 100) : 100);
      });
    };

    track.addEventListener("scroll", updateControls, { passive: true });
    window.addEventListener("resize", updateControls);
    updateControls();
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", updateControls);
      window.removeEventListener("resize", updateControls);
    };
  }, [total]);

  const scrollByImage = (direction: -1 | 1) => {
    const track = trackRef.current;
    const image = track?.querySelector<HTMLElement>(".project-detail-gallery-slide");
    if (!track || !image) return;

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    track.scrollBy({ left: direction * (image.offsetWidth + gap), behavior });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      scrollByImage(event.key === "ArrowLeft" ? -1 : 1);
    }
  };

  return (
    <div className="project-detail-gallery-carousel" role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="project-collection-toolbar">
        <div className="project-collection-meter" aria-label={`${total} ${label}`}>
          <span>{String(total).padStart(2, "0")}</span>
          <div className="project-collection-progress" aria-hidden="true">
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
        <div className="project-collection-controls">
          <button type="button" onClick={() => scrollByImage(-1)} disabled={!canGoBack} aria-label={previousLabel}>
            <ArrowLeft size={17} />
          </button>
          <button type="button" onClick={() => scrollByImage(1)} disabled={!canGoForward} aria-label={nextLabel}>
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
      <div
        className="project-detail-gallery-track"
        ref={trackRef}
        tabIndex={0}
        aria-label={label}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </div>
  );
}
