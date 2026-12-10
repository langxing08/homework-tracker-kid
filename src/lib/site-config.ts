import rawConfig from '../../lib/site-config.json';

/** The owner's own site settings (lib/site-config.json), kept current by the owner. */
export interface PlausibleTag {
  /** Full Plausible script URL, e.g. https://plausible.shipsolo.io/js/script.js */
  src: string;
  /** Public site domain the counts are attributed to. */
  domain: string;
}

export interface AnalyticsTags {
  ga4?: string;
  clarity?: string;
  cloudflare?: string;
  gtm?: string;
  plausible?: PlausibleTag;
}

export interface SiteConfig {
  analyticsTags?: AnalyticsTags;
}

export const siteConfig: SiteConfig = rawConfig as SiteConfig;

/** Analytics tags: each vendor script loads only when its key is present here. */
export const analyticsTags: AnalyticsTags = siteConfig.analyticsTags ?? {};
