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
    console.log('check users ', getUsers);
    if (getUsers.isDeleted === true) {
      return errorMessage(res, 404, 'Deleted users not allowed ');
    }
    const safeUsers = getUsers.map(({ password: _password, ...user }) => user);

    return sucessMessage(res, 200, 'Users fetched sucess fully', {
      getUsers: safeUsers,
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

    console.log('DEBUG users:', users);

    if (!users) {
      return errorMessage(res, 404, 'Users  not found');
    }
    if (users.isDeleted === true) {
      return errorMessage(res, 404, 'User not found, this user is deleted');
    }
    const { password: _password, ...safeUser } = users;

    return sucessMessage(res, 200, 'Users fetched sucessfully', safeUser);
  } catch (error) {
    console.log('check eerror', error);
    next(error);
  }
};
//M-04
export const deleteUsersController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const role = req.user.role;
    const { isDeleted } = req.query;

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
    if (users.role == 'ADMIN') {
      return errorMessage(res, 400, 'You cnnot delete your own account');
    }

    if (isDeleted !== 'true') {
      console.log('check deleted status', isDeleted);

      return errorMessage(res, 400, 'Invalid  deleted status');
    }
    const isDeletedBool = isDeleted === 'true';

    const deletedUser = await deleteUsers(id, role, isDeletedBool);

    if (!deletedUser) {
      return errorMessage(res, 400, 'User delete failed ');
    }
    const { password: _password, ...safeUser } = users;
    await addAuditLogs({
      action: 'DELETE',
      actorId: req.user.userId,
      actorEmail: req.user.email,
      entity: 'USER',
      entityId: id,
      outcome: 'SUCCESS',
    });
    return sucessMessage(res, 200, 'Users Deleted Sucessfully ', safeUser);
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

    console.log('check isActive type', typeof isActive);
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
    const { password: _password, ...safeUser } = user;

    return sucessMessage(
      res,
      200,
      'User status updated successfully',
      safeUser
    );
  } catch (error) {
    console.log('check error', error);
    next(error);
  }
};
