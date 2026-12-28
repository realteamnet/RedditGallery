import { st } from '../state/st';

export function coverPage(on) {
  if (on === st.pageHidden) return;
  st.pageHidden = on;
  if (on) { st.pageScroll = scrollY; if (st.site.hidePage) document.body.style.display = 'none'; }
  else { if (st.site.hidePage) document.body.style.display = ''; scrollTo(0, st.pageScroll); }
}
