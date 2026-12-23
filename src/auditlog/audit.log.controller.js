import { addAuditLogs, getAuditLogs } from './audit.log.service.js';
import { errorMessage } from '../utils/errorMessage.js';
import { sucessMessage } from '../utils/sucessMessage.js';
export const getAllAuditLogsController = async (req, res, next) => {
  try {
    const { page, limit, outcome, createdAt, action } = req.query;

    // const page1 = Number(page) || 1;
    // const limit1 = Number(limit) || 10;
    const page1 = Math.max(1, Number(page) || 1);
    const limit1 = Math.max(1, Number(limit) || 10);

    const role = req.user.role;
    const userId = req.user.userId;
    let validOrder =
      createdAt === 'asc' ? 'asc' : createdAt === 'desc' ? 'desc' : undefined;

    //   if (!validOrder) {
    //   return errorMessage(res, 400, 'Invalid order');
    // }
    if (
      outcome !== undefined &&
      outcome !== 'SUCCESS' &&
      outcome !== 'FAILURE'
    ) {
      return errorMessage(res, 400, 'Invalid outcome');
    }
    if (
      action !== undefined &&
      action !== 'CREATE' &&
      action !== 'REGISTER' &&
      action !== 'UPDATE' &&
      action !== 'DELETE' &&
      action !== 'BORROW'
    ) {
      return errorMessage(res, 400, 'Invalid Action');
    }
    const [auditLogs, meta] = await getAuditLogs(
      page1,
      limit1,
      role,
      userId,
      validOrder,
      outcome,
      action
    );

    if (!auditLogs || auditLogs.length === 0) {
      return errorMessage(res, 404, 'Audit Logs not found');
    }

    return sucessMessage(res, 200, 'Audit Logs fetched successfully', {
      auditLogs,
      meta,
    });
  } catch (error) {
    next(error);
  }
};
