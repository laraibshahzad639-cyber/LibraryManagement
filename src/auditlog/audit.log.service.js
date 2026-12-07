import { db } from '../prisma/db.ts';
export const getAuditLogs = async () => {
  return await db.orm.public.AuditLog.include('actor', (actor) =>
    actor.select('name', 'email')
  ).all();
};
export const addAuditLogs = async (data) => {
  return await db.orm.public.AuditLog.create(data);
};
