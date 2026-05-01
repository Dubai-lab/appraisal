import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
  Req,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { ApprovalsService } from './approvals.service';
import { DecideApprovalDto } from './dto/decide-approval.dto';

@Controller('approvals')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ApprovalsController {
  constructor(private readonly approvalsService: ApprovalsService) {}

  // GET PENDING APPROVALS (Dean)
  @Get('pending')
  @Roles(Role.DEAN, Role.ADMIN)
  async getPendingApprovals(
    @Req() req: any,
    @Query('actionType') actionType?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.approvalsService.getPendingApprovals(req.user, {
      actionType,
      skip: parseInt(skip || '0'),
      take: parseInt(take || '50'),
    });
  }

  // GET SINGLE APPROVAL
  @Get(':id')
  async getApproval(@Param('id', ParseUUIDPipe) id: string) {
    return this.approvalsService.getApproval(id);
  }

  // DEAN APPROVES/REJECTS
  @Patch(':id/decide')
  @Roles(Role.DEAN, Role.ADMIN)
  async decideApproval(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DecideApprovalDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.approvalsService.decideApproval(id, dto, req.user);
  }

  // DEAN APPROVES/REJECTS (POST alias for frontend)
  @Post(':id/decision')
  @Roles(Role.DEAN, Role.ADMIN)
  async decideApprovalPost(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DecideApprovalDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.approvalsService.decideApproval(id, dto, req.user);
  }

  // GET PENDING COUNT
  @Get('pending-count')
  @Roles(Role.DEAN, Role.ADMIN)
  async getPendingCount(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.approvalsService.getPendingCount(req.user);
  }

  // DEAN GET APPROVALS (alias endpoints for frontend)
  @Get('dean/pending')
  @Roles(Role.DEAN, Role.ADMIN)
  async getDeanPendingApprovals(
    @Req() req: any,
    @Query('actionType') actionType?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.approvalsService.getPendingApprovals(req.user, {
      actionType,
      skip: parseInt(skip || '0'),
      take: parseInt(take || '50'),
    });
  }

  @Get('dean/all')
  @Roles(Role.DEAN, Role.ADMIN)
  async getDeanAllApprovals(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.approvalsService.getPendingApprovals(req.user, {
      skip: parseInt(skip || '0'),
      take: parseInt(take || '50'),
    });
  }
}
