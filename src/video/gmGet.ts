/* ---- sound: item.sound is true / false / undefined (not known yet) ---- */
// Cross-origin reads go through GM_xmlhttpRequest: v.redd.it and api.redgifs.com do not
// promise CORS headers for reddit.com.
export function gmGet(url: string, headers: Record<string, string> = {}) {
  return new Promise<{ status: number; text: string }>((resolve, reject) => {
    if (typeof GM_xmlhttpRequest !== 'function') { reject(new Error('GM_xmlhttpRequest unavailable')); return; }
    GM_xmlhttpRequest({
      method: 'GET', url, headers, timeout: 10000,
      onload: (r) => resolve({ status: r.status, text: r.responseText || '' }),
      onerror: () => reject(new Error('network error')),
      ontimeout: () => reject(new Error('timed out')),
    });
  });
}
