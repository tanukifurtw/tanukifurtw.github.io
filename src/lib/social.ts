import type { ImageMetadata } from 'astro';
import { safeHref } from './url';
// Brand icons from Simple Icons (CC0), bundled at build time: visitors' browsers never contact the platforms.
import {
  siBilibili,
  siBluesky,
  siDiscord,
  siDouban,
  siFacebook,
  siGithub,
  siInstagram,
  siKofi,
  siLine,
  siMastodon,
  siPatreon,
  siPinterest,
  siPixiv,
  siPlurk,
  siQq,
  siReddit,
  siSinaweibo,
  siSoundcloud,
  siSpotify,
  siSteam,
  siTelegram,
  siThreads,
  siTiktok,
  siTwitch,
  siUntappd,
  siWechat,
  siX,
  siXiaohongshu,
  siYoutube,
  siZhihu,
} from 'simple-icons';

// Keep in sync with the platform select in .pages.yml.
export const SOCIAL_PLATFORMS = [
  'auto',
  'x',
  'bluesky',
  'threads',
  'facebook',
  'instagram',
  'youtube',
  'tiktok',
  'twitch',
  'discord',
  'telegram',
  'line',
  'weibo',
  'qq',
  'wechat',
  'bilibili',
  'xiaohongshu',
  'zhihu',
  'douban',
  'plurk',
  'pixiv',
  'mastodon',
  'reddit',
  'pinterest',
  'spotify',
  'soundcloud',
  'patreon',
  'kofi',
  'steam',
  'untappd',
  'github',
  'email',
  'website',
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

// Colors are the brand colors, darkened where needed so the icon stays visible on its white badge (3:1 or more).
// "path" is a 24x24 SVG path; email and websites without a preset get icons drawn in SocialLinks.astro.
const presets: Record<Exclude<SocialPlatform, 'auto'>, { label: string; badge: string; color: string; path?: string }> = {
  x: { label: 'X', badge: 'X', color: '#242424', path: siX.path },
  bluesky: { label: 'Bluesky', badge: 'BS', color: '#1185fe', path: siBluesky.path },
  threads: { label: 'Threads', badge: 'TH', color: '#242424', path: siThreads.path },
  facebook: { label: 'Facebook', badge: 'FB', color: '#0866ff', path: siFacebook.path },
  instagram: { label: 'Instagram', badge: 'IG', color: '#b52b70', path: siInstagram.path },
  youtube: { label: 'YouTube', badge: 'YT', color: '#c62828', path: siYoutube.path },
  tiktok: { label: 'TikTok', badge: 'TT', color: '#242424', path: siTiktok.path },
  twitch: { label: 'Twitch', badge: 'TW', color: '#7840c9', path: siTwitch.path },
  discord: { label: 'Discord', badge: 'DC', color: '#5865f2', path: siDiscord.path },
  telegram: { label: 'Telegram', badge: 'TG', color: '#187ba5', path: siTelegram.path },
  line: { label: 'LINE', badge: 'LN', color: '#00a400', path: siLine.path },
  weibo: { label: '微博 Weibo', badge: 'WB', color: '#e6162d', path: siSinaweibo.path },
  qq: { label: 'QQ', badge: 'QQ', color: '#1999cf', path: siQq.path },
  wechat: { label: '微信 WeChat', badge: 'WC', color: '#06a251', path: siWechat.path },
  bilibili: { label: 'bilibili', badge: 'BB', color: '#0097c9', path: siBilibili.path },
  xiaohongshu: { label: '小紅書', badge: 'XHS', color: '#ff2442', path: siXiaohongshu.path },
  zhihu: { label: '知乎', badge: 'ZH', color: '#0084ff', path: siZhihu.path },
  douban: { label: '豆瓣', badge: 'DB', color: '#2d963d', path: siDouban.path },
  plurk: { label: 'Plurk', badge: 'PL', color: '#fa554b', path: siPlurk.path },
  pixiv: { label: 'pixiv', badge: 'PX', color: '#0093f5', path: siPixiv.path },
  mastodon: { label: 'Mastodon', badge: 'MA', color: '#6364ff', path: siMastodon.path },
  reddit: { label: 'Reddit', badge: 'RD', color: '#ff4500', path: siReddit.path },
  pinterest: { label: 'Pinterest', badge: 'PI', color: '#bd081c', path: siPinterest.path },
  spotify: { label: 'Spotify', badge: 'SP', color: '#17a349', path: siSpotify.path },
  soundcloud: { label: 'SoundCloud', badge: 'SC', color: '#ff5500', path: siSoundcloud.path },
  patreon: { label: 'Patreon', badge: 'PT', color: '#242424', path: siPatreon.path },
  kofi: { label: 'Ko-fi', badge: 'KF', color: '#f05e30', path: siKofi.path },
  steam: { label: 'Steam', badge: 'ST', color: '#242424', path: siSteam.path },
  untappd: { label: 'Untappd', badge: 'UT', color: '#b28600', path: siUntappd.path },
  github: { label: 'GitHub', badge: 'GH', color: '#444444', path: siGithub.path },
  email: { label: 'Email', badge: '@', color: '#546773' },
  website: { label: 'Website', badge: 'WWW', color: '#546773' },
};

/**
 * Domains that identify a platform when the owner leaves Platform on "auto". More specific domains come first
 * (weixin.qq.com is WeChat, not QQ). Mastodon has no single domain, so it is chosen by hand.
 */
const DOMAINS: [Exclude<SocialPlatform, 'auto' | 'email' | 'website'>, string[]][] = [
  ['x', ['x.com', 'twitter.com']],
  ['bluesky', ['bsky.app', 'bsky.social']],
  ['threads', ['threads.net', 'threads.com']],
  ['facebook', ['facebook.com', 'fb.com', 'fb.me']],
  ['instagram', ['instagram.com']],
  ['youtube', ['youtube.com', 'youtu.be']],
  ['tiktok', ['tiktok.com']],
  ['twitch', ['twitch.tv']],
  ['discord', ['discord.com', 'discord.gg']],
  ['telegram', ['t.me', 'telegram.me']],
  ['line', ['line.me', 'lin.ee']],
  ['weibo', ['weibo.com', 'weibo.cn']],
  ['wechat', ['weixin.qq.com', 'wechat.com']],
  ['qq', ['qq.com']],
  ['bilibili', ['bilibili.com', 'b23.tv']],
  ['xiaohongshu', ['xiaohongshu.com', 'xhslink.com']],
  ['zhihu', ['zhihu.com']],
  ['douban', ['douban.com']],
  ['plurk', ['plurk.com']],
  ['pixiv', ['pixiv.net']],
  ['mastodon', ['mastodon.social']],
  ['reddit', ['reddit.com']],
  ['pinterest', ['pinterest.com', 'pin.it']],
  ['spotify', ['spotify.com']],
  ['soundcloud', ['soundcloud.com']],
  ['patreon', ['patreon.com']],
  ['kofi', ['ko-fi.com']],
  ['steam', ['steamcommunity.com', 'steampowered.com']],
  ['untappd', ['untappd.com']],
  ['github', ['github.com']],
];

export interface SocialLink {
  url: string;
  platform?: SocialPlatform;
  label?: string;
  labelEn?: string;
  description?: string;
  descriptionEn?: string;
  /** Optional uploaded icon; replaces the platform icon (useful for sites without a preset). */
  icon?: ImageMetadata;
}

/** Infer branding locally. No platform embeds, API calls or tracking scripts. */
export function resolveSocial(link: SocialLink) {
  // Same rules as every other typed link (lib/url.ts); social links must also be full addresses.
  const safe = safeHref(link.url);
  if (!safe || !/^(https?|mailto):/i.test(safe)) return undefined;
  const url = new URL(safe);
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  const isHost = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  const inferred: Exclude<SocialPlatform, 'auto'> =
    url.protocol === 'mailto:' ? 'email' : (DOMAINS.find(([, domains]) => domains.some(isHost))?.[0] ?? 'website');
  const platform = !link.platform || link.platform === 'auto' ? inferred : link.platform;
  return {
    ...presets[platform], platform,
    label: link.label?.trim() || presets[platform].label,
    description: link.description?.trim(),
    icon: link.icon,
    href: url.href,
    external: url.protocol !== 'mailto:',
  };
}
