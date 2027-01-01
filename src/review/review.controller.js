
import { getUsersById } from "../user/user.service.js"
import { errorMessage } from "../utils/errorMessage.js"
import { addReviews, deleteReviews, getMyReviews, getMyReviewsBooks, getReviewBook, getReviewById, getReviews, UpdateReview } from "./review.service.js"
import { sucessMessage } from "../utils/sucessMessage.js"
import { error } from "node:console"
import { addAuditLogs } from "../auditlog/audit.log.service.js"
import { getAllBooks, getBooksById } from "../book/book.service.js"
import { role } from "@prisma/orm-postgres/contract-builder"


export const addReviewsController=async(req, res , next)=>{
    try{
        const {comment,rating}=req.body
        const normalizeComment=comment.trim()
        
        const userId=req.user.userId
        const rating1=Number(rating)
        console.log("check rating",rating)

        const {bookId}=req.params
     
        const user=await getUsersById(userId)
      
        if(!user){
          rorMessage(res,404,"User not found",user)
        }
        if(rating1===undefined||rating1===null||rating1!==Number(rating)||rating1<1||rating1>5){
            
            return errorMessage(res,400,"invalid")
        }
        if(normalizeComment==undefined||!normalizeComment){
            return errorMessage(res,400,"Empty comment not allowed")

        }
       if (user.isActive === false || user.isDeleted === true) {
  return errorMessage(
    res,
    403,
    "Your account is inactive or deleted, you cannot create reviews"
  );
}

    
        const role=req.user.role
        if(!userId){
            return errorMessage(res,404,"Invalid user")
        }
       
        if(role==='ADMIN'){
            return errorMessage(res,400,"Admin cannot create reviews")
        }
        const reviews=await addReviews({userId,role,bookId,rating:rating1,comment})
        return sucessMessage(res,201,"Reviews Added Successfully",reviews)
    }catch(error){
        console.log("check errors",error)
        next(error)
    }
}
export const getAllReviewsController=async(req,res,next)=>{
    try{
        const {page,limit,sort}=req.query
         const page1 = Math.max(1, Number(page) || 1);
    const limit1 = Math.max(1, Number(limit) || 10);
        const { getReview, meta,  } = await getReviews({page1,limit1})
       
        const validSortedReviews = ['newest', 'oldest', 'highest', 'lowest'];
        
       if(sort!=='newest' && sort!=='oldest' && sort!=='highest' && sort!=='lowest'){
        return errorMessage(res,400,"Invalid sort parameter")
       }
       if(sort==='newest'){
        getReview.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
       }
       if(sort==='oldest'){
        getReview.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
       }
         if(sort==='highest'){
            getReview.sort((a, b) => b.rating - a.rating);
         }
         if(sort==='lowest'){
            getReview.sort((a, b) => a.rating - b.rating);
         }


      
        if(!getReview)
        {
            
            return errorMessage(res,404,"Reviews not found")
        }
        return sucessMessage(res,200,"Reviews fetch sucessfully",
           {getReview, meta}

        )

    }
    catch(error){
        console.log("check error",error)
        next(error)
    }
}
export const updateReviewController=async(req,res, next)=>{
    try{ const{rating,comment}=req.body

     
           const userId=req.user.userId
           const normalizeComment=comment.trim()
           if(rating===undefined||rating===null||rating!==Number(rating)||rating<1||rating>5){
            return errorMessage(res,400,"Invalid rating")
           }
           if(normalizeComment==undefined||!normalizeComment){
            return errorMessage(res,400,"Empty comment not allowed")
           }
           const role=req.user.role
           const {id}=req.params
            const getReviews = await getReviewById(id);
            
    if (!getReviews) {
         await addAuditLogs({
                  action: 'UPDATE',
                  actorId: req.user.userId,
                  actorEmail: req.user.email,
                  entity: 'REVIEW',
                  entityId: id,
                  outcome: 'FAILURE',
                });
      return errorMessage(res, 404, "Review not found");
    }

    if (getReviews.userId !== userId) {
        await addAuditLogs({
                  action: 'UPDATE',
                  actorId: req.user.userId,
                  actorEmail: req.user.email,
                  entity: 'REVIEW',
                  entityId: id,
                  outcome: 'FAILURE',
                });
            
      return errorMessage(res, 403, "Users can update only their own reviews");
    }
            const updateReviews=await UpdateReview({role,id,userId,rating,comment})
            await addAuditLogs({
                  action: 'UPDATE',
                  actorId: req.user.userId,
                  actorEmail: req.user.email,
                  entity: 'REVIEW',
                  entityId: id,
                  outcome: 'SUCCESS',
                });
            
            return sucessMessage(res,200,"Reviews  updated sucessfully ",updateReviews)


    }
    catch(error){
        next(error)
    }
}
export const deleteReviewController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const role = req.user.role;
    const { id } = req.params;
    const getReviews = await getReviewById(id);
    if (!getReviews) {
      return errorMessage(res, 404, "Reviews not found");
    }
    if (role !== 'ADMIN' && getReviews.userId !== userId) {
      return errorMessage(
        res,
        403,
        "you  can delete only their own reviews",
        getReviews
      );
    }
    const deleteReview = await deleteReviews(id);
    return sucessMessage(res, 200, "Reviews deleted", deleteReview);
  } catch (error) {
    next(error);
  }
};

