import { db } from '../prisma/db.ts';
import { buildPaginationMeta } from '../utils/pagination.js';
export const createCategory = async (data) => {
  return await db.orm.public.Category.include('books', (books) =>
    books.select('id')
  ).create(data);
};
export const getCategories = async (name) => {
  console.log('check category name', name);
  return await db.orm.public.Category.where({ name }).first();
};
export const getAllCategories = async ({page1,limit1}) => {
  const offset = (page1 - 1) * limit1;
 let query=db.orm.public.Category
  const countQuery = query.aggregate((c) => ({
      
    total: c.count()
    
  }));
   const dataQuery=query.limit(limit1).offset(offset).all()
const [ getCategory, countResult] = await Promise.all([dataQuery, countQuery]);
      const meta = buildPaginationMeta(Number(countResult.total), page1, limit1);
      console.log("check meta",meta)
    
      return {getCategory,meta}
  // return await db.orm.public.Category.limit(limit1).offset(offset).all();  
};
export const deleteCategories = async (id) => {
  return await db.orm.public.Category.where({ id }).delete();
};
export const getCategoryById = async (id) => {
  return db.orm.public.Category.where({ id }).first();
};
export const updateCategory = (id, data) => {
  return db.orm.public.Category.where({ id }).update(data);
};
