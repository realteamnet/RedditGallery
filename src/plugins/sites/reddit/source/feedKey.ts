// A page you put in gallery view stays that way: saved for good, in every tab, until you
// leave gallery view there. Only a deliberate open writes it (see toggle), so no page opens
// as a gallery that was not switched to it. Subreddits and multireddits count as one page
// under every sort. Read fresh each time, because another tab may have changed it.
export function feedKey() {
  const m = /^\/(?:(r\/[^/]+)|(?:user|u)\/([^/]+\/m\/[^/]+))(?:\/(?:hot|new|top|rising|controversial|best))?\/?$/i.exec(location.pathname);
  return m ? (m[1] || 'user/' + m[2]).toLowerCase() : '';
}
