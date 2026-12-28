import { dom } from './dom';
import { $ } from './select';

// Every element the script keeps a reference to. The template is static, so they are all there from the start.
export function collectDom() {
  dom.fab = $('.fab');
  dom.app = $('.app');
  dom.scroller = $('.scroller');
  dom.grid = $('.grid');
  dom.statusEl = $('.status');
  dom.lb = $('.lb');
  dom.stage = $('.stage');
  dom.cap = $('.cap');
  dom.colsSel = $('#cols');
  dom.volPop = $('.volpop');
  dom.tbMute = $('#tbMute');
  dom.gmsSel = $('#gms');
  dom.tb = $('.toolbar');
  dom.vc = $('.vc');
  dom.vseek = $('.vseek');
  dom.vcPlay = $('#vcPlay');
  dom.vcNow = $('#vcNow');
  dom.vcDur = $('#vcDur');
  dom.vpos = $('.vpos');
  dom.vbuf = $('.vbuf');
  dom.vknob = $('.vknob');
  dom.actsEl = $('.acts');
  dom.menuEl = $('.menu');
  dom.postbar = $('.postbar');
  dom.toastEl = $('.toast');
  dom.reportBox = $('#reportBox');
  dom.cmtBox = $('#cmts');
  dom.cmtList = $('#cmList');
  dom.reasonSel = $('#reportReason');
}
