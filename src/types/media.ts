// One picture or video of a post.
export interface Item {
  type: 'image' | 'video';
  /** The full file: what the lightbox shows. */
  src: string;
  /** A still for the tile, and the poster of a video. */
  thumb?: string;
  w?: number;
  h?: number;
  /** A video without controls that loops: a converted GIF or a hover clip. */
  animated?: boolean;
  gif?: boolean;
  /** A link preview: the media belongs to another site. */
  external?: boolean;
  /** A smaller file for the grid tile. */
  tile?: string;
  /** A page of the same site that may hold the real video (any-site plugin). */
  page?: string;
  /** true / false once known, undefined until then. */
  sound?: boolean;
  /** v.redd.it: the DASH manifest and the base address of the audio files. */
  dash?: string;
  audio?: string;
  /** Lowercase Redgifs id: the real file is asked from their API. */
  redgifs?: string;
  [extra: string]: any;
}

// A post as the gallery holds it: Reddit's own post data plus the items found in it, or
// { name: 'web:' + key, title, link, url } from the any-site plugin.
export interface Post {
  name: string;
  title?: string;
  permalink?: string;
  link?: string;
  url?: string;
  [extra: string]: any;
}
