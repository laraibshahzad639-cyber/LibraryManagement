import 'dotenv/config';
import express from 'express';
import dotenv from 'dotenv';
import { route } from './src/auth/auth.route.js';
import { router } from './src/user/user.route.js';
import cookieParser from 'cookie-parser';
import { notFoundMiddleware } from './src/middleware/notfound.middleware.js';
import { errorhandlerMiddleware } from './src/middleware/errorhandler.middleware.js';
import { router1 } from './src/book/book.route.js';
import { CategoryRoute } from './src/category/category.route.js';
import { borrowRoute } from './src/borrow/borrow.route.js';
import { dashboardRoute } from './src/dashboard/dashboard.route.js';
import { auditRoute } from './src/auditlog/audit.log.route.js';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';
import passport from 'passport';
import './src/config/github.passport.js';
import { reviewRoute } from './src/review/review.route.js';

dotenv.config();
const app = express();
app.use('/uploads', express.static('uploads'));

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
const isProd = process.env.NODE_ENV === 'production';
if (isProd) app.set('trust proxy', 1);

app.use(
  session({
    secret: process.env.SESSION_SECRET || process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());
app.use('/api/auth', route);
app.use('/api/users', router);
app.use('/api/books', router1);
app.use('/api/categories', CategoryRoute);
app.use('/api/borrow', borrowRoute);
app.use('/api/dashboard', dashboardRoute);
app.use('/api/audit', auditRoute);
app.use('/api/review',reviewRoute)
app.use(notFoundMiddleware);
app.use(errorhandlerMiddleware);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
