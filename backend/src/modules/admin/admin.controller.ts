import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Query,
  Put,
} from '@nestjs/common';

import { AdminService } from './admin.service';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';

import { CreateHrDto } from './dto/create-hr.dto';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { RejectEmployeeDto } from './dto/reject-employee.dto';
import { UpdateAdminSettingsDto } from './dto/update-admin-settings.dto';
import { UpdateEmailSettingsDto } from './dto/update-email-settings.dto';
import { UpdateAppraisalSettingsDto } from './dto/update-appraisal-settings.dto';
import { UpdateAppearanceSettingsDto } from './dto/update-appearance-settings.dto';
import { UpdateSecuritySettingsDto } from './dto/update-security-settings.dto';
import { CreateManagerDto } from './dto/create-manager.dto';
import { CreateViceChancellorDto } from './dto/create-vice-chancellor.dto';

@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // -------------------------------------------------------------
  // HR CREATION
  // -------------------------------------------------------------
  @Post('create-hr')
  async createHr(@Body() dto: CreateHrDto) {
    return this.adminService.createHr(dto);
  }

  // -------------------------------------------------------------
  // VICE CHANCELLOR CREATION
  // -------------------------------------------------------------
  @Post('create-vice-chancellor')
  async createViceChancellor(@Body() dto: CreateViceChancellorDto) {
    return this.adminService.createViceChancellor(dto);
  }

  // -------------------------------------------------------------
  // DEAN CREATION
  // -------------------------------------------------------------
  @Post('create-dean')
  async createDean(@Body() dto: CreateHrDto) {
    return this.adminService.createDean(dto);
  }

  // -------------------------------------------------------------
  // HOD CREATION
  // -------------------------------------------------------------
  @Post('create-hod')
  async createHod(@Body() dto: CreateManagerDto) {
    return this.adminService.createHod(dto);
  }

  // -------------------------------------------------------------
  // DEPARTMENT CREATION
  // -------------------------------------------------------------
  @Post('create-department')
  async createDepartment(@Body() dto: CreateDepartmentDto) {
    return this.adminService.createDepartment(dto);
  }

  // -------------------------------------------------------------
  // LIST PENDING EMPLOYEES
  // -------------------------------------------------------------
  @Get('pending-employees')
  async pendingEmployees() {
    return this.adminService.listPendingEmployees();
  }

  // -------------------------------------------------------------
  // EMPLOYEE DETAILS
  // -------------------------------------------------------------
  @Get('employee/:id')
  async employeeDetails(@Param('id') id: string) {
    return this.adminService.getEmployeeDetails(id);
  }

  // -------------------------------------------------------------
  // APPROVE EMPLOYEE
  // -------------------------------------------------------------
  @Post('employee/:id/approve')
  async approveEmployee(@Param('id') id: string) {
    return this.adminService.approveEmployee(id);
  }

  // -------------------------------------------------------------
  // REJECT EMPLOYEE
  // -------------------------------------------------------------
  @Post('employee/:id/reject')
  async rejectEmployee(
    @Param('id') id: string,
    @Body() dto: RejectEmployeeDto,
  ) {
    return this.adminService.rejectEmployee(id, dto.reason);
  }

  // ============================================================
  // DASHBOARD & ANALYTICS ENDPOINTS
  // ============================================================

  // ---------------------------------------------------------
  // GET DASHBOARD STATISTICS
  // ---------------------------------------------------------
  @Get('dashboard/statistics')
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  // ---------------------------------------------------------
  // GET SYSTEM OVERVIEW
  // ---------------------------------------------------------
  @Get('dashboard/overview')
  async getSystemOverview() {
    return this.adminService.getSystemOverview();
  }

  // ---------------------------------------------------------
  // GET ALL USERS (with filtering)
  // ---------------------------------------------------------
  @Get('users')
  async getAllUsers(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('role') role?: string,
  ) {
    return this.adminService.getAllUsersWithDetails(
      skip ? parseInt(skip, 10) : 0,
      take ? parseInt(take, 10) : 50,
      role,
    );
  }

  // ============================================================
  // ADMIN SETTINGS ENDPOINTS
  // ============================================================

  // ---------------------------------------------------------
  // GET ADMIN SETTINGS
  // ---------------------------------------------------------
  @Get('settings')
  async getAdminSettings() {
    return this.adminService.getAdminSettings();
  }

  // ---------------------------------------------------------
  // UPDATE ADMIN SETTINGS
  // ---------------------------------------------------------
  @Put('settings')
  async updateAdminSettings(@Body() dto: UpdateAdminSettingsDto) {
    return this.adminService.updateAdminSettings(dto);
  }

  // ---------------------------------------------------------
  // GET EMAIL SETTINGS
  // ---------------------------------------------------------
  @Get('settings/email')
  async getEmailSettings() {
    return this.adminService.getEmailSettings();
  }

  // ---------------------------------------------------------
  // UPDATE EMAIL SETTINGS
  // ---------------------------------------------------------
  @Put('settings/email')
  async updateEmailSettings(@Body() dto: UpdateEmailSettingsDto) {
    return this.adminService.updateEmailSettings(dto);
  }

  // ---------------------------------------------------------
  // GET APPRAISAL SETTINGS
  // ---------------------------------------------------------
  @Get('settings/appraisal')
  async getAppraisalSettings() {
    return this.adminService.getAppraisalSettings();
  }

  // ---------------------------------------------------------
  // UPDATE APPRAISAL SETTINGS
  // ---------------------------------------------------------
  @Put('settings/appraisal')
  async updateAppraisalSettings(@Body() dto: UpdateAppraisalSettingsDto) {
    return this.adminService.updateAppraisalSettings(dto);
  }

  // ---------------------------------------------------------
  // GET APPEARANCE SETTINGS
  // ---------------------------------------------------------
  @Get('settings/appearance')
  async getAppearanceSettings() {
    return this.adminService.getAppearanceSettings();
  }

  // ---------------------------------------------------------
  // UPDATE APPEARANCE SETTINGS
  // ---------------------------------------------------------
  @Put('settings/appearance')
  async updateAppearanceSettings(@Body() dto: UpdateAppearanceSettingsDto) {
    return this.adminService.updateAppearanceSettings(dto);
  }

  // ---------------------------------------------------------
  // GET SECURITY SETTINGS
  // ---------------------------------------------------------
  @Get('settings/security')
  async getSecuritySettings() {
    return this.adminService.getSecuritySettings();
  }

  // ---------------------------------------------------------
  // UPDATE SECURITY SETTINGS
  // ---------------------------------------------------------
  @Put('settings/security')
  async updateSecuritySettings(@Body() dto: UpdateSecuritySettingsDto) {
    return this.adminService.updateSecuritySettings(dto);
  }
}
