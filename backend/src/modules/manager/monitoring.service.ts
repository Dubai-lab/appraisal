import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppraisalCycle } from '../appraisal-cycles/entities/appraisal-cycle.entity';
import { SelfReview } from '../reviews/entities/self-review.entity';
import { ManagerReview } from '../reviews/entities/manager-review.entity';
import { Employee } from '../employees/entities/employee.entity';
import { User } from '../users/entities/user.entity';
import { Objective } from '../objectives/entities/objective.entity';
import { MidCycleCheckin } from '../checkins/entities/mid-cycle-checkin.entity';

@Injectable()
export class MonitoringService {
  constructor(
    @InjectRepository(AppraisalCycle)
    private readonly cycleRepo: Repository<AppraisalCycle>,

    @InjectRepository(SelfReview)
    private readonly selfReviewRepo: Repository<SelfReview>,

    @InjectRepository(ManagerReview)
    private readonly managerReviewRepo: Repository<ManagerReview>,

    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(Objective)
    private readonly objectiveRepo: Repository<Objective>,

    @InjectRepository(MidCycleCheckin)
    private readonly checkinRepo: Repository<MidCycleCheckin>,
  ) {}

  /**
   * Get system-wide monitoring dashboard data
   */
  async getSystemMonitoringDashboard() {
    const [
      allCycles,
      activeCyclesCount,
      totalEmployees,
      selfReviewsSubmitted,
      selfReviewsPending,
      managerReviewsCompleted,
      managerReviewsPending,
      departmentStats,
      recentActivity,
    ] = await Promise.all([
      this.getActiveCycles(),
      this.getActiveCyclesCount(),
      this.getTotalEmployees(),
      this.getSelfReviewsStats(),
      this.getPendingSelfReviews(),
      this.getManagerReviewsStats(),
      this.getPendingManagerReviews(),
      this.getDepartmentStatistics(),
      this.getRecentActivity(),
    ]);

    return {
      summary: {
        totalCycles: allCycles.length,
        activeCycles: activeCyclesCount,
        totalEmployees,
        selfReviewsSubmitted: selfReviewsSubmitted.count,
        selfReviewsCompletionRate: selfReviewsSubmitted.rate,
        selfReviewsPending: selfReviewsPending.count,
        managerReviewsCompleted: managerReviewsCompleted.count,
        managerReviewsCompletionRate: managerReviewsCompleted.rate,
        managerReviewsPending: managerReviewsPending.count,
      },
      activeCycles: allCycles,
      departmentStats,
      recentActivity,
    };
  }

  /**
   * Get all appraisal cycles (for VC monitoring)
   */
  private async getActiveCycles() {
    return await this.cycleRepo.find({
      relations: ['departments', 'faculties'],
      order: { createdAt: 'DESC' },
      take: 10,
    });
  }

  /**
   * Get count of active appraisal cycles
   */
  private async getActiveCyclesCount(): Promise<number> {
    return await this.cycleRepo.count({
      where: [{ status: 'active' }, { status: 'draft' }],
    });
  }

  /**
   * Get total number of employees
   */
  private async getTotalEmployees(): Promise<number> {
    return await this.employeeRepo.count({
      where: { approvalStatus: 'approved' },
    });
  }

