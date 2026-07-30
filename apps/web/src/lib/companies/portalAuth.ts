import 'server-only';
import { prisma } from '@/lib/db';
import { hashApiSecret } from './apiKeyTokens';

const rateLimitBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 60;

export function checkPortalRateLimit(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitBuckets.get(key) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitBuckets.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  rateLimitBuckets.set(key, timestamps);
  return true;
}

interface PortalAuthResult {
  ok: boolean;
  status: number;
  error?: string;
  companyId?: string;
  apiKeyId?: string;
}

// Resolve e valida a chave de API de uma empresa pro Client Core. Nunca
// distingue "chave não existe" de "secret errado" na mensagem de erro —
// as duas voltam como 401 genérico, pra não dar pista de enumeração.
export async function authenticatePortalRequest(publicKey: string, secretHeader: string | null): Promise<PortalAuthResult> {
  if (!secretHeader) {
    return { ok: false, status: 401, error: 'missing api secret' };
  }

  if (!checkPortalRateLimit(publicKey)) {
    return { ok: false, status: 429, error: 'rate limit exceeded' };
  }

  const apiKey = await prisma.companyApiKey.findUnique({ where: { publicKey } });
  if (!apiKey || apiKey.revokedAt) {
    return { ok: false, status: 401, error: 'unauthorized' };
  }

  const secretHash = hashApiSecret(secretHeader);
  if (secretHash !== apiKey.secretHash) {
    return { ok: false, status: 401, error: 'unauthorized' };
  }

  await prisma.companyApiKey.update({
    where: { id: apiKey.id },
    data: { lastUsedAt: new Date() },
  });

  return { ok: true, status: 200, companyId: apiKey.companyId, apiKeyId: apiKey.id };
}
