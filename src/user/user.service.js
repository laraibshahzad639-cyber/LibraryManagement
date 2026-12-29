import { db } from '../prisma/db.ts';
import { buildPaginationMeta } from '../utils/pagination.js';
export const getAllUsers = async ({
  id,
  name,
  email,
  userId,
  userRole,
  filterRole,
  page1 = 1,
  limit1 = 10,
}) => {
  const offset = (page1 - 1) * limit1;
  let query = db.orm.public.User.where({ isDeleted: false });

  if (id) {
    query = query.where((u) => u.id.eq(id));
  }

  if (userRole !== 'ADMIN' && userId) {
    query = query.where((u) => u.userId.eq(userId));
  }

  if (filterRole) {
    query = query.where((u) => u.role.eq(filterRole));
  }

  if (name) {
    query = query.where((u) => u.name.ilike(`%${name}%`));
  }

  if (email) {
    query = query.where((u) => u.email.ilike(`%${email}%`));
  }
  const countQuery = query.aggregate((a) => ({
    total: a.count(),
  }));
  const dataQuery = query.limit(limit1).offset(offset).all();
  const [getUsers, countResult] = await Promise.all([dataQuery, countQuery]);
  const meta = buildPaginationMeta(Number(countResult.total), page1, limit1);

  return { getUsers, meta };
};

export const getUsersById = async (id) => {
  return await db.orm.public.User.where({ id }).first();
};
export const deleteUsers = async (id, role, isDeleted) => {
  const result = await db.orm.public.User.where({ id }).update({ isDeleted });

  return result;
};
export const UsersStatus = async (id, isActive) => {
  return await db.orm.public.User.where({ id }).update({ isActive });
};

export const uploadImage = async ({ userId, imageUrl }) => {
  const existingUser = await db.orm.public.User.where({ id: userId }).first();
  console.log('check existing Users ', existingUser);

  if (!existingUser) {
    return null;
  }

  const updatedUser = await db.orm.public.User.where({ id: userId }).update({
    imageUrl,
  });

  return updatedUser;
};
