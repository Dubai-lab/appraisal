import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { MonitoringService } from './monitoring.service';
import { Role } from 'src/common/enums/role.enum';

@Controller('monitoring')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MonitoringController {
  constructor(private readonly monitoringService: MonitoringService) {}

  /**
   * Get system-wide monitoring dashboard
   * Only Vice Chancellor can access this
   */
  @Get('dashboard')
  @Roles(Role.VICE_CHANCELLOR, Role.ADMIN)
  async getSystemMonitoringDashboard() {
    return await this.monitoringService.getSystemMonitoringDashboard();
  }

  /**
   * Get all employees with their appraisal progress
   */
  @Get('employees-progress')
  @Roles(Role.VICE_CHANCELLOR, Role.ADMIN, Role.DEAN, Role.HOD)
  async getEmployeesProgress() {
    return await this.monitoringService.getAllEmployeesWithProgress();
  }

  /**
   * Get detailed monitoring data for a specific employee
   */
  @Get('employee/:employeeId')
  @Roles(Role.VICE_CHANCELLOR, Role.ADMIN, Role.DEAN, Role.HOD)
  async getEmployeeMonitoring(@Param('employeeId') employeeId: string) {
    return await this.monitoringService.getEmployeeMonitoringData(employeeId);
  }

  /**
   * Debug endpoint: Get all employees with their department details
   * Use this to verify department assignments
   */
  @Get('debug/departments')
  @Roles(Role.VICE_CHANCELLOR, Role.ADMIN)
  async getDebugDepartmentInfo() {
    return await this.monitoringService.getDebugDepartmentInfo();
  }
}
