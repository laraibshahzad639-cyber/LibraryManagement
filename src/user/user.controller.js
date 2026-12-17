import { errorMessage } from '../utils/errorMessage.js';
import { sucessMessage } from '../utils/sucessMessage.js';
import {
  deleteUsers,
  getAllUsers,
  getUsersById,
  UsersStatus,
} from './user.service.js';
import { addAuditLogs } from '../auditlog/audit.log.service.js';
export const getUsersController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, role: filterRole, page, limit } = req.query;
    const page1 = Number(page) || 1;
    const limit1 = Number(limit) || 10;
    const userId = req.user.userId;
    const userRole = req.user.role;

    const users = await getUsersById(id);
    if (!users) {
      return errorMessage(res, 404, 'Users not found');
    }

    const { getUsers, meta } = await getAllUsers({
      id,
      name,
      email,
      userId,
      userRole,
      filterRole,
      page1,
      limit1,
    });

    return sucessMessage(res, 200, 'Users fetched sucess fully', {
      getUsers,
      meta,
    });
  } catch (error) {
    console.log('check error', error);
    next(error);
  }
};
export const getUsersByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const users = await getUsersById(id);
    if (!users) {
      return errorMessage(res, 404, 'Users  not found');
    }

    return sucessMessage(res, 200, 'Users fetched sucessfully', users);
  } catch (error) {
    console.log('check eerror', error);
    next(error);
  }
};
export const deleteUsersController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const role = req.user.role;
    const { isDeleted } = req.query;
    console.log('Query params received:', req.query);

    const users = await getUsersById(id, role);
    if (!users) {
      await addAuditLogs({
        action: 'DELETE',
        actorId: req.user.userId,
        actorEmail: req.user.email,
        entity: 'USER',
        entityId: req.user.userId,
        outcome: 'FAILURE',
      });
      return errorMessage(res, 404, 'Users not found ');
    }
    if (isDeleted !== 'true') {
      return errorMessage(res, 400, 'Invalid  deleted status');
    }
    const deletedUser = await deleteUsers(id, role, isDeleted);
    if (!deletedUser) {
      return errorMessage(res, 400, 'User delete failed ');
    }

    return sucessMessage(res, 200, 'Users Deleted Sucessfully ', deletedUser);
    await addAuditLogs({
      action: 'DELETE',
      actorId: req.user.userId,
      actorEmail: req.user.email,
      entity: 'USER',
      entityId: id,
      outcome: 'SUCCESS',
    });
  } catch (error) {
    console.log('check error', error);
    next(error);
  }
};
export const UsersSatusController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { isActive } = req.query;

    const user = await getUsersById(id);

    if (!user) {
      return errorMessage(res, 404, 'User not found');
    }

    if (id == userId) {
      await addAuditLogs({
        action: 'STATUS_CHANGE',
        actorId: userId,
        actorEmail: user.email,
        entity: 'USER',
        entityId: user.id,
        outcome: 'FAILURE',
      });
      return errorMessage(res, 400, 'You cannot deactivate your own account');
    }
    if (isActive !== 'true' && isActive !== 'false') {
      await addAuditLogs({
        action: 'STATUS_CHANGE',
        actorId: userId,
        actorEmail: user.email,
        entity: 'USER',
        entityId: user.id,
        outcome: 'FAILURE',
      });
      return errorMessage(res, 400, 'isActive must be true or false');
    }

    const deactiveUser = await UsersStatus(id, isActive);
    await addAuditLogs({
      action: 'STATUS_CHANGE',
      actorId: userId,
      actorEmail: user.email,
      entity: 'USER',
      entityId: user.id,
      outcome: 'SUCCESS',
    });

    return sucessMessage(
      res,
      200,
      'User status updated successfully',
      deactiveUser
    );
  } catch (error) {
    console.log('check error', error);
    next(error);
  }
};
