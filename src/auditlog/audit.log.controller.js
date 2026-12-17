import { addAuditLogs, getAuditLogs } from './audit.log.service.js';
import { errorMessage } from '../utils/errorMessage.js';
import { sucessMessage } from '../utils/sucessMessage.js';
export const getAllAuditLogsController = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    const page1 = Number(page) || 1;
    const limit1 = Number(limit) || 10;

    const role = req.user.role;
    const userId = req.user.userId;

    const [auditLogs, meta] = await getAuditLogs(page1, limit1, role, userId);
    console.log('check auditlogs', auditLogs);

    if (!auditLogs || auditLogs.length === 0) {
      console.log('check error');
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
