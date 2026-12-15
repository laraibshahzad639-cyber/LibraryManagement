import { db } from '../prisma/db.ts';
export const getAuditLogs = async (page1=1,limit1=10,role,userId) => {

   const offset = (page1 - 1) * limit1;
  if(role=='ADMIN'){
 return await db.orm.public.AuditLog.orderBy((p)=>p.createdAt.desc()).limit(limit1).offset(offset).all();        
  }
  else {
    return db.orm.public.AuditLog.where({actorId:userId}).all()
  }
  
 
};
export const addAuditLogs = async (data) => {
   console.log('Saving Audit Log:', data);
  return await db.orm.public.AuditLog.orderBy((p)=>p.createdAt.desc()).create(data);

};
 