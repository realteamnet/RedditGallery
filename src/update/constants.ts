import { INFO } from './INFO';
import { metaKey } from './metaKey';

export const UPDATE_URL = metaKey(INFO.scriptMetaStr, 'updateURL') || metaKey(INFO.scriptMetaStr, 'downloadURL') || '';

export const CHECK_MS = 15 * 60 * 1000;   // at most one request this often

export const VERSION = INFO.script?.version || '0';

export const ABOUT = `Web Gallery View ${VERSION}`;

// The project page, from the header like the update address.
export const HOME_URL = metaKey(INFO.scriptMetaStr, 'homepageURL') || '';
