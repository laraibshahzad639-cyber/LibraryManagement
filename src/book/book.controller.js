import { errorMessage } from '../utils/errorMessage.js';
import {
  addBooks,
  getAllBooks,
  getBooksById,
  updateBook,
} from './book.service.js';
import { getActiveBorrowRecordsByBook } from '../borrow/borrow.service.js';
import { sucessMessage } from '../utils/sucessMessage.js';
import { addAuditLogs } from '../auditlog/audit.log.service.js';

export const AddBooksController = async (req, res, next) => {
  try {
    const {
      title,
      author,
      isbn,
      totalCopies,
      description,
      categoryId,
      isRestricted = false,
    } = req.body;
    const ISBN = String(isbn);
    const availableCopies = Number(totalCopies);

    if (
      typeof title !== 'string' ||
      typeof author !== 'string' ||
      typeof description !== 'string' ||
      typeof ISBN !== 'string' ||
      Number.isNaN(Number(totalCopies)) ||
      Number(totalCopies) <= 0
    ) {
      return errorMessage(res, 400, 'Invalid  books ');
    }
    const role = req.user.role;

    let addBook;

    if (role == 'ADMIN') {
      addBook = await addBooks({
        title,
        author,
        isbn: ISBN,
        totalCopies: availableCopies,
        description,
        availableCopies,
        categoryId: categoryId || null,
        isRestricted: isRestricted === true,
      });
    }

    if (!addBook) {
      return errorMessage(res, 400, 'Books not added ');
    }

    return sucessMessage(res, 201, 'Books Added Sucessfully', addBook);
  } catch (error) {
    console.log('Check error', error.message);
    console.log(error);
    next(error);
  }
};

export const updateBooksController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      author,
      isbn,
      description,
      totalCopies,
      categoryId,
      isRestricted,
    } = req.body;

    const existingBook = await getBooksById(id);
    if (!existingBook) {
      return errorMessage(res, 404, 'Books not found ');
    }

    if (
      typeof title !== 'string' ||
      !title.trim() ||
      typeof author !== 'string' ||
      !author.trim() ||
      typeof description !== 'string' ||
      typeof isbn !== 'string' ||
      Number.isNaN(Number(totalCopies)) ||
      Number(totalCopies) <= 0
    ) {
      return errorMessage(res, 400, 'Invalid  books ');
    }

    const activeBorrows = await getActiveBorrowRecordsByBook(id);
    const borrowedCopies = activeBorrows.length;
    const newTotalCopies = Number(totalCopies);

    if (newTotalCopies < borrowedCopies) {
      return errorMessage(
        res,
        400,
        `Total copies cannot be less than ${borrowedCopies} currently borrowed`
      );
    }

    const updatedBook = await updateBook(id, {
      title: title.trim(),
      author: author.trim(),
      isbn: String(isbn),
      description,
      totalCopies: newTotalCopies,
      availableCopies: newTotalCopies - borrowedCopies,
      categoryId: categoryId || existingBook.categoryId || null,
      isRestricted:
        typeof isRestricted === 'boolean'
          ? isRestricted
          : existingBook.isRestricted,
    });

    await addAuditLogs({
      action: 'UPDATE',
      actorId: req.user.userId,
      actorEmail: req.user.email,
      entity: 'BOOK',
      entityId: id,
      outcome: 'SUCCESS',
    });

    return sucessMessage(res, 200, 'Books updated Sucessfully', updatedBook);
  } catch (error) {
    next(error);
  }
};

export const getAllBooksController = async (req, res, next) => {
  try {
    const { page, limit, categoryId, available, sortBy, title, author } =
      req.query;

    const page1 = Math.max(1, Number(page) || 1);
    const limit1 = Math.max(1, Number(limit) || 10);
    const sort = req.query.sort === 'desc' ? 'desc' : 'asc';

    const { books, meta } = await getAllBooks({
      page1,
      limit1,
      categoryId,
      available,
      sortBy,

      title,
      author,
      sort,
    });

    if (!books || books.length === 0) {
      return errorMessage(res, 404, 'Books not found');
    }

    return sucessMessage(res, 200, 'Books Fetched successfully', {
      books,
      meta,
    });
  } catch (error) {
    console.log('check error', error);
    next(error);
  }
};

export const getBookByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const getBookById = await getBooksById(id);
    if (!getBookById || getBookById.length == 0) {
      return errorMessage(res, 404, 'Books not found ');
    }

    return sucessMessage(res, 200, 'Books fetched sucessfully', getBookById);
  } catch (error) {
    next(error);
  }
};
