import type { ImageMetadata } from 'astro';
// Brand icons from Simple Icons (CC0), bundled at build time: visitors' browsers never contact the platforms.
import { siDiscord, siGithub, siInstagram, siTelegram, siTwitch, siX, siYoutube } from 'simple-icons';

export const SOCIAL_PLATFORMS = ['auto', 'x', 'youtube', 'instagram', 'twitch', 'discord', 'telegram', 'github', 'website'] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

// Colors are darker than some official brand colors so the icon stays visible on its white badge (3:1 or more).
// "path" is a 24x24 SVG path; websites without a preset get the globe drawn in SocialLinks.astro.
const presets: Record<Exclude<SocialPlatform, 'auto'>, { label: string; badge: string; color: string; path?: string }> = {
  x: { label: 'X', badge: 'X', color: '#242424', path: siX.path },
  youtube: { label: 'YouTube', badge: 'YT', color: '#c62828', path: siYoutube.path },
  instagram: { label: 'Instagram', badge: 'IG', color: '#b52b70', path: siInstagram.path },
  twitch: { label: 'Twitch', badge: 'TW', color: '#7840c9', path: siTwitch.path },
  discord: { label: 'Discord', badge: 'DC', color: '#5865f2', path: siDiscord.path },
  telegram: { label: 'Telegram', badge: 'TG', color: '#187ba5', path: siTelegram.path },
  github: { label: 'GitHub', badge: 'GH', color: '#444444', path: siGithub.path },
  website: { label: 'Website', badge: 'WWW', color: '#546773' },
};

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
  let url: URL;
  try { url = new URL(link.url.trim()); } catch { return undefined; }
  if (!['https:', 'http:', 'mailto:'].includes(url.protocol)) return undefined;
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  const isHost = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  const inferred = isHost('x.com') || isHost('twitter.com') ? 'x'
    : isHost('youtube.com') || isHost('youtu.be') ? 'youtube'
    : isHost('instagram.com') ? 'instagram'
    : isHost('twitch.tv') ? 'twitch'
    : isHost('discord.com') || isHost('discord.gg') ? 'discord'
    : isHost('t.me') || isHost('telegram.me') ? 'telegram'
    : isHost('github.com') ? 'github' : 'website';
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
