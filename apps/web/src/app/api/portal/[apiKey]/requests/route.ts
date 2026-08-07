import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { authenticatePortalRequest } from '@/lib/companies/portalAuth';
import { getRequestsByCompanyId } from '@/lib/requests/queries';
import { CreateRequestSchema, generateRequestSummary } from '@/lib/requests/shared';
import { isEvolutionCategory } from '@/lib/requests/statusMeta';
import { writeAuditLog } from '@/lib/audit/log';
import type { RequestCategory } from '@prisma/client';

async function authenticate(apiKey: string, request: NextRequest) {
  return authenticatePortalRequest(apiKey, request.headers.get('x-nex-api-secret'));
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ apiKey: string }> }) {
  const { apiKey } = await params;
  const auth = await authenticate(apiKey, request);

  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const requests = await getRequestsByCompanyId(auth.companyId!);
  return NextResponse.json({ requests });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ apiKey: string }> }) {
  const { apiKey } = await params;
  const auth = await authenticate(apiKey, request);

  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  // A Request precisa de um autor (createdById, FK obrigatória). Quem chama
  // aqui é o servidor do Client Core, sem sessão de usuário do NEX Core —
  // usamos o usuário CLIENT que já existe pra essa empresa (criado na
  // conversão, Fase 4) como autor real do pedido.
  const clientUser = await prisma.user.findFirst({
    where: { companyId: auth.companyId, role: 'CLIENT', isActive: true, deletedAt: null },
    orderBy: { createdAt: 'asc' },
  });

  if (!clientUser) {
    return NextResponse.json(
      { error: 'esta empresa ainda não tem um usuário CLIENT — não é possível registrar a solicitação' },
      { status: 422 }
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid json' }, { status: 400 });
  }

  const validated = CreateRequestSchema.safeParse(json);
  if (!validated.success) {
    return NextResponse.json({ error: 'invalid request', details: validated.error.issues }, { status: 400 });
  }

  const data = validated.data;
  const isEvolution = isEvolutionCategory(data.category as RequestCategory);

  let aiSummary: string | null = null;
  if (isEvolution && data.problemReported && data.objective) {
    aiSummary = await generateRequestSummary({
      title: data.title,
      problemReported: data.problemReported,
      objective: data.objective,
      currentBehavior: data.currentBehavior || undefined,
      desiredBehavior: data.desiredBehavior || undefined,
      context: data.context || undefined,
      expectedBenefit: data.expectedBenefit || undefined,
      businessImpact: data.businessImpact || undefined,
    });
  }

  const created = await prisma.request.create({
    data: {
      companyId: auth.companyId!,
      createdById: clientUser.id,
      title: data.title,
      description: data.description,
      category: data.category as RequestCategory,
      problemReported: isEvolution ? data.problemReported || null : null,
      objective: isEvolution ? data.objective || null : null,
      currentBehavior: isEvolution ? data.currentBehavior || null : null,
      desiredBehavior: isEvolution ? data.desiredBehavior || null : null,
      context: isEvolution ? data.context || null : null,
      expectedBenefit: isEvolution ? data.expectedBenefit || null : null,
      businessImpact: isEvolution ? data.businessImpact || null : null,
      urgency: isEvolution && data.urgency ? data.urgency : null,
      aiSummary,
      evolutionQueueStatus: null,
    },
  });

  await writeAuditLog({
    actorUserId: clientUser.id,
    companyId: auth.companyId,
    origin: 'CLIENT',
    action: 'CREATE_REQUEST',
    entityType: 'Request',
    entityId: created.id,
    metadata: { category: data.category, viaPortalApi: true },
  });

  revalidatePath('/requests');

  return NextResponse.json({ request: created }, { status: 201 });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ apiKey: string }> }) {
  const { apiKey } = await params;
  const auth = await authenticate(apiKey, request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const requestId = request.nextUrl.searchParams.get('requestId');
  if (!requestId) return NextResponse.json({ error: 'requestId is required' }, { status: 400 });

  let json: unknown;
  try { json = await request.json(); } catch { return NextResponse.json({ error: 'invalid json' }, { status: 400 }); }
  const body = json as { title?: unknown; description?: unknown };
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (!title || !description) return NextResponse.json({ error: 'title and description are required' }, { status: 400 });

  const existing = await prisma.request.findFirst({ where: { id: requestId, companyId: auth.companyId!, deletedAt: null } });
  if (!existing) return NextResponse.json({ error: 'request not found' }, { status: 404 });

  const updated = await prisma.request.update({ where: { id: existing.id }, data: { title, description } });
  await writeAuditLog({ actorUserId: existing.createdById, companyId: auth.companyId!, origin: 'CLIENT', action: 'UPDATE_REQUEST', entityType: 'Request', entityId: existing.id, metadata: { viaPortalApi: true, fields: ['title', 'description'] } });
  revalidatePath('/requests');
  return NextResponse.json({ request: updated });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ apiKey: string }> }) {
  const { apiKey } = await params;
  const auth = await authenticate(apiKey, request);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const requestId = request.nextUrl.searchParams.get('requestId');
  if (!requestId) return NextResponse.json({ error: 'requestId is required' }, { status: 400 });
  const existing = await prisma.request.findFirst({ where: { id: requestId, companyId: auth.companyId!, deletedAt: null } });
  if (!existing) return NextResponse.json({ error: 'request not found' }, { status: 404 });
  await prisma.request.update({ where: { id: existing.id }, data: { deletedAt: new Date() } });
  await writeAuditLog({ actorUserId: existing.createdById, companyId: auth.companyId!, origin: 'CLIENT', action: 'DELETE_REQUEST', entityType: 'Request', entityId: existing.id, metadata: { viaPortalApi: true } });
  revalidatePath('/requests');
  return NextResponse.json({ ok: true });
}
