export const IMG_EXT = /\.(jpe?g|png|gif|webp|avif|bmp)(?:[?#]|$)/i;

export const VID_EXT = /\.(mp4|webm|mov|m4v)(?:[?#]|$)/i;

export const GIF_EXT = /\.gif(?:[?#]|$)/i;

export const LAZY_ATTRS = ['data-src', 'data-original', 'data-lazy-src', 'data-lazy', 'data-full', 'data-large', 'data-url'];

export const A_MEDIA = ['.jp', '.png', '.gif', '.webp', '.avif', '.mp4', '.webm'].map((x) => `a[href*="${x}" i]`).join(',');

export const PAGE_CHROME = '#wg-host,header,nav,footer,[role="navigation"],[role="banner"]';
