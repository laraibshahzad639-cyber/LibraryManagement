import { errorMessage } from '../utils/errorMessage.js';
import { sucessMessage } from '../utils/sucessMessage.js';
import {
  deleteUsers,
  getAllUsers,
  getUsersById,
  uploadImage,
  UsersStatus,
} from './user.service.js';
import { addAuditLogs } from '../auditlog/audit.log.service.js';
import { uploadLocal } from '../middleware/uploads.js';
import { uploadCloud } from '../middleware/uploads.js';
import cloudinary from '../config/cloudinary.config.js'; // <-- Add this at the top of user.controller.js

export const getUsersController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, role: filterRole, page, limit } = req.query;
    const page1 = Number(page) || 1;
    const limit1 = Number(limit) || 10;
    const userId = req.user.userId;
    const userRole = req.user.role;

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
    const safeUsers = getUsers.map(({ password: _password, ...user }) => user);

    return sucessMessage(res, 200, 'Users fetched sucess fully', {
      getUsers: safeUsers,
      meta,
    });
  } catch (error) {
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
    const { password: _password, ...safeUser } = user;

    return sucessMessage(
      res,
      200,
      'User status updated successfully',
      safeUser
    );
  } catch (error) {
    next(error);
  }
};
export const uploadImageController = async (req, res, next) => {
  try {
    if (!req.file) {
      return errorMessage(res, 400, 'No file Uplaod');
    }
    const userId = req.user.userId;
    const imageUrl = `/uploads/${req.file.filename}`;
    const uploadedUser = await uploadImage({ userId, imageUrl });

    if (!uploadedUser) {
      return errorMessage(res, 404, 'User not found ');
    }
    const { password: _password, ...safeUser } = uploadedUser;
    return sucessMessage(res, 201, 'Image uplaod successfully', safeUser);
  } catch (error) {
    console.log('check error', error);
    next(error);
  }
};
export const uploadCloudinaryController = async (req, res, next) => {
  try {
    
    if (!req.file) {
      return errorMessage(res, 400, 'No file uploaded');
    }
    const userId = req.user.userId;
    if (!userId) {
      return errorMessage(res, 404, 'Invalid user id');
    }
    const cloudinaryResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'users' },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      stream.end(req.file.buffer);
    });
    const uploadedUser = await uploadImage({
      userId,
      imageUrl: cloudinaryResult.secure_url,
    });
    const { password: _password, ...safeUser } = uploadedUser;

    return sucessMessage(res, 201, 'Image uploaded sucessfully', safeUser);
  } catch (error) {
    next(error);
  }
};
