import { REDDIT, SITE } from './constants';
import { store } from './store';

export function siteOn() { const v = store.get('sites', {})?.[SITE]; return v === undefined ? REDDIT : !!v; }
