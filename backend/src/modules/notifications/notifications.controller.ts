import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  Req,
  Body,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';

import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  // ---------------------------------------------------------
  // GET USER NOTIFICATIONS
  // ---------------------------------------------------------
  @Get()
  async getUserNotifications(
    @Req() req: any,
    @Query('isRead') isRead?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    const isReadBool = isRead ? isRead === 'true' : undefined;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.notificationsService.getUserNotifications(req.user.id, {
      isRead: isReadBool,
      skip: skip ? parseInt(skip, 10) : 0,
      take: take ? parseInt(take, 10) : 25,
    });
  }

  // ---------------------------------------------------------
  // GET UNREAD COUNT
  // ---------------------------------------------------------
  @Get('unread/count')
  async getUnreadCount(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const count = await this.notificationsService.getUnreadCount(req.user.id);
    return { unreadCount: count };
  }

  // ---------------------------------------------------------
  // MARK NOTIFICATION AS READ
  // ---------------------------------------------------------
  @Patch(':id/read')
  async markAsRead(@Param('id', ParseUUIDPipe) id: string) {
    return this.notificationsService.markAsRead(id);
  }

  // ---------------------------------------------------------
  // MARK ALL AS READ
  // ---------------------------------------------------------
  @Post('mark-all-read')
  async markAllAsRead(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.notificationsService.markAllAsRead(req.user.id);
  }

  // ---------------------------------------------------------
  // DELETE NOTIFICATION
  // ---------------------------------------------------------
  @Delete(':id')
  async deleteNotification(@Param('id', ParseUUIDPipe) id: string) {
    return this.notificationsService.deleteNotification(id);
  }

  // ---------------------------------------------------------
  // DELETE ALL NOTIFICATIONS
  // ---------------------------------------------------------
  @Delete()
  async deleteAllNotifications(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.notificationsService.deleteAllNotifications(req.user.id);
  }
}
