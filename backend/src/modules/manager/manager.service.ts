import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Employee } from '../employees/entities/employee.entity';
import { User } from '../users/entities/user.entity';
import { Objective } from '../objectives/entities/objective.entity';
import { SelfReview } from '../reviews/entities/self-review.entity';
import { ManagerReview } from '../reviews/entities/manager-review.entity';

@Injectable()
export class ManagerService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,

    @InjectRepository(Objective)
    private readonly objectiveRepo: Repository<Objective>,

    @InjectRepository(SelfReview)
    private readonly selfReviewRepo: Repository<SelfReview>,

    @InjectRepository(ManagerReview)
    private readonly managerReviewRepo: Repository<ManagerReview>,
  ) {}

  // ---------------------------------------------------------
  // ENSURE MANAGER ONLY SEES EMPLOYEES THEY SUPERVISE
  // ---------------------------------------------------------
  private async ensureManagerHasAccess(managerId: string, employeeId: string) {
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['manager'],
    });

    if (!employee) throw new NotFoundException('Employee not found');

    if (!employee.manager || employee.manager.id !== managerId) {
      throw new ForbiddenException(
        'You are not authorized to manage this employee',
      );
    }

    return employee;
  }

  // ---------------------------------------------------------
  // 1. GET ALL EMPLOYEES UNDER THIS MANAGER
  // ---------------------------------------------------------
  async getMyEmployees(managerId: string) {
    return await this.employeeRepo.find({
      where: { manager: { id: managerId } },
      relations: ['department'],
    });
  }

  // ---------------------------------------------------------
  // 2. GET EMPLOYEE DETAILS
  // ---------------------------------------------------------
  async getEmployee(managerId: string, employeeId: string) {
    await this.ensureManagerHasAccess(managerId, employeeId);

    return this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['department', 'manager'],
    });
  }

  // ---------------------------------------------------------
  // 3. VIEW EMPLOYEE SELF-REVIEW
  // ---------------------------------------------------------
  async viewSelfReview(managerId: string, employeeId: string) {
    await this.ensureManagerHasAccess(managerId, employeeId);

    return this.selfReviewRepo.find({
      where: { employee: { id: employeeId } },
    });
  }

  // ---------------------------------------------------------
  // 5. GET SELF-REIEWS PENDING MANAGER REVIEW
  // ---------------------------------------------------------
  async getPendingReviewObjectives(managerId: string) {
    // Get all employees under this manager
    const employees = await this.employeeRepo.find({
      where: { manager: { id: managerId } },
    });

    if (employees.length === 0) {
      return [];
    }

    const employeeIds = employees.map((e) => e.id);

    // Get SUBMITTED self-reviews for these employees that don't have manager reviews yet
    // 🔒 CRITICAL: Only include status = 'submitted', NOT 'draft'
    // This prevents draft reviews from counting as pending
    const selfReviews = await this.selfReviewRepo
      .createQueryBuilder('sr')
      .leftJoinAndSelect('sr.employee', 'employee')
      .leftJoinAndSelect(
        ManagerReview,
        'mr',
        'mr.selfReviewId = sr.id',
      )
      .where('sr.employeeId IN (:...employeeIds)', { employeeIds })
      .andWhere('sr.status = :status', { status: 'submitted' })
      .andWhere('mr.id IS NULL')
      .getMany();

    return selfReviews;
  }

  // ---------------------------------------------------------
  // 6. GET MANAGER REVIEWS FOR EMPLOYEE
  // ---------------------------------------------------------
  async getEmployeeManagerReviews(managerId: string, employeeId: string) {
    // Verify access
    await this.ensureManagerHasAccess(managerId, employeeId);

    return this.managerReviewRepo.find({
      where: { employee: { id: employeeId } },
      relations: ['selfReview', 'manager'],
    });
  }

  // ---------------------------------------------------------
  // 4. SUBMIT MANAGER REVIEW FOR SELF-REVIEW
  // ---------------------------------------------------------
  async submitManagerReview(
    manager: User,
    selfReviewId: string,
    dto: { rating: number; comments?: string; recommendation?: string },
  ) {
    // Get the self-review with employee details
    const selfReview = await this.selfReviewRepo.findOne({
      where: { id: selfReviewId },
      relations: ['employee', 'employee.manager'],
    });

    if (!selfReview) {
      throw new NotFoundException('Self-review not found');
    }

    // Verify this manager is assigned to this employee
    if (!selfReview.employee.manager || selfReview.employee.manager.id !== manager.id) {
      throw new ForbiddenException(
        'You are not authorized to review this self-review',
      );
    }

    // Check if review already exists for this self-review
    const existing = await this.managerReviewRepo.findOne({
      where: { selfReview: { id: selfReviewId } },
    });

    if (existing) {
      throw new BadRequestException(
        'Manager review already submitted for this self-review',
      );
    }

    const review = this.managerReviewRepo.create({
      selfReview,
      employee: selfReview.employee,
      manager,
      rating: dto.rating,
      comments: dto.comments,
      recommendation: dto.recommendation,
      submittedAt: new Date(),
    });

    await this.managerReviewRepo.save(review);
    return { message: 'Manager review submitted successfully', review };
  }
}
