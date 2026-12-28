import { cfg } from '../../core/cfg';
import { setHTML } from '../../core/setHTML';
import { TB_ICON } from './constants';
import { noSound } from './noSound';
import { dom } from '../../ui/dom';
import { $ } from '../../ui/select';

export function renderMute() {
  for (const id of ['#mute', '#tbMute']) {      // header button and lightbox toolbar button
    const b = $(id);
    const none = id === '#tbMute' && noSound();
    setHTML(b, none ? TB_ICON.nosound : cfg.muted ? TB_ICON.muted : TB_ICON.sound);
    if (id === '#mute') b.title = cfg.muted ? 'All videos are muted (click for sound)' : 'Sound is on for all videos (click to mute)';
    else {
      b.title = none ? 'This video has no sound' : (cfg.muted ? 'Unmute' : 'Mute') + ' (M). Hold and drag up or down for the volume.';
      dom.volPop.style.setProperty('--vol', (cfg.muted ? 0 : cfg.volume) * 100 + '%');
    }
    b.classList.toggle('on', !cfg.muted && !none);
    b.classList.toggle('none', none);
    b.setAttribute('aria-disabled', String(none));
    b.setAttribute('aria-pressed', String(!cfg.muted));
  }
}
