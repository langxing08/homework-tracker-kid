import type { NextRequest } from 'next/server';

/**
 * Resolve the public origin for the current request.
 *
 * APP_ORIGIN pins the production origin (custom domain). Preview hosts
 * (workers.dev alias/version URLs) fall back to the request origin so that
 * OAuth redirect URIs, child entry links, etc. match the host being used.
 */
export function publicOrigin(reqOrigin: string): string {
  if (process.env.APP_ORIGIN && !reqOrigin.endsWith('.workers.dev')) {
    return process.env.APP_ORIGIN;
  }
  return reqOrigin;
}
