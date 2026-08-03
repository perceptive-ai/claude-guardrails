import db from '@/lib/server/models/db';

export default async function twoAwaits(id: string): Promise<void> {
  try {
    const user = await db.user.findUniqueOrThrow({ where: { id } });
    await db.audit.create({ data: { userId: user.id } });
  } catch (error) {
    throw new Error(`Failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
