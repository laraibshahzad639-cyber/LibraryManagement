import { db } from '../prisma/db.ts';

export const registerUser = async (data) => {
  return db.orm.public.User.create(data);
};
export const loginUser = async (email) => {
  return db.orm.public.User.where({ email }).first();
};
export const getMyUsers = async (userId) => {
  return await db.orm.public.User.where({ id: userId }).first();
};

// export const handleGoogleLogin = async ({ name, email, googleId }) => {
//   let user = await db.orm.public.User.where({ email }).first();
//   if (!user) {
//     user = await db.orm.public.User.create({ name, email, googleId });
//   }
//   return user;
// };
export const handleGoogleLogin = async ({ name, email, googleId }) => {
  let user = await db.orm.public.User.where({ email }).first();
  if (!user) {
    user = await db.orm.public.User.create({ name, email, googleId });
  } else if (!user.googleId) {
    await db.orm.public.User.where({ id: user.id }).update({ googleId });
    user = await db.orm.public.User.where({ id: user.id }).first();
  }
  return user;
};



export const githubLogin = async ({ name, email, githubId }) => {
  let user = await db.orm.public.User.where({ email }).first();

  if (!user) {
    user = await db.orm.public.User.create({
      name,
      email,
      githubId,
    });
  
  }
  else if(!user.githubId){
    await db.orm.public.User.where({ id: user.id }).update({ githubId});
    user = await db.orm.public.User.where({ id: user.id }).first();
  }

  return user;
};
