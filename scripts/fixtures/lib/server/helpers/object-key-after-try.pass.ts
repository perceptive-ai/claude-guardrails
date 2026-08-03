import db from '@/lib/server/models/db';

export default async function objectKeyAfterTry(id: string): Promise<{ rows: number; count: number }> {
  let total: number;

  try {
    const rows = await db.user.findMany({ where: { id } });
    total = rows.length;
  } catch (error) {
    throw new Error(`Failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return { rows: total, count: total };
}
