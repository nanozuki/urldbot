export interface Reply {
  title: string;
  href: string;
}

export type Doctor = (url: URL) => Promise<Reply[]>;

const domainLabel = String.raw`[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?`;
const topLevelDomain = String.raw`[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?`;
const urlReg = new RegExp(
  String.raw`(?<![\w.@-])(?:https?:\/\/)?(?:${domainLabel}\.)+${topLevelDomain}(?::\d{1,5})?(?![\w-])(?:[/?#][^\s<>()\[\]{}]*)?`,
  'iu',
);
const trailingMessagePunctuation = /[.,!?;:'"\u3002\uff0c\uff01\uff1f]+$/u;

/* Example for parse url

const u = new URL("https://example.com/users/23?name=Tom&score=2")

> URL {
  href: "https://example.com/users/23?name=Tom&score=2",
  origin: "https://example.com",
  protocol: "https:",
  username: "",
  password: "",
  host: "example.com",
  hostname: "example.com",
  port: "",
  pathname: "/users/23",
  search: "?name=Tom&score=2",
}

u.searchParams

> URLSearchParams { 'name' => 'Tom', 'score' => '2' }

u.searchParams.get('name')

> "Tom"
*/

function parseURL(url: string): URL | null {
  try {
    if (!/^https?:\/\//iu.test(url)) {
      url = `https://${url}`;
    }
    return new URL(url);
  } catch {
    return null;
  }
}

/** Extracts the first HTTP(S) URL or bare domain from a text message. */
export function getUrlFromMessage(message: string): URL | null {
  const match = message.match(urlReg);
  if (!match) {
    return null;
  }
  return parseURL(match[0].replace(trailingMessagePunctuation, ''));
}

export async function getUrlFromRedirect(url: string): Promise<URL | null> {
  const response = await fetch(url, { redirect: 'manual' });
  if (response.status >= 400) {
    console.error(`Failed to fetch URL: ${response.status}`);
    return null;
  }
  const target = response.headers.get('location');
  return target ? parseURL(target) : null;
}

// cleanURL remove all query parameters in URL, except for the specified ones
export function cleanUrl(url: URL, except?: string[]): URL {
  const search = new URLSearchParams();
  for (const key of except || []) {
    const value = url.searchParams.get(key);
    if (value) {
      search.set(key, value);
    }
  }
  url.search = search.toString();
  return url;
}

export function cleanUrlReply(url: URL): Reply {
  return { title: 'Clean URL', href: cleanUrl(url).href };
}
