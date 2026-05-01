import { diskStorage } from 'multer';
import { extname } from 'path';
import { BadRequestException } from '@nestjs/common';

// Allowed file types for employee documents
const ALLOWED_MIMETYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
  'image/gif',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/**
 * Multer storage configuration for file uploads
 * Stores files in 'uploads/' directory
 */
export const fileStorageConfig = diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads');
  },
  filename: (req, file, cb) => {
    const randomName = Array(32)
      .fill(null)
      .map(() => Math.round(Math.random() * 16).toString(16))
      .join('');
    cb(null, `${randomName}${extname(file.originalname)}`);
  },
});

/**
 * File filter for multer
 * Validates file type and size
 */
export const fileFilter = (req: any, file: any, cb: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
  if (!ALLOWED_MIMETYPES.includes(file.mimetype)) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call
    return cb(
      new BadRequestException(
        `File type not allowed. Allowed types: PDF, DOC, XLS, Images`,
      ),
      false,
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  if (file.size > MAX_FILE_SIZE) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call
    return cb(new BadRequestException(`File size must not exceed 10MB`), false);
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  cb(null, true);
};

/**
 * Multer options for document uploads
 */
export const multerOptions = {
  storage: fileStorageConfig,
  fileFilter: fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
};
