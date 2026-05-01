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
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

import { AppraisalCyclesService } from './appraisal-cycles.service';
import { CreateAppraisalCycleDto } from './dto/create-appraisal-cycle.dto';
import { UpdateAppraisalCycleDto } from './dto/update-appraisal-cycle.dto';

@Controller('appraisal-cycles')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class AppraisalCyclesController {
  constructor(private readonly cyclesService: AppraisalCyclesService) {}

  // ---------------------------------------------------------
  // CREATE CYCLE (Admin and HR can create)
  // ---------------------------------------------------------
  @Post()
  @Roles(Role.ADMIN, Role.HR)
  async create(@Body() dto: CreateAppraisalCycleDto) {
    return this.cyclesService.createCycle(dto);
  }

  // ---------------------------------------------------------
  // GET ALL CYCLES (with authorization checks)
  // Authorization: Admin/HR see all; HOD/Dean see only assigned; Employee sees their dept cycles
  // ---------------------------------------------------------
  @Get()
  async findAll(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.cyclesService.getVisibleCyclesForUser(req.user, {
      status,
      skip: skip ? parseInt(skip, 10) : 0,
      take: take ? parseInt(take, 10) : 25,
    });
  }

  // ---------------------------------------------------------
  // GET ACTIVE CYCLE (for non-admin users)
  // Authorization: HOD only sees cycles assigned to their departments
  // Authorization: Dean only sees cycles assigned to their faculties
  // Authorization: Employee only sees cycles in their department
  // ---------------------------------------------------------
  @Get('active')
  async getActive(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.cyclesService.getActiveCycleForUser(req.user);
  }

  // ---------------------------------------------------------
  // GET CYCLES BY DEPARTMENT (with authorization check)
  // Authorization: Only HODs of that department, Employees in that department, or Admins
  // ---------------------------------------------------------
  @Get('department/:departmentId')
  async getCyclesByDepartment(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.cyclesService.getCyclesByDepartmentWithAuthorization(departmentId, req.user);
  }

  // ---------------------------------------------------------
  // GET SINGLE CYCLE (with authorization check)
  // Authorization: User can only access if assigned to their role
  // ---------------------------------------------------------
  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.cyclesService.findOneWithAuthorization(id, req.user);
  }

  // ---------------------------------------------------------
  // UPDATE CYCLE (Admin and HR can update)
  // ---------------------------------------------------------
  @Patch(':id')
  @Roles(Role.ADMIN, Role.HR)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAppraisalCycleDto,
  ) {
    return this.cyclesService.updateCycle(id, dto);
  }

  // ---------------------------------------------------------
  // ACTIVATE CYCLE (Admin and HR can activate)
  // ---------------------------------------------------------
  @Post(':id/activate')
  @Roles(Role.ADMIN, Role.HR)
  async activate(@Param('id', ParseUUIDPipe) id: string) {
    return this.cyclesService.activateCycle(id);
  }

  // ---------------------------------------------------------
  // CLOSE CYCLE (Admin and HR can close)
  // ---------------------------------------------------------
  @Post(':id/close')
  @Roles(Role.ADMIN, Role.HR)
  async close(@Param('id', ParseUUIDPipe) id: string) {
    return this.cyclesService.closeCycle(id);
  }

  // ---------------------------------------------------------
  // DELETE CYCLE (Admin and HR can delete)
  // ---------------------------------------------------------
  @Delete(':id')
  @Roles(Role.ADMIN, Role.HR)
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.cyclesService.deleteCycle(id);
  }
}
