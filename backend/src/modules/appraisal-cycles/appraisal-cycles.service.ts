import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { AppraisalCycle } from './entities/appraisal-cycle.entity';
import { Department } from '../departments/entities/department.entity';
import { Faculty } from '../faculties/entities/faculty.entity';
import { User } from '../users/entities/user.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateAppraisalCycleDto } from './dto/create-appraisal-cycle.dto';
import { UpdateAppraisalCycleDto } from './dto/update-appraisal-cycle.dto';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class AppraisalCyclesService {
  constructor(
    @InjectRepository(AppraisalCycle)
    private readonly cycleRepo: Repository<AppraisalCycle>,

    @InjectRepository(Department)
    private readonly deptRepo: Repository<Department>,

    @InjectRepository(Faculty)
    private readonly facultyRepo: Repository<Faculty>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    private readonly notificationsService: NotificationsService,
  ) {}

  // ---------------------------------------------------------
  // CREATE APPRAISAL CYCLE (Admin and HR)
  // ---------------------------------------------------------
  async createCycle(dto: CreateAppraisalCycleDto) {
    const cycleExists = await this.cycleRepo.findOne({
      where: { name: dto.name },
    });

    if (cycleExists) {
      throw new ConflictException(
        'Appraisal cycle with this name already exists',
      );
    }

    let departments: Department[] = [];
    if (dto.departmentIds && dto.departmentIds.length > 0) {
      departments = await this.deptRepo.find({
        where: { id: In(dto.departmentIds) },
      });

      if (departments.length !== dto.departmentIds.length) {
        throw new BadRequestException('One or more departments not found');
      }
    }

    let faculties: Faculty[] = [];
    if (dto.facultyIds && dto.facultyIds.length > 0) {
      faculties = await this.facultyRepo.find({
        where: { id: In(dto.facultyIds) },
      });

      if (faculties.length !== dto.facultyIds.length) {
        throw new BadRequestException('One or more faculties not found');
      }
    }

    const cycle = this.cycleRepo.create({
      name: dto.name,
      startDate: dto.startDate,
      endDate: dto.endDate,
      selfReviewDeadline: dto.selfReviewDeadline,
      managerReviewDeadline: dto.managerReviewDeadline,
      appealDeadline: dto.appealDeadline,
      weights: dto.weights || {},
      status: 'draft',
      departments: departments,
      faculties: faculties,
    });

    return await this.cycleRepo.save(cycle);
  }

  // ---------------------------------------------------------
  // GET ALL APPRAISAL CYCLES
  // ---------------------------------------------------------
  async findAll(filter?: { status?: string; skip?: number; take?: number }) {
    const qb = this.cycleRepo.createQueryBuilder('cycle');

    if (filter?.status) {
      qb.where('cycle.status = :status', { status: filter.status });
    }

    const skip = filter?.skip ?? 0;
    const take = filter?.take ?? 25;

    qb.leftJoinAndSelect('cycle.departments', 'departments')
      .leftJoinAndSelect('departments.hods', 'hods')
      .leftJoinAndSelect('cycle.faculties', 'faculties')
      .leftJoinAndSelect('faculties.dean', 'dean')
      .orderBy('cycle.createdAt', 'DESC')
      .skip(skip)
      .take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  // ---------------------------------------------------------
  // GET CYCLES BY DEPARTMENT (for employees)
  // ---------------------------------------------------------
  async getCyclesByDepartment(departmentId: string) {
    const cycles = await this.cycleRepo
      .createQueryBuilder('cycle')
      .leftJoinAndSelect('cycle.departments', 'departments')
      .leftJoinAndSelect('cycle.faculties', 'faculties')
      .leftJoinAndSelect('cycle.objectives', 'objectives')
      .where('departments.id = :departmentId', { departmentId })
      .andWhere('cycle.status = :status', { status: 'active' })
      .orderBy('cycle.createdAt', 'DESC')
      .getMany();

    return cycles;
  }

  // ---------------------------------------------------------
  // GET VISIBLE CYCLES FOR USER BASED ON ROLE & ASSIGNMENTS
  // Supports pagination and filtering
  // ---------------------------------------------------------
  async getVisibleCyclesForUser(
    user: User,
    filter?: { status?: string; skip?: number; take?: number },
  ) {
    // Admin and HR can see all cycles
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.ADMIN || user.role?.name === Role.HR) {
      return this.findAll(filter);
    }

    let query = this.cycleRepo
      .createQueryBuilder('cycle')
      .distinct(true)
      .leftJoinAndSelect('cycle.departments', 'departments')
      .leftJoinAndSelect('cycle.faculties', 'faculties');

    // DEAN - see cycles in their faculties
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.DEAN) {
      query = query
        .leftJoin('faculties.dean', 'dean')
        .andWhere('dean.id = :userId', { userId: user.id });
    }
    // HOD - see cycles in their departments
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    else if (user.role?.name === Role.HOD) {
      query = query
        .leftJoin('departments.hods', 'hods')
        .andWhere('hods.id = :userId', { userId: user.id });
    }
    // EMPLOYEE - see cycles in their department
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    else if (user.role?.name === Role.EMPLOYEE) {
      query = query
        .leftJoin('departments.employees', 'employees')
        .leftJoin('employees.user', 'empUser')
        .andWhere('empUser.id = :userId', { userId: user.id });
    }

    if (filter?.status) {
      query = query.andWhere('cycle.status = :status', {
        status: filter.status,
      });
    }

    const skip = filter?.skip ?? 0;
    const take = filter?.take ?? 25;

    query = query
      .orderBy('cycle.createdAt', 'DESC')
      .skip(skip)
      .take(take);

    const [items, total] = await query.getManyAndCount();
    return { items, total };
  }

  // ---------------------------------------------------------
  // GET SINGLE CYCLE WITH AUTHORIZATION CHECK
  // Returns cycle only if user has access to it
  // ---------------------------------------------------------
  async findOneWithAuthorization(id: string, user: User) {
    const cycle = await this.findOne(id);

    const hasAccess = await this.canUserAccessCycle(user, id);
    if (!hasAccess) {
      throw new ForbiddenException(
        'You do not have access to this appraisal cycle',
      );
    }

    return cycle;
  }

  // ---------------------------------------------------------
  // GET CYCLES BY DEPARTMENT WITH AUTHORIZATION CHECK
  // Only HODs of that department, Employees in that department, or Admins can access
  // ---------------------------------------------------------
  async getCyclesByDepartmentWithAuthorization(
    departmentId: string,
    user: User,
  ) {
    // Admin and HR can see cycles from any department
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.ADMIN || user.role?.name === Role.HR) {
      return this.getCyclesByDepartment(departmentId);
    }

    // Verify user has access to this department
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.HOD) {
      const dept = await this.deptRepo.findOne({
        where: { id: departmentId },
        relations: ['hods'],
      });

      if (!dept) {
        throw new NotFoundException('Department not found');
      }

      const hasAccess = dept.hods?.some((h) => h.id === user.id);
      if (!hasAccess) {
        throw new ForbiddenException(
          'You do not have access to this department',
        );
      }
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    else if (user.role?.name === Role.EMPLOYEE) {
      const dept = await this.deptRepo.findOne({
        where: { id: departmentId },
        relations: ['employees', 'employees.user'],
      });

      if (!dept) {
        throw new NotFoundException('Department not found');
      }

      const hasAccess = dept.employees?.some((e) => e.user?.id === user.id);
      if (!hasAccess) {
        throw new ForbiddenException(
          'You do not have access to this department',
        );
      }
    } else {
      throw new ForbiddenException('Your role cannot access department cycles');
    }

    return this.getCyclesByDepartment(departmentId);
  }

  // ---------------------------------------------------------
  // CHECK IF USER CAN ACCESS CYCLE
  // ---------------------------------------------------------
  async canUserAccessCycle(user: User, cycleId: string): Promise<boolean> {
    const cycle = await this.cycleRepo.findOne({
      where: { id: cycleId },
      relations: [
        'faculties',
        'faculties.dean',
        'departments',
        'departments.hods',
        'departments.employees',
        'departments.employees.user',
      ],
    });

    if (!cycle) {
      return false;
    }

    // Admin and HR always have access
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.ADMIN || user.role?.name === Role.HR) {
      return true;
    }

    // DEAN - check if they're dean of assigned faculty
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.DEAN) {
      return cycle.faculties.some((f) => f.dean?.id === user.id);
    }

    // HOD - check if they're HOD of assigned department
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.HOD) {
      return cycle.departments.some((d) => d.hods?.some((h: any) => h.id === user.id));
    }

    // EMPLOYEE - check if they're in assigned departments
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.EMPLOYEE) {
      return cycle.departments.some((d) =>
        d.employees?.some((emp) => emp.user?.id === user.id),
      );
    }

    return false;
  }

  // ---------------------------------------------------------
  // GET SINGLE APPRAISAL CYCLE
  // ---------------------------------------------------------
  async findOne(id: string) {
    const cycle = await this.cycleRepo.findOne({
      where: { id },
      relations: ['departments', 'departments.hods', 'faculties', 'faculties.dean'],
    });

    if (!cycle) {
      throw new NotFoundException('Appraisal cycle not found');
    }

    return cycle;
  }

  // ---------------------------------------------------------
  // UPDATE APPRAISAL CYCLE (Admin and HR)
  // ---------------------------------------------------------
  async updateCycle(id: string, dto: UpdateAppraisalCycleDto) {
    const cycle = await this.findOne(id);

    if (cycle.status === 'closed') {
      throw new BadRequestException('Cannot update a closed appraisal cycle');
    }

    // IMPORTANT: Never allow status to be changed via update endpoint
    // Status changes MUST go through activateCycle() or closeCycle() methods
    // to ensure proper side effects (notifications, auditing, etc.)
    if (dto.status !== undefined && dto.status !== cycle.status) {
      throw new BadRequestException(
        'Cannot update cycle status directly. Use /activate or /close endpoints instead.',
      );
    }

    if (dto.name !== undefined) cycle.name = dto.name;
    if (dto.startDate !== undefined) cycle.startDate = dto.startDate;
    if (dto.endDate !== undefined) cycle.endDate = dto.endDate;
    if (dto.selfReviewDeadline !== undefined)
      cycle.selfReviewDeadline = dto.selfReviewDeadline;
    if (dto.managerReviewDeadline !== undefined)
      cycle.managerReviewDeadline = dto.managerReviewDeadline;
    if (dto.appealDeadline !== undefined)
      cycle.appealDeadline = dto.appealDeadline;
    if (dto.weights !== undefined) cycle.weights = dto.weights;

    // Update department assignments
    if (dto.departmentIds !== undefined) {
      if (dto.departmentIds.length > 0) {
        const departments = await this.deptRepo.find({
          where: { id: In(dto.departmentIds) },
        });

        if (departments.length !== dto.departmentIds.length) {
          throw new BadRequestException('One or more departments not found');
        }

        cycle.departments = departments;
      } else {
        cycle.departments = [];
      }
    }

    // Update faculty assignments
    if (dto.facultyIds !== undefined) {
      if (dto.facultyIds.length > 0) {
        const faculties = await this.facultyRepo.find({
          where: { id: In(dto.facultyIds) },
        });

        if (faculties.length !== dto.facultyIds.length) {
          throw new BadRequestException('One or more faculties not found');
        }

        cycle.faculties = faculties;
      } else {
        cycle.faculties = [];
      }
    }

    return await this.cycleRepo.save(cycle);
  }

  // ---------------------------------------------------------
  // ACTIVATE APPRAISAL CYCLE (Admin and HR)
  // ---------------------------------------------------------
  async activateCycle(id: string) {
    // Re-fetch the cycle from database to ensure we have the latest state
    // This prevents race conditions where the status might have changed
    // IMPORTANT: Load ALL nested relations (dean, hods, users) for notification sending
    let cycle = await this.cycleRepo.findOne({
      where: { id },
      relations: [
        'departments',
        'departments.hods',
        'departments.employees',
        'departments.employees.user',
        'faculties',
        'faculties.dean',
      ],
    });

    if (!cycle) {
      throw new NotFoundException('Appraisal cycle not found');
    }

    if (cycle.status !== 'draft') {
      throw new BadRequestException(
        `Only draft cycles can be activated. Current status: ${cycle.status}`,
      );
    }

    if (!cycle.startDate || !cycle.endDate) {
      throw new BadRequestException(
        'Start date and end date are required before activation',
      );
    }

    // Update status to active
    cycle.status = 'active';
    cycle.updatedAt = new Date();
    
    // Save the updated cycle
    const savedCycle = await this.cycleRepo.save(cycle);

    console.log(`[activateCycle] Cycle ${id} activated successfully. Status: ${savedCycle.status}`);

    // Re-load cycle with all relations to ensure notifications have complete data
    const cycleWithRelations = await this.cycleRepo.findOne({
      where: { id },
      relations: [
        'departments',
        'departments.hods',
        'departments.employees',
        'departments.employees.user',
        'faculties',
        'faculties.dean',
      ],
    });

    // Send notifications to DEANs, HODs, and EMPLOYEES
    // These are sent AFTER the cycle is saved to ensure consistency
    try {
      console.log(`[activateCycle] Sending activation notifications for cycle ${id}`);
      if (cycleWithRelations) {
        await this.notificationsService.sendCycleActivatedEmails(cycleWithRelations);
      }
      console.log(`[activateCycle] Notifications sent successfully`);
    } catch (error) {
      console.error(
        `[activateCycle] Error sending cycle activation notifications for cycle ${id}:`,
        error,
      );
      // Don't fail the activation - notifications are secondary
    }

    return savedCycle;
  }

  // ---------------------------------------------------------
  // CLOSE APPRAISAL CYCLE (Admin only)
  // ---------------------------------------------------------
  async closeCycle(id: string) {
    // Re-fetch to ensure latest state
    const cycle = await this.cycleRepo.findOne({
      where: { id },
      relations: ['departments', 'faculties'],
    });

    if (!cycle) {
      throw new NotFoundException('Appraisal cycle not found');
    }

    if (cycle.status !== 'active') {
      throw new BadRequestException(
        `Only active cycles can be closed. Current status: ${cycle.status}`,
      );
    }

    cycle.status = 'closed';
    cycle.updatedAt = new Date();
    return await this.cycleRepo.save(cycle);
  }

  // ---------------------------------------------------------
  // DELETE APPRAISAL CYCLE (Admin and HR)
  // ---------------------------------------------------------
  async deleteCycle(id: string) {
    const cycle = await this.findOne(id);

    if (cycle.status === 'active') {
      throw new BadRequestException(
        'Cannot delete an active cycle. Current status: ' + cycle.status,
      );
    }

    // Delete dependent records in correct order (dependents first, then referenced)

    // 1. Delete appeals (references manager_reviews)
    await this.cycleRepo.query(
      `DELETE FROM appeals WHERE "managerReviewId" IN (
        SELECT mr.id FROM manager_reviews mr
        INNER JOIN self_reviews sr ON mr."selfReviewId" = sr.id
        WHERE sr."cycleId" = $1
      )`,
      [id],
    );

    // 2. Delete approvals (references manager_reviews)
    await this.cycleRepo.query(
      `DELETE FROM approvals WHERE "managerReviewId" IN (
        SELECT mr.id FROM manager_reviews mr
        INNER JOIN self_reviews sr ON mr."selfReviewId" = sr.id
        WHERE sr."cycleId" = $1
      )`,
      [id],
    );

    // 3. Delete manager reviews (references self_reviews)
    await this.cycleRepo.query(
      `DELETE FROM manager_reviews WHERE id IN (
        SELECT mr.id FROM manager_reviews mr
        INNER JOIN self_reviews sr ON mr."selfReviewId" = sr.id
        WHERE sr."cycleId" = $1
      )`,
      [id],
    );

    // 4. Delete self-reviews (referenced by manager_reviews)
    await this.cycleRepo.query(
      `DELETE FROM self_reviews WHERE "cycleId" = $1`,
      [id],
    );

    // 5. Delete form templates associated with this cycle
    await this.cycleRepo.query(
      `DELETE FROM form_templates WHERE "cycleId" = $1`,
      [id],
    );

    // 6. Delete objectives associated with this cycle
    await this.cycleRepo.query(`DELETE FROM objectives WHERE "cycleId" = $1`, [
      id,
    ]);

    // Then delete the cycle
    await this.cycleRepo.remove(cycle);
    return {
      message: 'Appraisal cycle and all related data deleted successfully',
    };
  }

  // ---------------------------------------------------------
  // GET ACTIVE CYCLE (for employees and managers)
  // ---------------------------------------------------------
  async getActiveCycle() {
    const cycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
      relations: ['objectives', 'departments'],
    });

    if (!cycle) {
      throw new NotFoundException('No active appraisal cycle found');
    }

    return cycle;
  }

  // ---------------------------------------------------------
  // GET ACTIVE CYCLE FOR USER (with authorization checks)
  // Returns only active cycles visible to the current user based on their role
  // ---------------------------------------------------------
  async getActiveCycleForUser(user: User) {
    // Admin and HR can see any active cycle
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.ADMIN || user.role?.name === Role.HR) {
      return this.getActiveCycle();
    }

    // Debug: Check what active cycles exist
    const allActiveCycles = await this.cycleRepo.find({
      where: { status: 'active' },
      relations: ['departments', 'faculties'],
    });
    console.log(
      `[DEBUG] All active cycles for user ${user.id}:`,
      JSON.stringify(allActiveCycles, null, 2),
    );

    // Build query to find active cycles accessible to this user
    let query = this.cycleRepo
      .createQueryBuilder('cycle')
      .distinct(true)
      .where('cycle.status = :status', { status: 'active' });

    // DEAN - see cycles in their faculties
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (user.role?.name === Role.DEAN) {
      query = query
        .leftJoinAndSelect('cycle.faculties', 'faculties')
        .leftJoinAndSelect('faculties.dean', 'dean')
        .andWhere('dean.id = :userId', { userId: user.id });
    }
    // HOD - see cycles in their departments
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    else if (user.role?.name === Role.HOD) {
      query = query
        .leftJoinAndSelect('cycle.departments', 'departments')
        .leftJoinAndSelect('departments.hods', 'hods')
        .andWhere('hods.id = :userId', { userId: user.id });
    }
    // EMPLOYEE - see cycles in their department
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    else if (user.role?.name === Role.EMPLOYEE) {
      query = query
        .leftJoinAndSelect('cycle.departments', 'departments')
        .leftJoinAndSelect('departments.employees', 'employees')
        .leftJoinAndSelect('employees.user', 'empUser')
        .andWhere('empUser.id = :userId', { userId: user.id });
    }

    query = query
      .leftJoinAndSelect('cycle.objectives', 'objectives')
      .orderBy('cycle.createdAt', 'DESC')
      .take(1);

    const sql = query.getSql();
    console.log(`[DEBUG] Query SQL for user ${user.id}:`, sql);

    const cycles = await query.getMany();
    console.log(
      `[DEBUG] Cycles found for user ${user.id}:`,
      JSON.stringify(cycles, null, 2),
    );

    if (!cycles || cycles.length === 0) {
      throw new NotFoundException(
        'No active appraisal cycle found for your department/faculty',
      );
    }

    return cycles[0];
  }

  // ---------------------------------------------------------
  // CHECK DEADLINE (Professional System - Hard Deadline Enforcement)
  // ---------------------------------------------------------
  // eslint-disable-next-line @typescript-eslint/require-await
  async checkDeadline(
    deadlineDate: Date | string | null,
    deadlineType: string,
  ): Promise<{ isExpired: boolean; daysRemaining: number; message: string }> {
    if (!deadlineDate) {
      return {
        isExpired: false,
        daysRemaining: -1,
        message: 'No deadline set',
      };
    }

    const deadline = new Date(deadlineDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadline.setHours(23, 59, 59, 999);

    const timeDiff = deadline.getTime() - today.getTime();
    const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));

    const isExpired = daysRemaining < 0;

    let message = '';
    if (isExpired) {
      message = `${deadlineType} deadline passed on ${deadline.toLocaleDateString()}. Contact HR or your HOD.`;
    } else if (daysRemaining === 0) {
      message = `${deadlineType} deadline is TODAY! Submit immediately.`;
    } else if (daysRemaining === 1) {
      message = `${deadlineType} deadline is TOMORROW.`;
    } else if (daysRemaining <= 7) {
      message = `${deadlineType} deadline in ${daysRemaining} days.`;
    } else {
      message = `${deadlineType} deadline: ${deadline.toLocaleDateString()}`;
    }

    return {
      isExpired,
      daysRemaining,
      message,
    };
  }

  // ---------------------------------------------------------
  // CHECK CYCLE DEADLINES (return status of all deadlines)
  // ---------------------------------------------------------
  async getCycleDeadlineStatus(cycleId: string) {
    const cycle = await this.cycleRepo.findOne({
      where: { id: cycleId },
    });

    if (!cycle) {
      throw new NotFoundException('Cycle not found');
    }

    const selfReviewStatus = await this.checkDeadline(
      cycle.selfReviewDeadline ?? null,
      'Self-Review',
    );

    const managerReviewStatus = await this.checkDeadline(
      cycle.managerReviewDeadline ?? null,
      'Manager Review',
    );

    const appealStatus = await this.checkDeadline(
      cycle.appealDeadline ?? null,
      'Appeal',
    );

    return {
      cycleId,
      cycleName: cycle.name,
      cycleStatus: cycle.status,
      selfReviewDeadline: {
        date: cycle.selfReviewDeadline,
        ...selfReviewStatus,
      },
      managerReviewDeadline: {
        date: cycle.managerReviewDeadline,
        ...managerReviewStatus,
      },
      appealDeadline: {
        date: cycle.appealDeadline,
        ...appealStatus,
      },
    };
  }
}
