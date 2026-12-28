// Media extraction
export function pickThumb(resolutions, source, target = 640) {
  const list = [...(resolutions || []), source].filter(Boolean);
  if (!list.length) return '';
  return (list.find((r) => r.width >= target) || list[list.length - 1]).url;
}
