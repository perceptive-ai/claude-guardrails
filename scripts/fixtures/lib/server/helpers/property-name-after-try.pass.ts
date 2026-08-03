import db from '@/lib/server/models/db';

export default async function propertyNameAfterTry(id: string, session: { user: string }): Promise<string> {
  try {
    const user = await db.user.findUniqueOrThrow({ where: { id } });
    console.log(user.id);
  } catch (error) {
    throw new Error(`Failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  return session.user;
}
