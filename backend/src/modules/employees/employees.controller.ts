import {
  Controller,
  Get,
  Patch,
  Post,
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

import { EmployeesService } from './employees.service';
import { Role } from 'src/common/enums/role.enum';

@Controller('employees')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  // ---------------------------------------------------------
  // GET MY PROFILE (Employee self-access)
  // ---------------------------------------------------------
  @Get('me')
  async getMyProfile(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.employeesService.getMyProfile(req.user);
  }

  // ---------------------------------------------------------
  // GET ALL EMPLOYEES (Admin, HR, Manager)
  // ---------------------------------------------------------
  @Get()
  async findAll(
    @Req() req: any,
    @Query('search') search?: string,
    @Query('departmentId') departmentId?: string,
    @Query('approvalStatus') approvalStatus?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    // Employees cannot list all employees
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (req.user.role?.name === Role.EMPLOYEE) {
      throw new ForbiddenException('Access denied');
    }

    // Managers can only see their direct reports
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (req.user.role?.name === Role.VICE_CHANCELLOR) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      return this.employeesService.getEmployeesByManager(req.user.id);
    }

    return this.employeesService.findAll({
      search,
      departmentId,
      approvalStatus,
      skip: skip ? parseInt(skip, 10) : 0,
      take: take ? parseInt(take, 10) : 25,
    });
  }

  // ---------------------------------------------------------
  // GET APPROVED EMPLOYEES
  // ---------------------------------------------------------
  @Get('approved')
  async getApproved(
    @Query('departmentId') departmentId?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.employeesService.getApprovedEmployees({
      departmentId,
      skip: skip ? parseInt(skip, 10) : 0,
      take: take ? parseInt(take, 10) : 25,
    });
  }

  // ---------------------------------------------------------
  // GET EMPLOYEES BY DEPARTMENT
  // ---------------------------------------------------------
  @Get('department/:departmentId')
  async getByDepartment(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
  ) {
    return this.employeesService.getEmployeesByDepartment(departmentId);
  }

  // ---------------------------------------------------------
  // GET EMPLOYEES BY MANAGER
  // ---------------------------------------------------------
  @Get('manager/:managerId')
  async getByManager(
    @Param('managerId', ParseUUIDPipe) managerId: string,
    @Req() req: any,
  ) {
    // Only the manager themselves or admin can access this
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      req.user.id !== managerId &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      req.user.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException('Access denied');
    }

    return this.employeesService.getEmployeesByManager(managerId);
  }

  // ---------------------------------------------------------
  // GET SINGLE EMPLOYEE
  // ---------------------------------------------------------
  @Get(':id')
  async getOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    const employee = await this.employeesService.getEmployeeById(id);

    // Employees can only view themselves

    if (
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      req.user.role?.name === Role.EMPLOYEE &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      employee.user?.id !== req.user.id
    ) {
      throw new ForbiddenException('Access denied');
    }

    return employee;
  }

  // ---------------------------------------------------------
  // UPDATE PROFILE
  // ---------------------------------------------------------
  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: any,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.employeesService.updateProfile(id, dto, req.user);
  }

  // ---------------------------------------------------------
  // GET EMPLOYEE STATISTICS
  // ---------------------------------------------------------
  @Get('admin/stats')
  async getStats(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (req.user.role?.name !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can view statistics');
    }

    return this.employeesService.getEmployeeStats();
  }

  // ---------------------------------------------------------
  // SEARCH EMPLOYEES
  // ---------------------------------------------------------
  @Get('search/:term')
  async search(@Param('term') term: string) {
    return this.employeesService.searchEmployees(term);
  }

  // ---------------------------------------------------------
  // HOD TRANSFER EMPLOYEE TO ANOTHER DEPARTMENT
  // ---------------------------------------------------------
  @Post(':employeeId/department-transfer')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.HOD, Role.ADMIN)
  async hodTransferEmployeeDepartment(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @Body() dto: { newDepartmentId: string },
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return await this.employeesService.hodTransferEmployeeDepartment(
      employeeId,
      dto.newDepartmentId,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
      req.user,
    );
  }
}
