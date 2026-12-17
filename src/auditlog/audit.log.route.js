import express from 'express';
import { getAllAuditLogsController } from './audit.log.controller.js';
import { authenticationMiddleware } from '../middleware/auth.middleware.js';
import { isAdmin } from '../middleware/role.middleware.js';
const auditRoute = express.Router();

auditRoute.get(
  '/auditLogs',
  authenticationMiddleware,
  getAllAuditLogsController
);

export { auditRoute };
