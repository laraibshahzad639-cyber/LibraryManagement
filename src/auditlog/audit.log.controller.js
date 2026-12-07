import { getAuditLogs } from './audit.log.service.js';
import { errorMessage } from '../utils/errorMessage.js';
import { sucessMessage } from '../utils/sucessMessage.js';
export const getAllAuditLogsController = async (req, res, next) => {
  try {
    const role = req.user.role;
    if (role !== 'ADMIN') {
      return errorMessage(
        res,
        403,
        'Access deniesd only admin can acess audit logs'
      );
    }
    const auditLogs = await getAuditLogs();
    if (!auditLogs || auditLogs.length == 0) {
      return errorMessage(res, 404, 'Audit Logs not found');
    }
    return sucessMessage(
      res,
      200,
      'Audit Logs fetched sucessfully ',
      auditLogs
    );
  } catch (error) {
    next(error);
  }
};
