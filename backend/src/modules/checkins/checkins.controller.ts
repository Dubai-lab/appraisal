import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  BadRequestException,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CheckinsService } from './checkins.service';

/**
 * CheckinsController
 *
 * REST endpoints for mid-cycle check-ins:
 * - POST /checkins - Create check-in
 * - GET /checkins/:id - Get check-in details
 * - GET /checkins/employee/:employeeId/cycle/:cycleId - Get employee's check-ins
 * - GET /checkins/hod/:hodId/cycle/:cycleId - Get HOD's check-ins
 * - PATCH /checkins/:id - Update check-in
 * - GET /checkins/cycle/:cycleId/stats - Get cycle check-in statistics
 */
@Controller('checkins')
@UseGuards(AuthGuard('jwt'))
export class CheckinsController {
  constructor(private readonly checkinsService: CheckinsService) {}

  /**
   * Create a new mid-cycle check-in
   *
   * Body:
   * {
   *   employeeId: string,
   *   cycleId: string,
   *   hodId: string,
   *   employeeProgress: string,
   *   challenges: string,
   *   supportNeeded: string,
   *   hodFeedback: string,
   *   adjustmentsDiscussed: string,
   *   isOfficial: boolean
   * }
   */
  @Post()
  async createCheckin(@Body() body: any) {
    try {
      return await this.checkinsService.createCheckin(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        body.employeeId,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        body.cycleId,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        body.hodId,
        {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          employeeProgress: body.employeeProgress,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          challenges: body.challenges,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          supportNeeded: body.supportNeeded,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          hodFeedback: body.hodFeedback,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          adjustmentsDiscussed: body.adjustmentsDiscussed,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          isOfficial: body.isOfficial || true,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          scheduledDate: body.scheduledDate,
        },
      );
    } catch (error) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      throw new BadRequestException(error.message);
    }
  }

  /**
   * Get check-in by ID
   */
  @Get(':id')
  async getCheckin(@Param('id') checkinId: string) {
    return await this.checkinsService.getCheckin(checkinId);
  }

  /**
   * Get all check-ins for an employee in a cycle
   */
  @Get('employee/:employeeId/cycle/:cycleId')
  async getCheckinsForEmployee(
    @Req() req: any,
    @Param('employeeId') employeeId: string,
    @Param('cycleId') cycleId: string,
  ) {
    // Verify the employee can only access their own check-ins
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (!req.user?.employee?.id) {
      throw new ForbiddenException('Employee information not found');
    }

    // Check if requesting user's employee ID matches the requested employeeId
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (req.user.employee.id !== employeeId) {
      throw new ForbiddenException('You can only view your own check-ins');
    }

    return await this.checkinsService.getCheckinsForEmployee(
      employeeId,
      cycleId,
    );
  }

  /**
   * Get all check-ins conducted by an HOD in a cycle
   */
  @Get('hod/:hodId/cycle/:cycleId')
  async getCheckinsForHOD(
    @Req() req: any,
    @Param('hodId') hodId: string,
    @Param('cycleId') cycleId: string,
  ) {
    // Verify the HOD can only access their own check-ins
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (!req.user?.id) {
      throw new ForbiddenException('User information not found');
    }

    // Check if requesting user's ID matches the requested hodId
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (req.user.id !== hodId) {
      throw new ForbiddenException('You can only view your own check-ins');
    }

    return await this.checkinsService.getCheckinsForHOD(hodId, cycleId);
  }

  /**
   * Update check-in
   */
  @Patch(':id')
  async updateCheckin(@Param('id') checkinId: string, @Body() updates: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return await this.checkinsService.updateCheckin(checkinId, updates);
  }

  /**
   * Get check-in statistics for a cycle
   */
  @Get('cycle/:cycleId/stats')
  async getCycleStats(@Param('cycleId') cycleId: string) {
    return await this.checkinsService.getCycleCheckinStats(cycleId);
  }
}
