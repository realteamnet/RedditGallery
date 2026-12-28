// Swipe sideways for the next / previous item, swipe up to go back to the grid. On a
// video or animation a quick flick still steps, but a slower slide scrubs through it:
// once a touch has lasted FLICK_MS and is moving sideways, it belongs to the video.
export const FLICK_MS = 250;

export const SCRUB_SPAN = 60;   // a slide across the whole screen covers at most this many seconds
