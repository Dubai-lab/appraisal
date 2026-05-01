import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Patch,
  Delete,
  UseGuards,
  Req,
  NotFoundException,
} from '@nestjs/common';

import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';

import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@Controller('departments')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class DepartmentsController {
  constructor(private readonly deptService: DepartmentsService) {}

  // Only ADMIN can create
  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateDepartmentDto) {
    return this.deptService.create(dto);
  }

  // Admin + HR can view all
  @Get()
  @Roles(Role.ADMIN, Role.HR)
  findAll() {
    return this.deptService.findAll();
  }

  // HOD can get their own department
  @Get('my-department')
  @Roles(Role.HOD)
  async getMyDepartment(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const dept = await this.deptService.getByHod(req.user.id);
    if (!dept) {
      throw new NotFoundException('Department not found for this HOD');
    }
    return dept;
  }

  // HOD can get ALL departments they manage (support for multiple departments)
  @Get('my-departments/all')
  @Roles(Role.HOD)
  async getMyDepartments(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const depts = await this.deptService.getAllByHod(req.user.id);
    return depts;
  }

  // HOD can get all departments in their faculty
  @Get('faculty/:facultyId')
  @Roles(Role.HOD, Role.DEAN)
  async getByFaculty(@Param('facultyId') facultyId: string) {
    return this.deptService.getByFaculty(facultyId);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.HR, Role.VICE_CHANCELLOR)
  findOne(@Param('id') id: string) {
    return this.deptService.findOne(id);
  }

  // Only ADMIN can update
  @Patch(':id')
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateDepartmentDto) {
    return this.deptService.update(id, dto);
  }

  // Only ADMIN can delete
  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.deptService.remove(id);
  }
}
