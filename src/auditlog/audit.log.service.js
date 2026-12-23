import { db } from '../prisma/db.ts';
import { buildPaginationMeta } from '../utils/pagination.js';
export const getAuditLogs = async (
  page1 = 1,
  limit1 = 10,
  role,
  userId,
  validOrder,
  outcome,
  action
) => {
  const offset = (page1 - 1) * limit1;
  let query = db.orm.public.AuditLog;
  if (role !== 'ADMIN') {
    query = query.where({ actorId: userId });
  }
  if (outcome) {
    query = query.where({ outcome: outcome });
  }
  if (action) {
    query = query.where({ action: action });
  }

  const Querycount = query.aggregate((a) => ({
    total: a.count(),
  }));
  const dataQuery = query
    .orderBy((p) =>
      validOrder === 'desc' ? p.createdAt.desc() : p.createdAt.asc()
    )
    .limit(limit1)
    .offset(offset)
    .all();

  const [auditLogs, countResult] = await Promise.all([dataQuery, Querycount]);
  const meta = buildPaginationMeta(Number(countResult.total), page1, limit1);
  return [auditLogs, meta];
};
export const addAuditLogs = async (data) => {
  return await db.orm.public.AuditLog.orderBy((p) => p.createdAt.desc()).create(
    data
  );
};
