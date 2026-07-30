'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/lib/auth/dal';
import { generateStrategicAnalysis } from './generateAnalysis';

export async function generateAnalysisAction(leadId: string) {
  const user = await requireRole('TEAM', 'ADMIN');

  const result = await generateStrategicAnalysis(leadId, user.id);

  revalidatePath(`/leads/${leadId}`);
  revalidatePath('/leads');

  return result;
}
