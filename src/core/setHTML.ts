import { trusted } from './trusted';

export function setHTML(n, html) { n.innerHTML = trusted(html); }
