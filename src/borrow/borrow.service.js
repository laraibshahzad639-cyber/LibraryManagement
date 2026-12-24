import { db } from '../prisma/db.ts';
import { buildPaginationMeta } from '../utils/pagination.js';

export const addBorrowBooks = async (data) => {
  return await db.orm.public.BorrowRecord.create(data);
};

export const getActiveBorrowRecords = async (userId) => {
  return await db.orm.public.BorrowRecord.where({
    userId,
    status: 'BORROWED',
  }).all();
};

export const getActiveBorrowRecordsByBook = async (bookId) => {
  return await db.orm.public.BorrowRecord.where({
    bookId,
    status: 'BORROWED',
  }).all();
};

export const updateBooksAvailableCopies = async (bookId, availableCopies) => {
  return await db.orm.public.Book.where({ id: bookId }).update({
    availableCopies,
  });
};
export const myBorrowBook = async (userId) => {
  return await db.orm.public.BorrowRecord.where({
    userId,
    status: 'BORROWED',
  })
    .include('book', (book) => book.select('author', 'title'))
    .all();
};
export const borrowHistory = async ({
  role,
  userId,
  page1 = 1,
  limit1 = 10,
}) => {
  const offset = (page1 - 1) * limit1;
  let query = db.orm.public.BorrowRecord;

  if (role !== 'ADMIN') {
    query = query.where({ userId });
  }

  const countQuery = query.aggregate((c) => ({
    total: c.count(),
  }));

  const dataQuery = query
    .orderBy((t) => t.borrowedAt.desc())
    .limit(limit1)
    .offset(offset)
    .include('book', (book) => book.select('title', 'author'))
    .include('user', (user) => user.select('name', 'email'))
    .all();

  const [checkHistory, countResult] = await Promise.all([
    dataQuery,
    countQuery,
  ]);
  const meta = buildPaginationMeta(Number(countResult.total), page1, limit1);

  return { checkHistory, meta };
};

export const getBorrowBookById = async (id) => {
  return await db.orm.public.BorrowRecord.where({ id }).first();
};
export const returnBorrowBook = async (id) => {
  return db.orm.public.BorrowRecord.where({ id }).update({
    status: 'RETURNED',
    returnedAt: new Date(),
  });
};

export const getOverdueBorrowRecords = async (userId, role) => {
  const currentDate = new Date();
  console.log('current time', currentDate);

  let query = await db.orm.public.BorrowRecord.where({
    status: 'BORROWED',
    // dueDate: { lt: currentDate }
  }).where((borrowRecord) => borrowRecord.dueDate.lt(currentDate));

  /**
   * admin => list of admin [] :  admins.map((user)=>user.role) | admins.map((admin)=>admin.role)
   *
   */

  if (role !== 'ADMIN') {
    query = query.where({ userId });
  }

  const overdueBorrowBooks = query
    .include('user', (user) => user.select('name'))
    .include('book', (book) => book.select('title', 'author'))
    .all();

  return overdueBorrowBooks;
};

export const getAllBorrowBooks = async ({ userId, role, page1, limit1 }) => {
  const offset = (page1 - 1) * limit1;
  let query = db.orm.public.BorrowRecord;
  if (role !== 'ADMIN') {
    query = query.where({ status: 'BORROWED', userId });
  }

  const countQuery = query.aggregate((c) => ({
    total: c.count(),
  }));
  console.log('check query count', countQuery);
  const dataQuery = query
    .limit(limit1)
    .offset(offset)
    .include('book', (book) => book.select('author', 'title'))
    .include('user', (user) => user.select('name', 'email', 'role'))
    .all();

  const [borowBooks, countResult] = await Promise.all([dataQuery, countQuery]);
  const meta = buildPaginationMeta(Number(countResult.total), page1, limit1);
  console.log('check meta', meta);

  return { borowBooks, meta };

  // if (role === 'ADMIN') {
  //   return await db.orm.public.BorrowRecord.where({ status: 'BORROWED' }).limit(limit1).offset(offset)
  //     .include('book', (book) => book.select('author', 'title'))
  //     .include('user', (user) =>
  //       user.select('name', 'email', 'password', 'role')
  //     )
  //     .all();
  // }
};
