import { db } from '../prisma/db.ts';
import { buildPaginationMeta } from '../utils/pagination.js';
import { sucessMessage } from '../utils/sucessMessage.js';
import { getAllReviewsController } from './review.controller.js';

export const addReviews=async({userId,role,bookId,rating,comment})=>{
  
    return await db.orm.public.Review.include('user',(user)=>user.select('name')).create({userId,bookId,rating,comment})

}
export const getReviews=async({page1,limit1})=>{
     const offset = (page1 - 1) * limit1;

const dataQuery = db.orm.public.Review.limit(limit1).offset(offset).all();
const countQuery = db.orm.public.Review.aggregate((c) => ({
    total: c.count(),
  }));
  const [getReview, countResult] = await Promise.all([dataQuery, countQuery]);
  const meta = buildPaginationMeta(Number(countResult.total), page1, limit1);
  return { getReview, meta };   }
  
  




    

export const UpdateReview=async({ role,id,userId,rating,comment})=>{
   
 if(role!=='ADMIN'){
    return await db.orm.public.Review.where({id}).update({id,userId,rating,comment})
 }
}
export const getReviewById=async(id)=>{
    
    return await db.orm.public.Review.where({id}).first()
}
export const deleteReviews=async(id)=>{
    return await db.orm.public.Review.where({id}).delete()
}
export const getMyReviews=async(userId,page1,limit1)=>{
      const offset = (page1 - 1) * limit1;
    return await db.orm.public.Review.where({ userId}).limit(limit1).offset(offset).all()
}
export const getMyReviewsBooks = async ({ bookId, userId,page1,limit1 }) => {
    const offset=(page1-1)*limit1
  return await db.orm.public.Review.include('book',(book)=>book.select('title','author','isbn')).where({ userId, bookId }).limit(limit1).offset(offset).all();
};

export const getReviewBook = async () => {
  return await db.orm.public.Review.all();
};
export const getBookReviewById=async(id)=>{
    return await db.orm.public.Review.where({id}).first()
}