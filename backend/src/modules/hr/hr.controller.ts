import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  UploadedFiles,
  UseInterceptors,
  Get,
  BadRequestException,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';

import { HrService } from './hr.service';

import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';

import { FilesInterceptor } from '@nestjs/platform-express';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { multerOptions } from 'src/config/multer.config';

@Controller('hr')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(Role.HR)
export class HrController {
  constructor(private readonly hrService: HrService) {}

  // -------------------------------------------------
  // CREATE EMPLOYEE
  // -------------------------------------------------
  @Post('employee')
  async createEmployee(@Body() dto: CreateEmployeeDto, @Req() req) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.hrService.createEmployee(dto, req.user);
  }

  // -------------------------------------------------
  // UPLOAD DOCUMENTS
  // -------------------------------------------------
  @Post('upload/:employeeId')
  @UseInterceptors(FilesInterceptor('files', 10, multerOptions))
  async uploadDocs(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: any,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.hrService.uploadDocuments(employeeId, files, req.user);
  }

  // -------------------------------------------------
  // LIST EMPLOYEES CREATED BY HR
  // -------------------------------------------------
  @Get('my-employees')
  async myEmployees(@Req() req) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.hrService.listMyEmployees(req.user.id);
  }

  // -------------------------------------------------
  // UPDATE EMPLOYEE DEPARTMENT (HR)
  // -------------------------------------------------
  @Post('employee/:employeeId/department')
  async updateEmployeeDepartment(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @Body() dto: { departmentId: string },
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.hrService.updateEmployeeDepartment(
      employeeId,
      dto.departmentId,
    );
  }
}
