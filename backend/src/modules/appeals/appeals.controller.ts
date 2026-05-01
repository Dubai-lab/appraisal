import {
  Controller,
  Post,
  Get,
  Patch,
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
import { AppealsService } from './appeals.service';
import { CreateAppealDto } from './dto/create-appeal.dto';
import { HodFeedbackDto } from './dto/hod-feedback.dto';
import { DeanDecisionDto } from './dto/dean-decision.dto';
import { HodAgreementDto } from './dto/hod-agreement.dto';

@Controller('appeals')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class AppealsController {
  constructor(private readonly appealsService: AppealsService) {}

  // EMPLOYEE SUBMITS APPEAL
  @Post()
  @Roles(Role.EMPLOYEE)
  async submitAppeal(@Body() dto: CreateAppealDto, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.submitAppeal(dto, req.user);
  }

  // HOD PROVIDES FEEDBACK ON APPEAL
  @Post(':id/hod-feedback')
  @Roles(Role.HOD, Role.ADMIN)
  async provideHodFeedback(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: HodFeedbackDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.provideHodFeedback(id, dto, req.user);
  }

  // DEAN MAKES DECISION ON APPEAL
  @Post(':id/dean-decision')
  @Roles(Role.DEAN, Role.ADMIN)
  async makeDeanDecision(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DeanDecisionDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.makeDeanDecision(id, dto, req.user);
  }

  // HOD AGREES WITH DEAN'S DECISION
  @Post(':id/hod-agreement')
  @Roles(Role.HOD, Role.ADMIN)
  async provideHodAgreement(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: HodAgreementDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.provideHodAgreement(id, dto, req.user);
  }

  // GET APPEALS FOR EMPLOYEE
  @Get('employee')
  @Roles(Role.EMPLOYEE)
  async getEmployeeAppeals(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.getAppealsForEmployee(req.user, {
      status,
      skip: parseInt(skip || '0'),
      take: parseInt(take || '50'),
    });
  }

  // GET APPEALS FOR HOD
  @Get('hod')
  @Roles(Role.HOD, Role.ADMIN)
  async getHodAppeals(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.getAppealsForHod(req.user, {
      status,
      skip: parseInt(skip || '0'),
      take: parseInt(take || '50'),
    });
  }

  // GET APPEALS FOR DEAN
  @Get('dean')
  @Roles(Role.DEAN, Role.ADMIN)
  async getDeanAppeals(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.getAppealsForDean(req.user, {
      status,
      skip: parseInt(skip || '0'),
      take: parseInt(take || '50'),
    });
  }

  // GET SINGLE APPEAL (with permission check)
  @Get(':id')
  async getAppeal(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.getAppeal(id, req.user);
  }

  // GET PENDING APPEAL COUNT FOR DEAN
  @Get('pending-count/dean')
  @Roles(Role.DEAN, Role.ADMIN)
  async getPendingCountForDean(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.getPendingCountForDean(req.user);
  }

  // GET PENDING APPEAL COUNT FOR HOD
  @Get('pending-count/hod')
  @Roles(Role.HOD, Role.ADMIN)
  async getPendingCountForHod(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.getPendingCountForHod(req.user);
  }

  // LEGACY ENDPOINTS (for backward compatibility)
  @Get('dean/all')
  @Roles(Role.DEAN, Role.ADMIN)
  async getDeanAllAppeals(
    @Req() req: any,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.appealsService.getAppealsForDean(req.user, {
      skip: parseInt(skip || '0'),
      take: parseInt(take || '50'),
    });
  }
}
