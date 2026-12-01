"use client";

import { useState } from "react";
import { Layers3 } from "lucide-react";
import { isProjectImageUrl } from "@/lib/project-images";

type ProjectCoverImageProps = {
  sources: Array<string | null | undefined>;
  alt: string;
  className: string;
  fallbackLabel: string;
};

export function ProjectCoverImage({ sources, alt, className, fallbackLabel }: ProjectCoverImageProps) {
  const validSources = [...new Set(sources.filter(isProjectImageUrl).map((source) => source.trim()))];
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const currentSource = validSources.find((source) => !failedSources.includes(source));

  if (!currentSource) {
    return (
      <div className={`${className} project-cover-fallback`} role="img" aria-label={fallbackLabel}>
        <Layers3 size={24} />
        <span>{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      className={className}
      src={currentSource}
      alt={alt}
      onError={() => setFailedSources((current) => [...current, currentSource])}
    />
  );
}
