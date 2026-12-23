import { createDataTypeLookup } from '@prisma/orm-postgres/components';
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
export const borrowHistory = async (role, userId, page1, limit1) => {
  const offset = (page1 - 1) * limit1;
  
  console.log('check  page and limit', page1, limit1);
  if (role === 'ADMIN') {
    return await db.orm.public.BorrowRecord.include('book', (book) =>
      book.select('title', 'author')
    )
      .include('user', (user) => user.select('name'))
      .limit(limit1)
      .offset(offset)

      .all();
  } else {
    return await db.orm.public.BorrowRecord.where({ userId })
      .include('book', (book) => book.select('title', 'author'))
      .include('user', (user) => user.select('name'))
      .limit(limit1)
      .offset(offset)
      .all();
  }

  return await db.orm.public.BorrowRecord.include('book', (book) =>
    book.select('title', 'author')
  )
    .include('user', (user) => user.select('name', 'email'))
    .all();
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

  let records;

  if (role === 'ADMIN') {
    records = await db.orm.public.BorrowRecord.where({
      status: 'BORROWED',
    })
      .include('user', (user) => user.select('name'))
      .all();
  } else {
    records = await db.orm.public.BorrowRecord.where({
      userId,
      status: 'BORROWED',
    })
      .include('user', (user) => user.select('name'))
      .all();
  }

  const overdueBorrowBooks = records.filter((record) => {
    if (record.dueDate < currentDate) {
      return true;
    } else {
      return false;
    }
  });

  overdueBorrowBooks.sort((a, b) => {
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  return overdueBorrowBooks;
};
export const getAllBorrowBooks = async ({userId, role,page1,limit1}) => {
    const offset = (page1 - 1) * limit1;
    let query=db.orm.public.BorrowRecord
    if(role==='ADMIN'){
      query=query.where({status:'BORROWED'})
    }
    const countQuery = query.aggregate((c) => ({
      
    total: c.count()
    
  }));
  console.log("check query count",countQuery)
    const dataQuery=query.limit(limit1).offset(offset).
      include('book',(book)=>book.select('author','title'))
      .include('user',(user)=>user.select('name','email','role')).all()
   
    
      const [borowBooks, countResult] = await Promise.all([dataQuery, countQuery]);
      const meta = buildPaginationMeta(Number(countResult.total), page1, limit1);
      console.log("check meta",meta)
    
      return {borowBooks,meta}

  // if (role === 'ADMIN') {
  //   return await db.orm.public.BorrowRecord.where({ status: 'BORROWED' }).limit(limit1).offset(offset)
  //     .include('book', (book) => book.select('author', 'title'))
  //     .include('user', (user) =>
  //       user.select('name', 'email', 'password', 'role')
  //     )
  //     .all();
  // }
};
