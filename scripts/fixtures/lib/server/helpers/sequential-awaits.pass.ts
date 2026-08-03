import db from '@/lib/server/models/db';

export default async function sequentialAwaits(id: string): Promise<string> {
  let name: string;

  try {
    name = (await db.user.findUniqueOrThrow({ where: { id } })).name;
  } catch (error) {
    throw new Error(`User not found: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  try {
    await db.audit.create({ data: { userId: id } });
  } catch (error) {
    throw new Error(`Audit failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return name;
}
