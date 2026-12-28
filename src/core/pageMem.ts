import { store } from './store';

export const pageMem = {
  list: () => store.get('galleryPages', []),
  has(k) { return this.list().includes(k); },
  add(k) { store.set('galleryPages', [...this.list().filter((x) => x !== k), k].slice(-500)); },
  del(k) { if (this.has(k)) store.set('galleryPages', this.list().filter((x) => x !== k)); },
};
