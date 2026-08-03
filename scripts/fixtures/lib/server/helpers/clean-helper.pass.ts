import db from '@/lib/server/models/db';

export default async function cleanHelper(id: string): Promise<string> {
  let name: string;

  try {
    name = (await db.user.findUniqueOrThrow({ where: { id } })).name;
  } catch (error) {
    throw new Error(`User not found: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return name;
}
