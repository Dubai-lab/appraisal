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
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

import { FacultiesService } from './faculties.service';
import { CreateFacultyDto } from './dto/create-faculty.dto';
import { UpdateFacultyDto } from './dto/update-faculty.dto';

@Controller('faculties')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class FacultiesController {
  constructor(private readonly facultiesService: FacultiesService) {}

  // =====================================================
  // CREATE FACULTY (Admin only)
  // =====================================================
  @Post()
  @Roles(Role.ADMIN)
  async create(@Body() dto: CreateFacultyDto) {
    return this.facultiesService.create(dto);
  }

  // =====================================================
  // GET ALL FACULTIES
  // =====================================================
  @Get()
  async findAll(@Query('skip') skip?: string, @Query('take') take?: string) {
    return this.facultiesService.findAll(
      skip ? parseInt(skip, 10) : 0,
      take ? parseInt(take, 10) : 25,
    );
  }

  // =====================================================
  // GET SINGLE FACULTY
  // =====================================================
  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.facultiesService.findOne(id);
  }

  // =====================================================
  // UPDATE FACULTY (Admin only)
  // =====================================================
  @Patch(':id')
  @Roles(Role.ADMIN)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFacultyDto,
  ) {
    return this.facultiesService.update(id, dto);
  }

  // =====================================================
  // ASSIGN DEAN TO FACULTY (Admin only)
  // =====================================================
  @Post(':id/assign-dean')
  @Roles(Role.ADMIN)
  async assignDean(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('userId') userId: string,
  ) {
    return this.facultiesService.assignDean(id, userId);
  }

  // =====================================================
  // GET DEPARTMENTS IN FACULTY
  // =====================================================
  @Get(':id/departments')
  async getDepartments(@Param('id', ParseUUIDPipe) id: string) {
    return this.facultiesService.getDepartments(id);
  }

  // =====================================================
  // GET FACULTY STATISTICS
  // =====================================================
  @Get(':id/stats')
  async getStats(@Param('id', ParseUUIDPipe) id: string) {
    return this.facultiesService.getFacultyStats(id);
  }

  // =====================================================
  // DELETE FACULTY (Admin only)
  // =====================================================
  @Delete(':id')
  @Roles(Role.ADMIN)
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.facultiesService.remove(id);
  }
}
