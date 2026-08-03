import db from '@/lib/server/models/db';

export default async function constInTry(id: string): Promise<string> {
  try {
    const user = await db.user.findUniqueOrThrow({ where: { id } });
    console.log(user.id);
  } catch (error) {
    throw new Error(`Failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return user.name;
}
