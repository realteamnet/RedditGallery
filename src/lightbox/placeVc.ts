import { st } from '../state/st';

// The media bar is placed by the style sheet (docked above the post bar). What is left to
// do when sizes change is to forget the measured length of its seek track.
export function placeVc() {
  st.seekW = 0;
  st.seekPx = -1;
}
