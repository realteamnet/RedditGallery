export function isListingPath(p) {
  return /^(\/r\/[^/]+|\/user\/[^/]+\/m\/[^/]+)?(\/(hot|new|top|rising|controversial|best))?$/i.test(p);
}
