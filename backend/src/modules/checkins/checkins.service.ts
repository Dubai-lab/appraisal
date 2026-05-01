import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MidCycleCheckin } from './entities/mid-cycle-checkin.entity';

/**
 * CheckinsService
 *
 * Business logic for mid-cycle check-ins:
 * - Record progress conversations between Employee and HOD
 * - Track obstacles and support needed
 * - Store coaching feedback
 * - Document goal adjustments
 */
@Injectable()
export class CheckinsService {
  constructor(
    @InjectRepository(MidCycleCheckin)
    private readonly checkinRepo: Repository<MidCycleCheckin>,
  ) {}

  /**
   * Create a mid-cycle check-in record
   *
   * @param employeeId - Employee being reviewed
   * @param cycleId - Appraisal cycle
   * @param hodId - HOD conducting check-in
   * @param data - Check-in details (progress, feedback, etc)
   * @returns Created check-in record
   */
  async createCheckin(
    employeeId: string,
    cycleId: string,
    hodId: string,
    data: {
      employeeProgress?: string;
      challenges?: string;
      supportNeeded?: string;
      hodFeedback?: string;
      adjustmentsDiscussed?: string;
      // ✅ NEW: Support custom form template responses
      formResponses?: Record<string, any>;
      isOfficial?: boolean;
      scheduledDate?: Date;
    },
  ): Promise<MidCycleCheckin> {
    if (!employeeId || !cycleId || !hodId) {
      throw new BadRequestException(
        'employeeId, cycleId, and hodId are required',
      );
    }

    const checkin = this.checkinRepo.create({
      employee: { id: employeeId },
      cycle: { id: cycleId },
      hod: { id: hodId },
      ...data,
      // ✅ Store formResponses if provided
      formResponses: data.formResponses || {},
      completedDate: new Date(),
      status: 'completed',
    });

    return await this.checkinRepo.save(checkin);
  }

  /**
   * Get a single check-in by ID
   *
   * @param checkinId - Check-in ID
   * @returns Check-in details with relations
   */
  async getCheckin(checkinId: string): Promise<MidCycleCheckin> {
    const checkin = await this.checkinRepo.findOne({
      where: { id: checkinId },
      relations: ['employee', 'cycle', 'hod'],
    });

    if (!checkin) {
      throw new NotFoundException('Check-in not found');
    }

    return checkin;
  }

  /**
   * Get all check-ins for an employee in a specific cycle
   *
   * @param employeeId - Employee ID
   * @param cycleId - Appraisal cycle ID
   * @returns Array of check-ins for employee in cycle
   */
  async getCheckinsForEmployee(
    employeeId: string,
    cycleId: string,
  ): Promise<MidCycleCheckin[]> {
    return await this.checkinRepo.find({
      where: {
        employee: { id: employeeId },
        cycle: { id: cycleId },
      },
      relations: ['hod', 'cycle'],
      order: { completedDate: 'DESC' },
    });
  }

  /**
   * Get all check-ins for an HOD in a specific cycle
   *
   * @param hodId - HOD user ID
   * @param cycleId - Appraisal cycle ID
   * @returns Array of check-ins conducted by HOD
   */
  async getCheckinsForHOD(
    hodId: string,
    cycleId: string,
  ): Promise<MidCycleCheckin[]> {
    return await this.checkinRepo.find({
      where: {
        hod: { id: hodId },
        cycle: { id: cycleId },
      },
      relations: ['employee', 'cycle'],
      order: { completedDate: 'DESC' },
    });
  }

  /**
   * Update a check-in record
   *
   * @param checkinId - Check-in ID
   * @param updates - Fields to update
   * @returns Updated check-in
   */
  async updateCheckin(
    checkinId: string,
    updates: Partial<MidCycleCheckin>,
  ): Promise<MidCycleCheckin> {
    const checkin = await this.getCheckin(checkinId);

    Object.assign(checkin, updates);
    return await this.checkinRepo.save(checkin);
  }

  /**
   * Get check-in statistics for a cycle
   *
   * @param cycleId - Appraisal cycle ID
   * @returns Statistics about check-ins (completed, pending, etc)
   */
  async getCycleCheckinStats(cycleId: string): Promise<{
    total: number;
    completed: number;
    pending: number;
    postponed: number;
  }> {
    const total = await this.checkinRepo.count({
      where: { cycle: { id: cycleId } },
    });

    const completed = await this.checkinRepo.count({
      where: { cycle: { id: cycleId }, status: 'completed' },
    });

    const pending = await this.checkinRepo.count({
      where: { cycle: { id: cycleId }, status: 'scheduled' },
    });

    const postponed = await this.checkinRepo.count({
      where: { cycle: { id: cycleId }, status: 'postponed' },
    });

    return { total, completed, pending, postponed };
  }

  /**
   * Check if employee has a check-in in cycle
   *
   * @param employeeId - Employee ID
   * @param cycleId - Cycle ID
   * @returns True if check-in exists
   */
  async hasEmployeeCheckin(
    employeeId: string,
    cycleId: string,
  ): Promise<boolean> {
    const count = await this.checkinRepo.count({
      where: {
        employee: { id: employeeId },
        cycle: { id: cycleId },
      },
    });

    return count > 0;
  }
}
