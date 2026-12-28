import { cfg } from '../../../../core/cfg';
import { pickThumb } from './pickThumb';
import { redditBase } from './redditBase';
import { smallDash } from './smallDash';

export function extractMedia(post) {
  const src = post.crosspost_parent_list?.[0] || post;
  const prev = src.preview?.images?.[0];
  const prevThumb = prev ? pickThumb(prev.resolutions, prev.source) : '';
  const url = src.url_overridden_by_dest || src.url || '';

  // 1. Reddit galleries
  if (src.is_gallery && src.gallery_data && src.media_metadata) {
    const out = [];
    for (const g of src.gallery_data.items) {
      const m = src.media_metadata[g.media_id];
      if (!m || m.status !== 'valid' || !m.s) continue;
      const isGif = m.e === 'AnimatedImage' && (!m.m || /gif/i.test(m.m));   // else animated WebP etc.
      const thumb = m.p?.length ? (m.p.find((r) => r.x >= 640) || m.p[m.p.length - 1]).u : (m.s.u || m.s.gif);
      if (m.e === 'AnimatedImage' && m.s.mp4) {
        out.push({ type: 'video', src: m.s.mp4, thumb, w: m.s.x, h: m.s.y, animated: true, gif: isGif, sound: false });
      } else if (m.s.u || m.s.gif) {
        out.push({ type: 'image', src: m.s.u || m.s.gif, thumb, w: m.s.x, h: m.s.y, animated: m.e === 'AnimatedImage', gif: isGif });
      }
    }
    return out;
  }

  // 2. v.redd.it video (the MP4 is silent; audio is a separate file, see makeVideo)
  const rv = src.secure_media?.reddit_video || src.media?.reddit_video;
  if (rv?.fallback_url) {
    const silent = !!rv.is_gif || rv.has_audio === false;
    return [{
      type: 'video', src: rv.fallback_url, tile: smallDash(rv.fallback_url, rv.height), thumb: prevThumb, w: rv.width, h: rv.height,
      audio: silent ? '' : redditBase(rv.fallback_url), dash: rv.dash_url || '',
      sound: silent ? false : rv.has_audio,             // undefined when Reddit does not say
      animated: !!rv.is_gif, gif: !!rv.is_gif,          // Reddit converts uploaded GIFs into looping "videos"
    }];
  }

  // 3. GIFs that Reddit converted to MP4. Reddit's copies of Redgifs clips are silent previews;
  //    `redgifs` marks them so makeVideo can swap in the real file, which may have sound.
  const rg = /redgifs\.com\/(?:watch|ifr)\/([a-z0-9]+)/i.exec(url)?.[1]?.toLowerCase();
  const gifMp4 = prev?.variants?.mp4?.source;
  if (gifMp4?.url) {
    const small = prev.variants.mp4.resolutions?.find((r) => r.width >= 640);
    return [{ type: 'video', src: gifMp4.url, tile: small?.url, thumb: prevThumb, w: gifMp4.width, h: gifMp4.height, animated: true, gif: !rg,
      ...(rg ? { redgifs: rg } : { sound: false }) }];
  }
  const rvp = src.preview?.reddit_video_preview;
  if (rvp?.fallback_url) {
    return [{ type: 'video', src: rvp.fallback_url, tile: smallDash(rvp.fallback_url, rvp.height), thumb: prevThumb, w: rvp.width, h: rvp.height, animated: rvp.is_gif !== false,
      ...(rg ? { redgifs: rg } : { sound: false }) }];
  }
  if (/\.gifv(\?|$)/i.test(url)) {
    return [{ type: 'video', src: url.replace(/\.gifv(\?.*)?$/i, '.mp4'), thumb: prevThumb, w: prev?.source?.width, h: prev?.source?.height, animated: true, gif: true }];
  }

  // 4. Direct images
  if (/\.(jpe?g|png|gif|webp|avif)(\?|$)/i.test(url) || src.post_hint === 'image' || /^https?:\/\/(i\.redd\.it|i\.imgur\.com)\//i.test(url)) {
    return [{ type: 'image', src: url, thumb: prevThumb || url, w: prev?.source?.width, h: prev?.source?.height, animated: /\.gif(\?|$)/i.test(url), gif: /\.gif(\?|$)/i.test(url) }];
  }

  // 5. Link posts that only carry a preview image (articles, imgur pages, etc.)
  if (cfg.previews && prev?.source?.url) {
    return [{ type: 'image', src: prev.source.url, thumb: prevThumb, w: prev.source.width, h: prev.source.height, external: true }];
  }
  return [];
}
