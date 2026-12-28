export const NEXT_TEXT = /^\s*(next|next page|older|older posts|more|›|»|→|>|>>)\s*$/i;

// The video file a detail page plays, best quality first: its <video>, its og:video, or
// the address in its player set-up script.
export const VID_FILE = /\.(?:mp4|webm|m4v|mov)(?=[/?#]|$)/i;
