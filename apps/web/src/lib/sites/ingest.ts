import 'server-only';
import * as z from 'zod';

export const MAX_PAYLOAD_BYTES = 10_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_EVENTS = 60;

// Nomes de evento autorizados — lista fechada, não aceita string livre.
export const ALLOWED_EVENT_NAMES = ['pageview', 'click', 'form_submit', 'conversion'] as const;

export const SiteEventSchema = z.object({
  eventName: z.enum(ALLOWED_EVENT_NAMES),
  sessionId: z.string().max(100).optional(),
  anonymousVisitorId: z.string().max(100).optional(),
  pageUrl: z.string().url().max(2000),
  referrer: z.string().max(2000).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  occurredAt: z.string().datetime().optional(),
});

export type SiteEventInput = z.infer<typeof SiteEventSchema>;

/**
 * Rate limiter em memória — suficiente pra fundação/deploy single-instance.
 * Se o NEX Core escalar horizontalmente, isso precisa virar Redis (ou similar)
 * pra funcionar entre instâncias.
 */
const rateLimitBuckets = new Map<string, number[]>();

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitBuckets.get(key) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (timestamps.length >= RATE_LIMIT_MAX_EVENTS) {
    rateLimitBuckets.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  rateLimitBuckets.set(key, timestamps);
  return true;
}

export function isDomainAuthorized(origin: string | null, referer: string | null, registeredDomain: string): boolean {
  const candidates = [origin, referer].filter((v): v is string => Boolean(v));
  if (candidates.length === 0) return false;

  return candidates.some((value) => {
    try {
      const host = new URL(value).hostname.toLowerCase();
      return host === registeredDomain || host.endsWith(`.${registeredDomain}`);
    } catch {
      return false;
    }
  });
}

export function isTimestampSane(occurredAt: string | undefined): boolean {
  if (!occurredAt) return true;
  const t = new Date(occurredAt).getTime();
  if (Number.isNaN(t)) return false;
  const now = Date.now();
  const FIVE_MIN = 5 * 60 * 1000;
  const TWENTY_FOUR_H = 24 * 60 * 60 * 1000;
  return t <= now + FIVE_MIN && t >= now - TWENTY_FOUR_H;
}
