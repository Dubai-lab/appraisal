import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Req,
  BadRequestException,
  ParseUUIDPipe,
  Res,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import * as fs from 'fs';
import { AttachmentsService } from './attachments.service';
import { multerOptions } from 'src/config/multer.config';

@Controller('attachments')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class AttachmentsController {
  constructor(private readonly attachmentsService: AttachmentsService) {}

  /**
   * Upload a file for a self-review or other owner
   * POST /attachments/upload
   * Body: { ownerType: 'review', ownerId: 'uuid', label?: 'string' }
   * File: multipart/form-data with 'file' field
   */
  @Post('upload')
  @Roles(Role.EMPLOYEE, Role.HOD, Role.VICE_CHANCELLOR, Role.ADMIN, Role.HR, Role.DEAN)
  @UseInterceptors(FileInterceptor('file', multerOptions))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (!req.body.ownerType || !req.body.ownerId) {
      throw new BadRequestException('ownerType and ownerId are required');
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const attachment = await this.attachmentsService.uploadFile(
      file,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      req.body.ownerType,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      req.body.ownerId,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      req.user,
    );

    return {
      id: attachment.id,
      fileName: attachment.fileName,
      fileUrl: attachment.fileUrl,
      contentType: attachment.contentType,
      createdAt: attachment.createdAt,
    };
  }

  /**
   * Download an attachment
   * GET /attachments/download/:id
   */
  @Get('download/:id')
  async downloadAttachment(
    @Param('id', ParseUUIDPipe) id: string,
    @Res() res: Response,
  ) {
    try {
      const filePath = await this.attachmentsService.verifyAttachmentAccess(id);
      const attachment = await this.attachmentsService.getAttachmentById(id);

      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'File not found on server' });
      }

      // Get file stats
      const stats = fs.statSync(filePath);

      // Set response headers with proper content type and file size
      res.setHeader('Content-Type', attachment.contentType || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${attachment.fileName}"`);
      res.setHeader('Content-Length', stats.size);

      // Create read stream and pipe to response
      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);

      // Handle stream errors
      fileStream.on('error', (err) => {
        console.error(`Stream error for file ${filePath}:`, err);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Failed to stream file' });
        }
      });
    } catch (error) {
      console.error('Download error:', error);
      res.status(500).json({ error: 'Failed to download file' });
    }
  }

  /**
   * Get all attachments for an owner
   * GET /attachments/:ownerType/:ownerId
   */
  @Get(':ownerType/:ownerId')
  async getAttachments(
    @Param('ownerType') ownerType: string,
    @Param('ownerId') ownerId: string,
  ) {
    const attachments = await this.attachmentsService.getAttachmentsByOwner(
      ownerType,
      ownerId,
    );

    return attachments.map((att) => ({
      id: att.id,
      fileName: att.fileName,
      fileUrl: att.fileUrl,
      contentType: att.contentType,
      uploadedBy: att.uploadedBy
        ? {
            id: att.uploadedBy.id,
            firstName: att.uploadedBy.firstName,
            lastName: att.uploadedBy.lastName,
          }
        : null,
      createdAt: att.createdAt,
    }));
  }

  /**
   * Delete an attachment
   * DELETE /attachments/:id
   */
  @Delete(':id')
  @Roles(Role.EMPLOYEE, Role.HOD, Role.ADMIN, Role.HR)
  async deleteAttachment(@Param('id', ParseUUIDPipe) id: string) {
    await this.attachmentsService.deleteAttachment(id);
    return { message: 'Attachment deleted successfully' };
  }
}
