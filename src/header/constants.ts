// Gallery autoplay pace: thirds of a second from 1 to 5 seconds, shown as 1.0, 1.3, 1.6, 2.0 ...
export const PACES = Array.from({ length: 13 }, (_, i) => ({
  ms: Math.round((i + 3) * 1000 / 3),
  text: Math.floor((i + 3) / 3) + '.' + '036'[(i + 3) % 3],
}));

// Limits for a pace that is typed in (milliseconds).
export const PACE_MIN = 1000;
export const PACE_MAX = 60000;