  /**
   * Get self-review statistics
   * Only counts SUBMITTED self-reviews, not drafts
   */
  private async getSelfReviewsStats() {
    const activeCycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
    });

    if (!activeCycle) {
      return { count: 0, rate: 0 };
    }

    // Count only SUBMITTED self-reviews, not drafts
    const submittedSelfReviews = await this.selfReviewRepo.count({
      where: { 
        cycleId: activeCycle.id,
        status: 'submitted', // Only count submitted, not draft
      },
    });

    const totalEmployees = await this.employeeRepo.count({
      where: { approvalStatus: 'approved' },
    });

    return {
      count: submittedSelfReviews,
      rate:
        totalEmployees > 0 ? (submittedSelfReviews / totalEmployees) * 100 : 0,
    };
  }

  /**
   * Get pending self-reviews
   */
  private async getPendingSelfReviews() {
    const activeCycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
    });

    if (!activeCycle) {
      return { count: 0 };
    }

    const submitted = await this.selfReviewRepo.count({
      where: { cycleId: activeCycle.id },
    });

    const totalEmployees = await this.employeeRepo.count({
      where: { approvalStatus: 'approved' },
    });

    return {
      count: totalEmployees - submitted,
    };
  }

  /**
   * Get manager review statistics
   */
  private async getManagerReviewsStats() {
    const activeCycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
    });

    if (!activeCycle) {
      return { count: 0, rate: 0 };
    }

    const managerReviews = await this.managerReviewRepo
      .createQueryBuilder('mr')
      .innerJoin('mr.employee', 'emp')
      .innerJoin(
        (qb) =>
          qb
            .select('sr."employeeId" as sr_employeeId')
            .from(SelfReview, 'sr')
            .where('sr.cycleId = :cycleId', { cycleId: activeCycle.id }),
        'sr',
        'sr_employeeId = mr.employeeId',
      )
      .getMany();

    const totalSelfReviews = await this.selfReviewRepo.count({
      where: { cycleId: activeCycle.id },
    });

    return {
      count: managerReviews.length,
      rate:
        totalSelfReviews > 0
          ? (managerReviews.length / totalSelfReviews) * 100
          : 0,
    };
  }

  /**
   * Get pending manager reviews
   */
  private async getPendingManagerReviews() {
    const activeCycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
    });

    if (!activeCycle) {
      return { count: 0 };
    }

    const selfReviews = await this.selfReviewRepo.count({
      where: { cycleId: activeCycle.id },
    });

    const managerReviews = await this.managerReviewRepo
      .createQueryBuilder('mr')
      .innerJoin('mr.employee', 'emp')
      .innerJoin(
        (qb) =>
          qb
            .select('sr."employeeId" as sr_employeeId')
            .from(SelfReview, 'sr')
            .where('sr.cycleId = :cycleId', { cycleId: activeCycle.id }),
        'sr',
        'sr_employeeId = mr.employeeId',
      )
      .getMany();

    return {
      count: selfReviews - managerReviews.length,
    };
  }

  /**
   * Get department-wise statistics
   */
  private async getDepartmentStatistics() {
    const activeCycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
    });

    if (!activeCycle) {
      return [];
    }

    // Get all approved employees grouped by department
    const employees = await this.employeeRepo.find({
      where: { approvalStatus: 'approved' },
      relations: ['department'],
    });

    // Group by department
    interface DeptMapEntry {
      departmentId: string;
      departmentName: string;
      totalEmployees: number;
      employeeIds: string[];
    }

    const deptMap: Record<string, DeptMapEntry> = {};

    for (const emp of employees) {
      const deptName = emp.department?.name || 'Unassigned';
      const deptId = emp.department?.id || 'unassigned';

      if (!deptMap[deptId]) {
        deptMap[deptId] = {
          departmentId: deptId,
          departmentName: deptName,
          totalEmployees: 0,
          employeeIds: [] as string[],
        };
      }

      deptMap[deptId].totalEmployees += 1;
      deptMap[deptId].employeeIds.push(emp.id);
    }

    // Get statistics for each department
    const deptStats = await Promise.all(
      Object.values(deptMap).map(async (dept) => {
        // Get only SUBMITTED self-reviews, not drafts
        const selfReviews = await this.selfReviewRepo
          .createQueryBuilder('sr')
          .where('sr.employeeId IN (:...employeeIds)', {
            employeeIds: dept.employeeIds,
          })
          .andWhere('sr.cycleId = :cycleId', { cycleId: activeCycle.id })
          .andWhere('sr.status = :status', { status: 'submitted' }) // Only count submitted
          .getCount();

        const managerReviews = await this.managerReviewRepo
          .createQueryBuilder('mr')
          .where('mr.employeeId IN (:...employeeIds)', {
            employeeIds: dept.employeeIds,
          })
          .getCount();

        return {
          departmentId: dept.departmentId,
          departmentName: dept.departmentName,
          totalEmployees: dept.totalEmployees,
          selfReviewsCompleted: selfReviews,
          selfReviewsCompletionRate:
            dept.totalEmployees > 0
              ? (selfReviews / dept.totalEmployees) * 100
              : 0,
          managerReviewsCompleted: managerReviews,
          managerReviewsCompletionRate:
            selfReviews > 0 ? (managerReviews / selfReviews) * 100 : 0,
        };
      }),
    );

    return deptStats;
  }

  /**
   * Get recent system activity
   */
  private async getRecentActivity() {
    const recentCycles = await this.cycleRepo.find({
      order: { createdAt: 'DESC' },
      take: 3,
    });

    const recentSelfReviews = await this.selfReviewRepo.find({
      relations: ['employee', 'employee.user'],
      order: { createdAt: 'DESC' },
      take: 5,
    });

    const recentManagerReviews = await this.managerReviewRepo.find({
      relations: ['employee', 'employee.user'],
      order: { createdAt: 'DESC' },
      take: 5,
    });

    const activities = [
      ...recentCycles.map((cycle) => ({
        type: 'CYCLE_CREATED',
        user: 'HR',
        timestamp: cycle.createdAt,
        description: `New appraisal cycle "${cycle.name}" created`,
      })),
      ...recentSelfReviews.map((review) => ({
        type: 'SELF_REVIEW_SUBMITTED',
        user: `${review.employee?.firstName} ${review.employee?.lastName}`,
        timestamp: review.createdAt,
        description: review.status === 'draft' 
          ? `${review.employee?.firstName} ${review.employee?.lastName} started self-review`
          : `${review.employee?.firstName} ${review.employee?.lastName} submitted self-review`,
      })),
      ...recentManagerReviews.map((review) => ({
        type: 'MANAGER_REVIEW_SUBMITTED',
        user: `${review.employee?.firstName} ${review.employee?.lastName}`,
        timestamp: review.createdAt,
        description: `Manager review submitted for ${review.employee?.firstName} ${review.employee?.lastName}`,
      })),
    ];

    return activities.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }

  /**
   * Get detailed employee monitoring data
   */
  async getEmployeeMonitoringData(employeeId: string) {
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['user', 'department', 'manager'],
    });

    if (!employee) {
      return null;
    }

    const activeCycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
    });

    const selfReview = await this.selfReviewRepo.findOne({
      where: {
        employee: { id: employeeId },
        cycleId: activeCycle?.id,
      },
    });

    const managerReview = await this.managerReviewRepo.findOne({
      where: {
        employee: { id: employeeId },
      },
      relations: ['manager'],
      order: { createdAt: 'DESC' },
    });

    const objectives = await this.objectiveRepo.find({
      where: { employee: { id: employeeId } },
    });

    const checkins = await this.checkinRepo.find({
      where: {
        employee: { id: employeeId },
        cycle: { id: activeCycle?.id },
      },
      order: { completedDate: 'DESC' },
    });

    // Determine self-review status based on the actual status field
    let selfReviewStatus: string;
    if (!selfReview) {
      selfReviewStatus = 'not-started';
    } else if (selfReview.status === 'draft') {
      // Employee has saved but not submitted - this is "In Progress"
      selfReviewStatus = 'in-progress';
    } else if (selfReview.status === 'submitted') {
      // Employee has submitted - waiting for HOD to review
      selfReviewStatus = 'submitted';
    } else {
      // approved, rejected, etc.
      selfReviewStatus = selfReview.status;
    }

    return {
      employee: {
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        jobTitle: employee.jobTitle,
        department: employee.department?.name,
        manager: employee.manager
          ? `${employee.manager.firstName} ${employee.manager.lastName}`
          : null,
      },
      appraisal: {
        status: managerReview ? 'completed' : selfReview?.status === 'submitted' ? 'in-progress' : 'not-started',
        selfReviewStatus: selfReviewStatus,
        selfReviewSubmittedAt: selfReview?.submittedAt,
        managerReviewStatus: managerReview ? 'completed' : 'pending',
        managerReviewCompletedAt: managerReview?.submittedAt,
        managerReviewRating: managerReview?.rating,
        managerComments: managerReview?.comments,
        managerRecommendation: managerReview?.recommendation,
        deanReviewStatus: managerReview?.deanReviewStatus,
        deanComments: managerReview?.deanComments,
      },
      objectives: objectives.map((obj) => ({
        id: obj.id,
        title: obj.title,
        description: obj.description,
        status: obj.status,
        progress: (obj as any).progress || 0,
        weight: (obj as any).weight || 0,
        rating: (obj as any).rating || 0,
      })),
      checkins: checkins.map((checkin) => ({
        id: checkin.id,
        title: `Mid-Cycle Check-in`,
        createdAt: checkin.completedDate || checkin.createdAt,
        progress: 100,
        notes: checkin.employeeProgress || checkin.hodFeedback,
        status: checkin.status,
      })),
    };
  }

  /**
   * Get all employees with their progress
   */
  async getAllEmployeesWithProgress() {
    const activeCycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
    });

    const employees = await this.employeeRepo.find({
      where: { approvalStatus: 'approved' },
      relations: ['user', 'department'],
    });

    const employeesProgress = await Promise.all(
      employees.map(async (emp) => {
        const selfReview = await this.selfReviewRepo.findOne({
          where: {
            employee: { id: emp.id },
            cycleId: activeCycle?.id,
          },
        });

        const managerReview = await this.managerReviewRepo.findOne({
          where: {
            employee: { id: emp.id },
          },
          order: { createdAt: 'DESC' },
        });

        // Determine self-review status based on actual status field:
        // - 'not-started': No self-review record exists
        // - 'in-progress': Draft status (employee is working on it but hasn't submitted)
        // - 'submitted': Employee has submitted for HOD review
        let selfReviewStatus = 'not-started';
        if (selfReview) {
          if (selfReview.status === 'draft') {
            selfReviewStatus = 'in-progress'; // Employee saved but didn't submit yet
          } else if (selfReview.status === 'submitted') {
            selfReviewStatus = 'submitted'; // Employee submitted for review
          } else {
            selfReviewStatus = selfReview.status; // approved, rejected, etc.
          }
        }

        return {
          id: emp.id,
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          department: emp.department?.name,
          jobTitle: emp.jobTitle,
          selfReviewStatus: selfReviewStatus,
          managerReviewStatus: managerReview ? 'completed' : 'pending',
          selfReviewDate: selfReview?.submittedAt,
          managerReviewDate: managerReview?.createdAt,
          managerReviewRating: managerReview?.rating,
        };
      }),
    );

    return employeesProgress;
  }

  /**
   * Debug endpoint to check actual department assignments
   */
  async getDebugDepartmentInfo() {
    const employees = await this.employeeRepo.find({
      where: { approvalStatus: 'approved' },
      relations: ['department'],
      select: ['id', 'firstName', 'lastName', 'approvalStatus'],
    });

    return employees.map((emp) => ({
      employeeId: emp.id,
      name: `${emp.firstName} ${emp.lastName}`,
      departmentId: emp.department?.id || 'NULL',
      departmentName: emp.department?.name || 'NO_DEPARTMENT',
    }));
  }
}
