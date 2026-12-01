const nonImagePageHosts = new Set([
  "github.com",
  "gitlab.com",
  "bitbucket.org",
]);

export function isProjectImageUrl(value: string | null | undefined): value is string {
  if (!value?.trim()) return false;

  try {
    const url = new URL(value.trim(), "http://localhost");
    return (url.protocol === "http:" || url.protocol === "https:")
      && !nonImagePageHosts.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function getProjectImageSources(
  coverUrl: string | null | undefined,
  images: Array<{ url: string }>,
) {
  const sources = [
    ...(isProjectImageUrl(coverUrl) ? [coverUrl.trim()] : []),
    ...images.filter((image) => isProjectImageUrl(image.url)).map((image) => image.url.trim()),
  ];

  return [...new Set(sources)];
}