export const getMyReviewsController = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    
        const {page,limit,sort}=req.query
         const page1 = Math.max(1, Number(page) || 1);
    const limit1 = Math.max(1, Number(limit) || 10);
    const validsortReviews = ['newest', 'oldest', 'highest', 'lowest'];
   

    if (!userId) {
      return errorMessage(res, 401, "User Id not found");
    }

    const myReviews = await getMyReviews(userId,page1,limit1);

    if (!myReviews || myReviews.length === 0) {
      return errorMessage(res, 404, "My reviews not found");
    }

     if(sort!=='newest' && sort!=='oldest' && sort!=='highest' && sort!=='lowest'){
        return errorMessage(res,400,"Invalid sort parameter")
    }
    if(sort==='newest'){
        myReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
       }
       if(sort==='oldest'){
        myReviews.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
       }
       if(sort==='highest'){
        myReviews.sort((a, b) => b.rating - a.rating);
       }
       if(sort==='lowest'){
        myReviews.sort((a, b) => a.rating - b.rating);
       }

    return sucessMessage(res, 200, "My reviews fetched successfully", myReviews);
  } catch (error) {
    console.log("check errors", error);
    next(error);
  }
};

export const getMyReviewsBooksController = async (req, res, next) => {
  try {
    const { bookId } = req.params;
    const userId = req.user.userId;
    const {sort}=req.query
       
    const validsortReviews = ['newest', 'oldest', 'highest', 'lowest'];
    
    const myReview = await getMyReviewsBooks({ bookId, userId });
    if (!myReview || myReview.length === 0) {
      return errorMessage(res, 404, "My Review Books not found");
    }
     
    if(sort!=='newest' && sort!=='oldest' && sort!=='highest' && sort!=='lowest'){
        return errorMessage(res,400,"Invalid sort parameter")
    }
    if(sort==='newest'){
        myReview.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
       }
         if(sort==='oldest'){   
        myReview.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
       }
       if(sort==='highest'){
        myReview.sort((a, b) => b.rating - a.rating);
       }    
       if(sort==='lowest'){
        myReview.sort((a, b) => a.rating - b.rating);
       }
    

   
    return sucessMessage(res, 200, "My review books fetched successfully", myReview);
  } catch (error) {
    next(error);
  }
};export const getDuplicateBookReviewController=async(req,res,next)=>{
    try{
        const {id}=req.params
        const getBooks=await getReviewById(id)
        if(!getBooks){
            return errorMessage(res,404,"Review Books not found")
        }
           const getMyRewview=await getReviewBook()
        if(getMyReviews.userId==getMyReviews.bookId){
            return errorMessage(res,409,"Duplicate review")
        }
        return sucessMessage(res,200,"Review Books fetched Successfully",getBooks)
    }catch(error){
        next(error)
    }
}
