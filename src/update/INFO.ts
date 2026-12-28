// Update check: on entering gallery mode, ask the update URL what
// version it is serving and offer it if it is newer than this one.
export const INFO = typeof GM_info !== 'undefined' ? GM_info : {};
