import { dom } from '../ui/dom';

// Clicking any empty space around the media goes back to the grid: the area the media
// sits in, and the gaps beside the post buttons underneath it.
// The blurred .amb layer takes no clicks, so it counts as lb. The empty space of the top row
// counts too: beside the title, beside the details line, between the controls.
export function backdrop(t) {
  return t === dom.stage || t === dom.lb || t === dom.tb || t === dom.cap || (t.parentNode === dom.cap && t.classList.contains('row'));
}
