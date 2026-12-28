import { cfg } from '../../core/cfg';
import { setHTML } from '../../core/setHTML';
import { TB_ICON } from '../../header/sound/constants';
import { renderMute } from '../../header/sound/renderMute';
import { dom } from '../../ui/dom';
import { $ } from '../../ui/select';

export function renderToolbar() {
  const wide = cfg.fit === 'width';
  setHTML($<HTMLButtonElement>('#tbFit'), wide ? TB_ICON.fitWidth : TB_ICON.fitScreen);
  $<HTMLButtonElement>('#tbFit').title = wide ? 'Fits the width, tall media scrolls (click or Z: fit the screen)' : 'Fits the screen (click or Z: fit the width)';
  $<HTMLButtonElement>('#tbFit').classList.toggle('on', wide);
  $<HTMLSelectElement>('#tbSpeed').value = String(cfg.speed);
  setHTML($<HTMLButtonElement>('#tbLoop'), TB_ICON.loop);
  $<HTMLButtonElement>('#tbLoop').title = cfg.loop ? 'Looping (click to play once)' : 'Plays once (click to loop)';
  $<HTMLButtonElement>('#tbLoop').classList.toggle('on', cfg.loop);
  $<HTMLButtonElement>('#tbCaption').classList.toggle('on', cfg.caption);
  dom.cap.hidden = !cfg.caption;
  renderMute();
}
