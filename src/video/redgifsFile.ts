import { st } from '../state/st';

export function redgifsFile(url) {
  if (!st.rgFiles.has(url)) {
    const p = new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'GET', url, responseType: 'blob', timeout: 60000,
        onload: (r) => (r.status === 200 && r.response ? resolve(r.response) : reject(new Error(`HTTP ${r.status}`))),
        onerror: () => reject(new Error('network error')),
        ontimeout: () => reject(new Error('timed out')),
      });
    });
    p.catch(() => st.rgFiles.delete(url));
    st.rgFiles.set(url, p);
    while (st.rgFiles.size > 6) st.rgFiles.delete(st.rgFiles.keys().next().value);
  }
  return st.rgFiles.get(url);
}
