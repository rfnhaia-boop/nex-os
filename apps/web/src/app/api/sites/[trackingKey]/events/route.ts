import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import type { Prisma } from '@prisma/client';
import {
  SiteEventSchema,
  MAX_PAYLOAD_BYTES,
  checkRateLimit,
  isDomainAuthorized,
  isTimestampSane,
} from '@/lib/sites/ingest';

function corsHeaders(origin: string | null) {
  return {
    'Access-Control-Allow-Origin': origin ?? '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(request.headers.get('origin')) });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ trackingKey: string }> }) {
  const origin = request.headers.get('origin');
  const headers = corsHeaders(origin);
  const { trackingKey } = await params;

  // Painéis nunca consultam o site diretamente — essa rota é a única porta
  // de entrada de dado de telemetria, e ela só grava, nunca lê de volta.
  const site = await prisma.site.findUnique({ where: { publicTrackingKey: trackingKey } });
  if (!site || site.status !== 'ACTIVE' || site.deletedAt) {
    return NextResponse.json({ error: 'site not found' }, { status: 404, headers });
  }

  if (!isDomainAuthorized(origin, request.headers.get('referer'), site.domain)) {
    return NextResponse.json({ error: 'domain not authorized' }, { status: 403, headers });
  }

  if (!checkRateLimit(trackingKey)) {
    return NextResponse.json({ error: 'rate limit exceeded' }, { status: 429, headers });
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).length > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: 'payload too large' }, { status: 413, headers });
  }

  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400, headers });
  }

  const parsed = SiteEventSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid event', details: parsed.error.issues }, { status: 400, headers });
  }

  const event = parsed.data;

  if (!isTimestampSane(event.occurredAt)) {
    return NextResponse.json({ error: 'invalid timestamp' }, { status: 400, headers });
  }

  const occurredAt = event.occurredAt ? new Date(event.occurredAt) : new Date();

  // Duplicidade: mesmo site+sessão+evento+timestamp exato já registrado.
  const duplicate = await prisma.siteEvent.findFirst({
    where: {
      siteId: site.id,
      sessionId: event.sessionId,
      eventName: event.eventName,
      occurredAt,
    },
    select: { id: true },
  });
  if (duplicate) {
    return NextResponse.json({ ok: true, duplicate: true }, { status: 200, headers });
  }

  await prisma.siteEvent.create({
    data: {
      siteId: site.id,
      eventName: event.eventName,
      sessionId: event.sessionId,
      anonymousVisitorId: event.anonymousVisitorId,
      pageUrl: event.pageUrl,
      referrer: event.referrer,
      metadata: event.metadata as Prisma.InputJsonValue | undefined,
      occurredAt,
    },
  });

  return NextResponse.json({ ok: true }, { status: 201, headers });
}
