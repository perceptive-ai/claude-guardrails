import db from '@/lib/server/models/db';

export async function GET(): Promise<Response> {
  const users = await db.user.findMany();
  return Response.json({ users });
}
