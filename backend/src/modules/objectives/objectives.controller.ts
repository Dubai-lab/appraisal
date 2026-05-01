import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

import { ObjectivesService } from './objectives.service';
import { CreateObjectiveDto } from './dto/create-objective.dto';
import { UpdateObjectiveDto } from './dto/update-objective.dto';
import { SubmitObjectiveDto } from './dto/submit-objective.dto';
import { ReviewObjectiveDto } from './dto/review-objective.dto';
import { SubmitObjectivesBulkDto } from './dto/submit-objectives-bulk.dto';

@Controller('objectives')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class ObjectivesController {
  constructor(private readonly objectivesService: ObjectivesService) {}

  // ---------------------------------------------------------
  // POST ROUTES (must come before GET/:id)
  // ---------------------------------------------------------

  // CREATE OBJECTIVE (HR/Manager/Admin/Employee/HOD)
  @Post()
  @Roles(Role.HR, Role.VICE_CHANCELLOR, Role.ADMIN, Role.EMPLOYEE, Role.HOD)
  async create(@Body() dto: CreateObjectiveDto, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.createObjective(dto, req.user);
  }

  // EMPLOYEE SUBMITS PERSONAL GOAL
  @Post('submit')
  @Roles(Role.EMPLOYEE)
  async submitPersonalGoal(@Body() dto: SubmitObjectiveDto, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.submitPersonalGoal(dto, req.user);
  }

  // EMPLOYEE SUBMITS MULTIPLE PERSONAL GOALS AT ONCE
  @Post('submit/bulk')
  @Roles(Role.EMPLOYEE)
  async submitPersonalGoalsBulk(
    @Body() dto: SubmitObjectivesBulkDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.submitPersonalGoalsBulk(dto, req.user);
  }

  // ---------------------------------------------------------
  // GET ROUTES - SPECIFIC PATHS (must come before GET/:id)
  // ---------------------------------------------------------

  // GET OBJECTIVES FOR CURRENT ACTIVE CYCLE
  @Get('cycle/active/:employeeId')
  async getForActiveCycle(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
  ) {
    return this.objectivesService.getObjectivesForCurrentCycle(employeeId);
  }

  // GET APPROVED OBJECTIVES FOR CURRENT ACTIVE CYCLE (for employee appraisal review)
  @Get('cycle/active-approved/:employeeId')
  async getApprovedForActiveCycle(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
  ) {
    return this.objectivesService.getApprovedObjectivesForCurrentCycle(employeeId);
  }

  // GET PENDING GOALS FOR HOD TO REVIEW
  @Get('pending-review')
  @Roles(Role.HOD, Role.ADMIN)
  async getPendingReview(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.getPendingReviewForHOD(req.user.id);
  }

  // GET PENDING GOALS FOR HOD TO REVIEW (with pagination and filters)
  @Get('hod/pending-for-review')
  @Roles(Role.HOD, Role.ADMIN)
  async getPendingReviewForHOD(
    @Req() req: any,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('employeeId') employeeId?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.getPendingReviewForHODWithPagination(
      req.user.id,
      {
        skip: skip ? parseInt(skip, 10) : 0,
        take: take ? parseInt(take, 10) : 25,
        employeeId,
      },
    );
  }

  // GET APPROVED GOALS FOR HOD TO REVIEW
  @Get('hod/approved')
  @Roles(Role.HOD, Role.ADMIN)
  async getApprovedReviewForHOD(
    @Req() req: any,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('employeeId') employeeId?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.getApprovedReviewForHODWithPagination(
      req.user.id,
      {
        skip: skip ? parseInt(skip, 10) : 0,
        take: take ? parseInt(take, 10) : 25,
        employeeId,
      },
    );
  }

  // GET REVISION-REQUESTED GOALS FOR HOD TO REVIEW
  @Get('hod/revision-requested')
  @Roles(Role.HOD, Role.ADMIN)
  async getRevisionRequestedReviewForHOD(
    @Req() req: any,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('employeeId') employeeId?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.getRevisionRequestedReviewForHODWithPagination(
      req.user.id,
      {
        skip: skip ? parseInt(skip, 10) : 0,
        take: take ? parseInt(take, 10) : 25,
        employeeId,
      },
    );
  }

  // GET APPROVED GOALS
  @Get('approved/cycle/:cycleId')
  async getApprovedGoals(
    @Param('cycleId', ParseUUIDPipe) cycleId: string,
    @Query('employeeId') employeeId?: string,
  ) {
    return this.objectivesService.getApprovedGoals(cycleId, employeeId);
  }

  // GET GOALS WITH REVISION REQUEST
  @Get('revision-requested')
  @Roles(Role.EMPLOYEE)
  async getRevisionRequestedGoals(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.getRevisionRequestedGoals(req.user.id);
  }

  // GET ALL OBJECTIVES (with filters) - generic, near the end
  @Get()
  async findAll(
    @Req() req: any,
    @Query('cycleId') cycleId?: string,
    @Query('employeeId') employeeId?: string,
    @Query('status') status?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // Employees can only see their own objectives
    const finalEmployeeId = employeeId;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (req.user.role?.name === Role.EMPLOYEE && !employeeId) {
      // For now, return all - in production, you'd fetch employee record from user
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (req.user.role?.name === Role.EMPLOYEE) {
        throw new ForbiddenException(
          'Please provide employeeId or access via your own dashboard',
        );
      }
    }

    return this.objectivesService.findAll({
      cycleId,
      employeeId: finalEmployeeId,
      status,
      skip: skip ? parseInt(skip, 10) : 0,
      take: take ? parseInt(take, 10) : 25,
    });
  }

  // ---------------------------------------------------------
  // PATCH ROUTES
  // ---------------------------------------------------------

  // HOD REVIEWS/APPROVES EMPLOYEE GOALS
  @Patch(':id/review')
  @Roles(Role.HOD, Role.ADMIN)
  async reviewEmployeeGoal(
    @Param('id', ParseUUIDPipe) objectiveId: string,
    @Body() dto: ReviewObjectiveDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.reviewEmployeeGoal(objectiveId, dto, req.user);
  }

  // UPDATE OBJECTIVE
  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateObjectiveDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.updateObjective(id, dto, req.user);
  }

  // ---------------------------------------------------------
  // PARAMETER-BASED ROUTES (must come last)
  // ---------------------------------------------------------

  // GET SINGLE OBJECTIVE
  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.objectivesService.findOne(id);
  }

  // DELETE OBJECTIVE
  @Delete(':id')
  async delete(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.objectivesService.deleteObjective(id, req.user);
  }
}
