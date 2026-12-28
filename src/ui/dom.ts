// The elements the script keeps a reference to. host, root and styleEl are made in buildDom,
// the rest are looked up in collectDom.
export const dom = {} as {
  host: HTMLDivElement;
  root: ShadowRoot;
  styleEl: HTMLStyleElement;
  fab: HTMLButtonElement;
  app: HTMLElement;
  scroller: HTMLElement;
  grid: HTMLElement;
  statusEl: HTMLElement;
  lb: HTMLElement;
  stage: HTMLElement;
  cap: HTMLElement;
  colsSel: HTMLSelectElement;
  volPop: HTMLElement;
  tbMute: HTMLButtonElement;
  gmsSel: HTMLSelectElement;
  tb: HTMLElement;
  vc: HTMLElement;
  vseek: HTMLElement;
  vcPlay: HTMLButtonElement;
  vcNow: HTMLElement;
  vcDur: HTMLElement;
  vpos: HTMLElement;
  vbuf: HTMLElement;
  vknob: HTMLElement;
  actsEl: HTMLElement;
  menuEl: HTMLElement;
  postbar: HTMLElement;
  toastEl: HTMLElement;
  reportBox: HTMLElement;
  cmtBox: HTMLElement;
  cmtList: HTMLElement;
  reasonSel: HTMLSelectElement;
};
