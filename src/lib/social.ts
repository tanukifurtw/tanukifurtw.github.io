export const SOCIAL_PLATFORMS = ['auto', 'x', 'youtube', 'instagram', 'twitch', 'discord', 'telegram', 'github', 'website'] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

const presets = {
  x: { label: 'X', badge: 'X', color: '#242424' },
  youtube: { label: 'YouTube', badge: 'YT', color: '#c62828' },
  instagram: { label: 'Instagram', badge: 'IG', color: '#b52b70' },
  twitch: { label: 'Twitch', badge: 'TW', color: '#7840c9' },
  discord: { label: 'Discord', badge: 'DC', color: '#5865f2' },
  telegram: { label: 'Telegram', badge: 'TG', color: '#187ba5' },
  github: { label: 'GitHub', badge: 'GH', color: '#444444' },
  website: { label: 'Website', badge: 'WWW', color: '#546773' },
};

export interface SocialLink {
  url: string;
  platform?: SocialPlatform;
  label?: string;
  labelEn?: string;
  description?: string;
  descriptionEn?: string;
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
    href: url.href,
    external: url.protocol !== 'mailto:',
  };
}
