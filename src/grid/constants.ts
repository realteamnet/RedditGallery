// Masonry layout (items are placed by estimated height, so
// appending never reshuffles what's already on screen)
export const GAP = 8;

// Auto column count on a desktop screen (colCountByRows).
export const ROWS_ON_SCREEN = 3.5;     // landscape tiles stacked in the window's height
export const LANDSCAPE = 1.5;          // the width : height taken for "a landscape tile"
export const MAX_AUTO_COLS = 12;
export const MIN_AUTO_COL = 180;       // px: a column is never made narrower than this to get there

// Auto columns by the window's height (0.1.9) instead of its width. Off: the user went back
// to the width rule (0.1.15). The code stays.
export const AUTO_BY_ROWS = false;

// Auto columns by width: the width one column stands for, under and from 700px.
export const NARROW_COL = 230;
export const WIDE_COL = 300;
