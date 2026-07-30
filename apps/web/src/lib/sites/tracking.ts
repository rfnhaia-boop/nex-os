import { randomBytes, createHash } from 'crypto';

export function generatePublicTrackingKey() {
  return `NX-${randomBytes(9).toString('hex').toUpperCase()}`;
}

export function generateTrackingSecret() {
  const secret = randomBytes(24).toString('base64url');
  const secretHash = createHash('sha256').update(secret).digest('hex');
  return { secret, secretHash };
}

export function hashTrackingSecret(secret: string) {
  return createHash('sha256').update(secret).digest('hex');
}
