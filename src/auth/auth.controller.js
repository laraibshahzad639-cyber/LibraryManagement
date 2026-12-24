import { errorMessage } from '../utils/errorMessage.js';
import {
  getMyUsers,
  handleGoogleLogin,
  loginUser,
  registerUser,
} from './auth.service.js';
import jwt from 'jsonwebtoken';
import argon2 from 'argon2';
import { sucessMessage } from '../utils/sucessMessage.js';
import { addAuditLogs } from '../auditlog/audit.log.service.js';
import { loginSchema, registerSchema } from './auth.validator.js';

export const registerUserController = async (req, res, next) => {
  try {
    const result = registerSchema.safeParse(req.body);
    if (!result.success) {
      return errorMessage(res, 400, result.error.issues[0].message);
    }

    const { name, email, password } = result.data;

    const existingEmail = await loginUser(email);
    if (existingEmail) {
      return errorMessage(res, 400, 'Email already exist');
    }
    const hashedPassword = await argon2.hash(password);

    const user = await registerUser({
      name,
      email,
      password: hashedPassword,
    });
    const { password: _password, ...safeUser } = user;
    await addAuditLogs({
      action: 'REGISTER',
      actorId: user.id,
      entity: 'USER',
      actorEmail: user.email,
      entityId: user.id,
      outcome: 'SUCCESS',
    });

    return sucessMessage(res, 201, 'User register sucessfully', safeUser);
  } catch (error) {
    console.log('check error', error);
    next(error);
  }
};
export const loginUserController = async (req, res, next) => {
  try {
    const result = loginSchema.safeParse(req.body);
    if (!result.success) {
      return errorMessage(res, 400, result.error.issues[0].message);
    }
    const { email, password } = result.data;

    const user = await loginUser(email.toLowerCase());

    if (!user || user.isDeleted === true) {
      return errorMessage(res, 401, 'Invalid Email or Password');
    }
    // if(user.isDeleted===true){
    //       return errorMessage(res,400,"Invalid Email and Password")
    //     }
    const isPasswordValid = await argon2.verify(user.password, password);
    if (!isPasswordValid) {
      return errorMessage(res, 401, 'Invalid Email or Password');
    }

    if (!user.isActive) {
      return errorMessage(res, 403, 'Your account has been deactivated');
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }

    const accessToken = jwt.sign(
      { userId: user.id, role: user.role, isActive: user.isActive },
      process.env.JWT_SECRET,
      {
        expiresIn: '2d',
        algorithm: 'HS256',
      }
    );

    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 2 * 24 * 60 * 60 * 1000,
      path: '/',
    });
    const { password: _password, ...safeUser } = user;

    return sucessMessage(res, 200, 'Login successful', {
      user: safeUser,
    });
  } catch (error) {
    console.error('Login Error:', error);
    next(error);
  }
};
export const logoutUserController = async (req, res, next) => {
  try {
    res.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',

      path: '/',
    });

    return sucessMessage(res, 200, 'logout sucessfull');
  } catch (error) {
    next(error);
  }
};
export const getMyUsersController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const myUser = await getMyUsers(userId);

    if (!myUser) {
      return errorMessage(res, 404, 'User not found ');
    }

    const { password: _password, ...safeUser } = myUser;

    return sucessMessage(
      res,
      200,
      'My user profile fetched successfully',
      safeUser
    );
  } catch (error) {
    console.error('getMyUsersController', error);
    next(error);
  }
};
export const googleCallBackController = async (req, res, next) => {
  try {
    const { name, email, googleId } = req.body;

    const user = await handleGoogleLogin({ name, email, googleId });
    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: '2d',
        algorithm: 'HS256',
      }
    );
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 2 * 24 * 60 * 60 * 1000,
      path: '/',
    });
    return sucessMessage(res, 200, 'Google login SuccessFull', user);
  } catch (error) {
    next(error);
  }
};
