import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { hashShareToken } from '@/lib/leads/shareToken';

export default async function SharedReportPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const tokenHash = hashShareToken(token);

  const share = await prisma.reportShare.findUnique({
    where: { tokenHash },
    include: { analysis: { include: { lead: { select: { companyName: true } } } } },
  });

  if (!share || share.revokedAt || (share.expiresAt && share.expiresAt < new Date())) {
    notFound();
  }

  await prisma.reportShare.update({
    where: { id: share.id },
    data: { viewCount: { increment: 1 } },
  });

  const prospectContent = share.analysis.prospectContent as string | null;

  return (
    <div className="min-h-screen bg-nex-deep relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-[800px] h-[500px] bg-nex-orange/10 blur-[150px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-2xl mx-auto px-6 py-16">
        <div className="flex items-center gap-3 mb-10">
          <div className="relative w-10 h-10 flex items-center justify-center">
            <div className="absolute inset-0 bg-nex-orange/20 blur-xl rounded-full mix-blend-screen" />
            <span className="text-2xl font-black text-white relative z-10 select-none">X</span>
          </div>
          <span className="text-xl font-black tracking-widest uppercase text-white/90">NEX</span>
        </div>

        <div className="liquid-glass rounded-3xl p-8 md:p-12">
          <p className="text-xs uppercase tracking-widest text-white/40 mb-2">Análise Estratégica</p>
          <h1 className="text-3xl font-black tracking-tight mb-8">{share.analysis.lead.companyName}</h1>

          {prospectContent ? (
            <div className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">{prospectContent}</div>
          ) : (
            <p className="text-white/40 text-sm">Conteúdo ainda não disponível.</p>
          )}
        </div>
      </div>
    </div>
  );
}
