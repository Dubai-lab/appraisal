import {
  Controller,
  Get,
  Patch,
  Body,
  Req,
  Param,
  Query,
  Delete,
  ParseUUIDPipe,
  UseGuards,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { AuditService } from '../audit/audit.service';
import { UpdateUserDto } from './dto/update-user.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';
import { FilterUserDto } from './dto/filter-users.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly auditService: AuditService,
  ) {}

  // GET /api/users/me
  @Get('me')
  async me(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    const user = await this.usersService.findById(req.user.id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  // PATCH /api/users/me
  @Patch('me')
  async updateMe(@Req() req: any, @Body() dto: UpdateUserDto) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.usersService.updateUser(req.user.id, dto);
  }

  // GET /api/users?search=...&skip=..&take=..&role=..&departmentId=..
  @Get()
  async list(@Req() req: any, @Query() filter: FilterUserDto) {
    return this.usersService.listUsers(filter, {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      id: req.user.id,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      role: req.user.role?.name as Role,
    });
  }

  // GET /api/users/:id
  @Get(':id')
  async getOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const requester = req.user;
    const target = await this.usersService.findById(id);

    if (!target) throw new NotFoundException('User not found');

    // Employees can only view self
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (requester.role.name === Role.EMPLOYEE && requester.id !== id) {
      throw new ForbiddenException('Access denied');
    }

    // Vice Chancellor: can access all users
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (requester.role.name === Role.VICE_CHANCELLOR) {
      return target;
    }

    return target;
  }

  // PATCH /api/users/:id  (Admin)
  @Patch(':id')
  @Roles(Role.ADMIN)
  async adminUpdate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
    @Req() req: any,
  ) {
    const updated = await this.usersService.adminUpdateUser(id, dto);
    // Attempt to log audit (non-blocking)
    try {
      await this.auditService.logUserUpdated(req.user, id, dto);
    } catch {}
    return updated;
  }

  // DELETE /api/users/:id  (Admin)
  @Delete(':id')
  @Roles(Role.ADMIN)
  async delete(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    // Log deletion BEFORE deleting user (to preserve audit trail integrity)
    try {
      await this.auditService.logUserDeleted(req.user, id, '');
    } catch {}
    
    const result = await this.usersService.deleteUser(id);
    return result;
  }
}
