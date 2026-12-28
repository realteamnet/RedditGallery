// Masonry layout (items are placed by estimated height, so
// appending never reshuffles what's already on screen)
export const GAP = 8;

// Auto column count on a desktop screen (colCountByRows).
export const ROWS_ON_SCREEN = 3.5;     // landscape tiles stacked in the window's height
export const LANDSCAPE = 1.5;          // the width : height taken for "a landscape tile"
export const MAX_AUTO_COLS = 12;
export const MIN_AUTO_COL = 180;       // px: a column is never made narrower than this to get there
