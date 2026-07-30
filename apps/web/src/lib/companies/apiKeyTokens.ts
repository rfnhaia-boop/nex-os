import { randomBytes, createHash } from 'crypto';

export function generateCompanyApiKey() {
  return `CC-${randomBytes(9).toString('hex').toUpperCase()}`;
}

export function generateApiSecret() {
  const secret = randomBytes(24).toString('base64url');
  const secretHash = createHash('sha256').update(secret).digest('hex');
  return { secret, secretHash };
}

export function hashApiSecret(secret: string) {
  return createHash('sha256').update(secret).digest('hex');
}
