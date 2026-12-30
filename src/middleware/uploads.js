import fs from 'fs';
import multer from 'multer';
import path from 'path';

const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

export const uploadLocal = multer({ storage: diskStorage }).single('image');

const memoryStorage = multer.memoryStorage();
export const uploadCloud = multer({ storage: memoryStorage }).single('image');
