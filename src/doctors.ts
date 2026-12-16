import {
  cleanUrl,
  type Doctor,
  getUrlFromRedirect,
  Reply,
  cleanUrlReply,
} from './doctor';

export const bilibili: Doctor = async (url: URL): Promise<Reply[]> => {
  if (url.hostname === 'www.bilibili.com' || url.hostname === 'bilibili.com') {
    return [
      cleanUrlReply(url),
      { title: 'VxBilibili', href: `https://vxbilibili.com${url.pathname}` },
    ];
  }
  if (url.hostname === 'b23.tv' || url.hostname === 'bili2233.cn') {
    const u = await getUrlFromRedirect(url.href);
    if (u) {
      return [
        { title: 'Bilibili', href: cleanUrl(u).href },
        { title: 'VxBilibili', href: `https://vxbilibili.com${u.pathname}` },
      ];
    }
    return [];
  }
  return [];
};

const twitter: Doctor = async (url: URL): Promise<Reply[]> => {
  if (url.hostname === 'twitter.com' || url.hostname === 'x.com') {
    const parts = url.pathname.substring(1).split('/');
    if (parts.length !== 3 || parts[1] !== 'status') {
      const clean = cleanUrlReply(url);
      url.hostname = 'nitter.click';
      const nitter = { title: 'Nitter', href: cleanUrlReply(url).href };
      return [clean, nitter];
    }
    return [
      { title: 'FixupX', href: `https://fixupx.com${url.pathname}` },
      { title: 'FxTwitter', href: `https://fxtwitter.com${url.pathname}` },
      { title: 'VxTwitter', href: `https://vxtwitter.com${url.pathname}` },
      { title: 'Nitter', href: `https://nitter.click${url.pathname}` },
    ];
  }
  return [];
};

const xhs: Doctor = async (url: URL): Promise<Reply[]> => {
  if (url.hostname === 'xhslink.com') {
    const u = await getUrlFromRedirect(url.href);
    if (u) {
      const href = cleanUrl(u, ['xsec_token']).href;
      return [{ title: '小红书', href: href }];
    }
    return [];
  }
  if (
    url.hostname === 'www.xiaohongshu.com' ||
    url.hostname === 'xiaohongshu.com'
  ) {
    return [{ title: '小红书', href: cleanUrl(url, ['xsec_token']).href }];
  }
  return [];
};

const youtube: Doctor = async (url: URL): Promise<Reply[]> => {
  if (url.hostname === 'youtu.be') {
    const query = new URLSearchParams();
    query.set('v', url.pathname.substring(1));
    if (url.searchParams.get('t')) {
      query.set('t', url.searchParams.get('t') as string);
    }
    const target = new URL('https://youtube.com/watch');
    target.search = query.toString();
    return [{ title: 'Youtube', href: target.href }];
  }
  return [];
};

// Path segments that mark a post, reel or story, as in /p/{code}/,
// /reel/{code}/, /{user}/p/{code}/ or /stories/{user}/{id}/.
const instagramMediaSegments = new Set(['p', 'reel', 'reels', 'tv', 'stories']);

// Rewrites Instagram links to embed proxies, which give Telegram a preview:
// - OGInstagram (https://github.com/seirenkr/OGInstagram) returns Open Graph
//   tags with author, caption and media, for posts, reels, stories and
//   profiles.
// - KKClip (kkScript, the service behind kkinstagram.com) redirects to the
//   media file; it does not handle profiles.
export const instagram: Doctor = async (url: URL): Promise<Reply[]> => {
  if (
    url.hostname !== 'instagram.com' &&
    !url.hostname.endsWith('.instagram.com')
  ) {
    return [];
  }
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length === 0) {
    return [cleanUrlReply(url)];
  }
  // img_index selects an item of a carousel post.
  const href = (host: string) => {
    const target = cleanUrl(new URL(url.href), ['img_index']);
    target.hostname = host;
    return target.href;
  };
  const replies = [{ title: 'OGInstagram', href: href('oginstagram.com') }];
  if (parts.some((part) => instagramMediaSegments.has(part))) {
    replies.push({ title: 'KKClip', href: href('kkclip.com') });
  }
  return replies;
};

const facebook: Doctor = async (url: URL): Promise<Reply[]> => {
  if (url.hostname === 'facebook.com' || url.hostname === 'www.facebook.com') {
    url.hostname = url.hostname.replace('facebook.com', 'facebed.com');
    // Although I want to invoke cleanUrl to kill all tracking variables
    // But only found the preview no longer working if some vars are removed
    // So it behaves conservatively here.
    return [{ title: 'FaceBed', href: url.href }];
  }
  return [];
};

export const cleaner: Doctor = async (url: URL): Promise<Reply[]> => {
  return [cleanUrlReply(url)];
};

export const doctors = [bilibili, twitter, xhs, youtube, instagram, facebook];
