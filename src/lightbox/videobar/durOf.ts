export function durOf(v) {
  return (Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 0);
}
