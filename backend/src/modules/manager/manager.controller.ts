import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';

import { ManagerService } from './manager.service';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';

@Controller('manager')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(Role.VICE_CHANCELLOR)
export class ManagerController {
  constructor(private readonly managerService: ManagerService) {}

  @Get('employees')
  async myEmployees(@Req() req) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.managerService.getMyEmployees(req.user.id);
  }

  @Get('pending-reviews')
  async getPendingReviews(@Req() req) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.managerService.getPendingReviewObjectives(req.user.id);
  }

  @Get('employee/:id')
  async employeeDetails(@Param('id') id: string, @Req() req) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.managerService.getEmployee(req.user.id, id);
  }

  @Get('employee/:id/reviews')
  async employeeManagerReviews(@Param('id') id: string, @Req() req) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.managerService.getEmployeeManagerReviews(req.user.id, id);
  }

  @Get('self-review/:id')
  async viewSelfReview(@Param('id') id: string, @Req() req) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.managerService.viewSelfReview(req.user.id, id);
  }

  @Post('review/:selfReviewId')
  async submitReview(
    @Param('selfReviewId') selfReviewId: string,
    @Body() dto: { rating: number; comments?: string; recommendation?: string },
    @Req() req,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.managerService.submitManagerReview(req.user, selfReviewId, dto);
  }
}
