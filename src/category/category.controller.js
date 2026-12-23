import { addAuditLogs } from '../auditlog/audit.log.service.js';
import { getBooksBycategory, getBooksById } from '../book/book.service.js';
import { errorMessage } from '../utils/errorMessage.js';
import { sucessMessage } from '../utils/sucessMessage.js';
import {
  createCategory,
  deleteCategories,
  getAllCategories,
  getCategories,
  getCategoryById,
  updateCategory,
} from './category.service.js';

export const addCategoriesController = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const role = req.user.role;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof description !== 'string' ||
      !description.trim()
    ) {
      return errorMessage(res, 400, 'Name and description are required ');
    }
    if (role !== 'ADMIN') {
      return errorMessage(res, 403, 'Only admin will added categories ');
    }
    const existingCtegories = await getCategories(name);

    if (existingCtegories) {
      return errorMessage(res, 400, 'Category already exist');
    }

    const addNewCategories = await createCategory({
      name: name.trim(),
      description: description.trim(),
    });
    await addAuditLogs({
      action: 'CREATE',
      actorId: req.user.userId,
      actorEmail: req.user.email,
      entity: 'CATEGORY',
      entityId: addNewCategories.id,
      outcome: 'SUCCESS',
    });
    return sucessMessage(
      res,
      201,
      'Categories will added sucessfully',
      addNewCategories
    );
  } catch (error) {
    next(error);
  }
};
export const getCategoryController = async (req, res, next) => {
  try {
    const {page,limit}=req.query
    const page1=Number(page)||1
    const limit1=Number(limit)||10
    const {getCategory,meta} = await getAllCategories({page1,limit1});
    if (!getCategory || getCategory.length == 0) {
      return errorMessage(res, 404, 'Categories not exist');
    }
    return sucessMessage(
      res,
      200,
      'Categories fetched sucessfully',
     {
       getCategory,meta
     }
    );
  } catch (error) {
    next(error);
  }
};
export const deleteCategorriesController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const getCategory = await getCategoryById(id);
    if (!getCategory) {
      await addAuditLogs({
        action: 'DELETE',
        actorId: req.user.userId,
        actorEmail: req.user.email,
        entity: 'CATEGORY',
        entityId: id,
        outcome: 'FAILURE',
      });
      return errorMessage(res, 404, 'Categories not found ');
    }
    // const getBooks = await getBooksById(id);

    // if (!getBooks) {

    //   return errorMessage(
    //     res,
    //     400,
    //     'Categories not deleted ,Books are assigned to it ',
    //     getBooks

    //   );
    // }
    const deleteCategory = await deleteCategories(id);
    await addAuditLogs({
      action: 'DELETE',
      actorId: req.user.userId,
      actorEmail: req.user.email,
      entity: 'CATEGORY',
      entityId: id,
      outcome: 'SUCCESS',
    });

    return sucessMessage(
      res,
      200,
      'Categories are deleted sucessfuly',
      deleteCategory
    );
  } catch (error) {
    next(error);
  }
};

export const updateCatehoriesControllers = async (req, res, next) => {
  try {
    const { id } = req.params;
    const role = req.user.role;
    const { name, description } = req.body;

    const getCategory = await getCategoryById(id);

    if (!getCategory) {
      return errorMessage(res, 404, 'Categories not found');
    }

    if (role !== 'ADMIN') {
      return errorMessage(res, 403, 'Only admin can update the categories');
    }

    if (
      typeof name !== 'string' ||
      typeof description !== 'string' ||
      !name.trim() ||
      !description.trim()
    ) {
      return errorMessage(res, 400, 'Name and description are required');
    }

    const existingCategories = await getCategories(name.trim());

    if (existingCategories && existingCategories.id !== id) {
      return errorMessage(res, 400, 'Category name already exists');
    }

    const ChangeCategory = await updateCategory(id, {
      name: name.trim(),
      description: description.trim(),
    });

    return sucessMessage(
      res,
      200,
      'Categories updated successfully',
      ChangeCategory
    );
  } catch (error) {
    console.log('check error', error);
    next(error);
  }
};

export const getCategoryByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const getCategoryId = await getCategoryById(id);

    if (!getCategoryId || getCategoryId.length == 0) {
      console.log('check category by id ', getCategoryId);
      return errorMessage(res, 404, 'Category not found ');
    }
    return sucessMessage(
      res,
      200,
      'Category fetched successfully',
      getCategoryId
    );
  } catch (error) {
    next(error);
  }
};
