import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attachment } from './entities/attachment.entity';
import { User } from '../users/entities/user.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class AttachmentsService {
  private readonly uploadDir = path.join(process.cwd(), 'uploads');
  private readonly maxFileSize = 10 * 1024 * 1024; // 10MB
  private readonly allowedMimeTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/png',
    'image/gif',
    'text/plain',
  ];

  constructor(
    @InjectRepository(Attachment)
    private readonly attachmentRepo: Repository<Attachment>,
  ) {
    // Ensure upload directory exists
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  /**
   * Upload a file for a review
   * Supports multiple file formats (PDF, Word, Excel, Images, etc.)
   */
  async uploadFile(
    file: Express.Multer.File,
    ownerType: string,
    ownerId: string,
    uploadedBy: User,
  ): Promise<Attachment> {
    // Validate file
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (file.size > this.maxFileSize) {
      throw new BadRequestException(
        `File size exceeds maximum limit of 10MB. Received: ${(file.size / 1024 / 1024).toFixed(2)}MB`,
      );
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `File type not allowed. Supported types: PDF, Word, Excel, Images, Text. Received: ${file.mimetype}`,
      );
    }

    // File is already saved by multer, get the filename from the path
    const fileName = path.basename(file.path);
    const fileUrl = `/uploads/${fileName}`;

    // Create attachment record
    const attachment = this.attachmentRepo.create({
      ownerType,
      ownerId,
      fileName: file.originalname,
      fileUrl,
      contentType: file.mimetype,
      uploadedBy,
    });

    return await this.attachmentRepo.save(attachment);
  }

  /**
   * Get all attachments for an owner
   */
  async getAttachmentsByOwner(
    ownerType: string,
    ownerId: string,
  ): Promise<Attachment[]> {
    return await this.attachmentRepo.find({
      where: {
        ownerType,
        ownerId,
      },
      relations: ['uploadedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get a single attachment
   */
  async getAttachmentById(id: string): Promise<Attachment> {
    const attachment = await this.attachmentRepo.findOne({
      where: { id },
      relations: ['uploadedBy'],
    });

    if (!attachment) {
      throw new NotFoundException('Attachment not found');
    }

    return attachment;
  }

  /**
   * Delete an attachment
   */
  async deleteAttachment(id: string): Promise<void> {
    const attachment = await this.getAttachmentById(id);

    // Delete file from disk
    const relativePath = attachment.fileUrl.startsWith('/')
      ? attachment.fileUrl.substring(1)
      : attachment.fileUrl;
    const filePath = path.join(process.cwd(), relativePath);
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      // Log but don't fail if file deletion fails
      console.error(`Failed to delete file: ${filePath}`, error);
    }

    // Delete from database
    await this.attachmentRepo.delete(id);
  }

  /**
   * Delete all attachments for an owner
   */
  async deleteAttachmentsByOwner(
    ownerType: string,
    ownerId: string,
  ): Promise<void> {
    const attachments = await this.getAttachmentsByOwner(ownerType, ownerId);

    for (const attachment of attachments) {
      await this.deleteAttachment(attachment.id);
    }
  }

  /**
   * Verify attachment access for download
   */
  async verifyAttachmentAccess(id: string): Promise<string> {
    const attachment = await this.getAttachmentById(id);
    // Remove leading slash from fileUrl to avoid path issues on Windows
    const relativePath = attachment.fileUrl.startsWith('/')
      ? attachment.fileUrl.substring(1)
      : attachment.fileUrl;
    const filePath = path.join(process.cwd(), relativePath);

    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('File not found on server');
    }

    return filePath;
  }
}
