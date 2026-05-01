import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Objective } from './entities/objective.entity';
import { Employee } from '../employees/entities/employee.entity';
import { AppraisalCycle } from '../appraisal-cycles/entities/appraisal-cycle.entity';
import { Department } from '../departments/entities/department.entity';
import { User } from '../users/entities/user.entity';
import { CreateObjectiveDto } from './dto/create-objective.dto';
import { UpdateObjectiveDto } from './dto/update-objective.dto';
import { SubmitObjectiveDto } from './dto/submit-objective.dto';
import {
  ReviewObjectiveDto,
  ObjectiveReviewAction,
} from './dto/review-objective.dto';
import { SubmitObjectivesBulkDto } from './dto/submit-objectives-bulk.dto';
import { Role } from 'src/common/enums/role.enum';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ObjectivesService {
  constructor(
    @InjectRepository(Objective)
    private readonly objectiveRepo: Repository<Objective>,

    @InjectRepository(AppraisalCycle)
    private readonly cycleRepo: Repository<AppraisalCycle>,

    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,

    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    private readonly notificationsService: NotificationsService,
  ) {}

  // ---------------------------------------------------------
  // CREATE OBJECTIVE (HR/Manager/Admin/HOD)
  // ---------------------------------------------------------
  async createObjective(dto: CreateObjectiveDto, createdBy: User) {
    const cycle = await this.cycleRepo.findOne({
      where: { id: dto.cycleId },
    });

    if (!cycle) {
      throw new NotFoundException('Appraisal cycle not found');
    }

    // Determine objective type and approval status based on objectiveType
    const objectiveType = dto.objectiveType || 'department';
    // Department objectives created by HOD are auto-approved
    // Personal objectives need HOD approval
    const approvalStatus = objectiveType === 'personal' ? 'draft' : 'approved';

    let employee: Employee | null = null;
    let department: Department | null = null;

    if (objectiveType === 'personal') {
      // Personal objectives require an employee
      if (!dto.employeeId) {
        throw new BadRequestException(
          'Employee ID is required for personal objectives',
        );
      }

      employee = await this.employeeRepo.findOne({
        where: { id: dto.employeeId },
        relations: ['manager'],
      });

      if (!employee) {
        throw new NotFoundException('Employee not found');
      }
    } else {
      // Department objectives require a department
      if (!dto.departmentId) {
        throw new BadRequestException(
          'Department ID is required for department objectives',
        );
      }

      department = await this.departmentRepo.findOne({
        where: { id: dto.departmentId },
      });

      if (!department) {
        throw new NotFoundException('Department not found');
      }
    }

    const objectiveData: any = {
      cycle,
      createdBy,
      title: dto.title,
      description: dto.description,
      category: dto.category || 'other',
      weight: dto.weight || 1,
      dueDate: dto.dueDate,
      targetValue: dto.targetValue,
      unit: dto.unit,
      status: 'open',
      objectiveType,
      approvalStatus,
      submittedBy: createdBy,
      linkedDepartmentObjectiveIds:
        dto.linkedDepartmentObjectiveIds ?? undefined,
    };

    if (employee) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      objectiveData.employee = employee;
    }

    if (department) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      objectiveData.department = department;
    }

    const objective = this.objectiveRepo.create(objectiveData);

    return await this.objectiveRepo.save(objective);
  }

  // ---------------------------------------------------------
  // GET ALL OBJECTIVES (with filters)
  // ---------------------------------------------------------
  async findAll(filter?: {
    cycleId?: string;
    employeeId?: string;
    status?: string;
    skip?: number;
    take?: number;
  }) {
    const qb = this.objectiveRepo
      .createQueryBuilder('objective')
      .leftJoinAndSelect('objective.cycle', 'cycle')
      .leftJoinAndSelect('objective.employee', 'employee')
      .leftJoinAndSelect('objective.department', 'department')
      .leftJoinAndSelect('objective.createdBy', 'createdBy');

    if (filter?.cycleId) {
      qb.andWhere('objective.cycleId = :cycleId', { cycleId: filter.cycleId });
    }

    if (filter?.employeeId) {
      qb.andWhere('objective.employeeId = :employeeId', {
        employeeId: filter.employeeId,
      });
    }

    if (filter?.status) {
      qb.andWhere('objective.status = :status', { status: filter.status });
    }

    const skip = filter?.skip ?? 0;
    const take = filter?.take ?? 25;

    qb.orderBy('objective.createdAt', 'DESC').skip(skip).take(take);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, skip, take };
  }

  // ---------------------------------------------------------
  // GET SINGLE OBJECTIVE
  // ---------------------------------------------------------
  async findOne(id: string) {
    const objective = await this.objectiveRepo.findOne({
      where: { id },
      relations: [
        'cycle',
        'employee',
        'department',
        'createdBy',
        'kpis',
        'peerReviews',
      ],
    });

    if (!objective) {
      throw new NotFoundException('Objective not found');
    }

    return objective;
  }

  // ---------------------------------------------------------
  // UPDATE OBJECTIVE (Created by user only)
  // ---------------------------------------------------------
  async updateObjective(id: string, dto: UpdateObjectiveDto, requester: User) {
    const objective = await this.findOne(id);

    // Only creator or admin can update
    if (
      objective.createdBy.id !== requester.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      requester.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException(
        'Only the creator or admin can update this objective',
      );
    }

    // 🔒 GOAL LOCKING - Cannot update locked goals (Professional System)
    if (objective.isLocked) {
      throw new ForbiddenException(
        `This goal is locked and cannot be edited. Reason: ${objective.lockedReason}. Contact your HOD if you need to make changes.`,
      );
    }

    if (
      objective.cycle.status !== 'active' &&
      objective.cycle.status !== 'draft'
    ) {
      throw new BadRequestException(
        'Cannot update objectives in a closed cycle',
      );
    }

    if (dto.title !== undefined) objective.title = dto.title;
    if (dto.description !== undefined) objective.description = dto.description;
    if (dto.category !== undefined) objective.category = dto.category;
    if (dto.weight !== undefined) objective.weight = dto.weight;
    if (dto.dueDate !== undefined) objective.dueDate = dto.dueDate;
    if (dto.status !== undefined) objective.status = dto.status;
    if (dto.targetValue !== undefined) objective.targetValue = dto.targetValue;
    if (dto.unit !== undefined) objective.unit = dto.unit;
    if (dto.approvalStatus !== undefined)
      objective.approvalStatus = dto.approvalStatus;

    return await this.objectiveRepo.save(objective);
  }

  // ---------------------------------------------------------
  // DELETE OBJECTIVE (Creator or Admin only)
  // ---------------------------------------------------------
  async deleteObjective(id: string, requester: User) {
    const objective = await this.findOne(id);

    // Only creator or admin can delete
    if (
      objective.createdBy.id !== requester.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      requester.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException(
        'Only the creator or admin can delete this objective',
      );
    }

    if (objective.cycle.status === 'closed') {
      throw new BadRequestException(
        'Cannot delete objectives in a closed cycle',
      );
    }

    await this.objectiveRepo.remove(objective);
    return { message: 'Objective deleted successfully' };
  }

  // ---------------------------------------------------------
  // GET OBJECTIVES BY CYCLE
  // ---------------------------------------------------------
  async getObjectivesByCycle(cycleId: string) {
    return this.findAll({ cycleId });
  }

  // ---------------------------------------------------------
  // GET OBJECTIVES BY EMPLOYEE
  // ---------------------------------------------------------
  async getObjectivesByEmployee(employeeId: string) {
    return this.findAll({ employeeId });
  }

  // ---------------------------------------------------------
  // GET OBJECTIVES FOR CURRENT ACTIVE CYCLE (for GoalsPage - ALL personal + approved dept)
  // ---------------------------------------------------------
  // IMPORTANT: This is used in GoalsPage where employees need to see:
  // - ALL their personal objectives (draft, pending-approval, revision-requested, approved)
  // - ONLY approved department objectives
  // This allows employees to view/edit their unapproved goals and see feedback from HOD
  async getObjectivesForCurrentCycle(employeeId: string) {
    // Get employee to find their department
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['department'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // If employee has no department, only fetch personal objectives (all statuses)
    if (!employee.department) {
      const objectives = await this.objectiveRepo
        .createQueryBuilder('objective')
        .leftJoinAndSelect('objective.cycle', 'cycle')
        .leftJoinAndSelect('objective.employee', 'employee')
        .leftJoinAndSelect('objective.department', 'department')
        .where('objective.employeeId = :employeeId', { employeeId })
        .andWhere('cycle.status = :status', { status: 'active' })
        .andWhere('objective.objectiveType = :type', { type: 'personal' })
        .orderBy('objective.createdAt', 'DESC')
        .getMany();
      return objectives;
    }

    // Fetch objectives with two parts:
    // 1. ALL personal objectives for this employee (any approval status) - so they can see and edit their submissions
    // 2. ONLY approved department objectives for their department
    const objectives = await this.objectiveRepo
      .createQueryBuilder('objective')
      .leftJoinAndSelect('objective.cycle', 'cycle')
      .leftJoinAndSelect('objective.employee', 'employee')
      .leftJoinAndSelect('objective.department', 'department')
      .where('cycle.status = :status', { status: 'active' })
      .andWhere(
        // Personal objectives (any status) OR department objectives (approved only)
        '(objective.employeeId = :employeeId AND objective.objectiveType = :personalType) OR (objective.departmentId = :departmentId AND objective.objectiveType = :deptType AND objective.approvalStatus = :approvalStatus)',
        {
          employeeId,
          personalType: 'personal',
          departmentId: employee.department.id,
          deptType: 'department',
          approvalStatus: 'approved',
        },
      )
      .orderBy('objective.createdAt', 'DESC')
      .getMany();

    return objectives;
  }

  // GET APPROVED OBJECTIVES FOR CURRENT CYCLE (for employee appraisal review - ONLY approved)
  // IMPORTANT: Used in SelfReviewPage - only show objectives that have been APPROVED by HOD
  async getApprovedObjectivesForCurrentCycle(employeeId: string) {
    // Get employee to find their department
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['department'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // If employee has no department, only fetch approved personal objectives
    if (!employee.department) {
      const objectives = await this.objectiveRepo
        .createQueryBuilder('objective')
        .leftJoinAndSelect('objective.cycle', 'cycle')
        .leftJoinAndSelect('objective.employee', 'employee')
        .leftJoinAndSelect('objective.department', 'department')
        .where('objective.employeeId = :employeeId', { employeeId })
        .andWhere('cycle.status = :status', { status: 'active' })
        .andWhere('objective.approvalStatus = :approvalStatus', {
          approvalStatus: 'approved',
        })
        .orderBy('objective.createdAt', 'DESC')
        .getMany();
      return objectives;
    }

    // Fetch ONLY approved objectives (both personal and department)
    // - Personal objectives for this employee with approvalStatus = 'approved'
    // - Department objectives for their department with approvalStatus = 'approved'
    const objectives = await this.objectiveRepo
      .createQueryBuilder('objective')
      .leftJoinAndSelect('objective.cycle', 'cycle')
      .leftJoinAndSelect('objective.employee', 'employee')
      .leftJoinAndSelect('objective.department', 'department')
      .where('cycle.status = :status', { status: 'active' })
      .andWhere('objective.approvalStatus = :approvalStatus', {
        approvalStatus: 'approved',
      })
      .andWhere(
        // Approved personal objectives for this employee OR approved department objectives for their department
        '(objective.employeeId = :employeeId AND objective.objectiveType = :personalType) OR (objective.departmentId = :departmentId AND objective.objectiveType = :deptType)',
        {
          employeeId,
          personalType: 'personal',
          departmentId: employee.department.id,
          deptType: 'department',
        },
      )
      .orderBy('objective.createdAt', 'DESC')
      .getMany();

    return objectives;
  }

  // ---------------------------------------------------------
  // SUBMIT PERSONAL GOAL (Employee submits personal objective)
  // ---------------------------------------------------------
  async submitPersonalGoal(
    dto: SubmitObjectiveDto,
    user: User,
  ): Promise<Objective> {
    // Get employee record for this user
    const employee = await this.employeeRepo.findOne({
      where: { user: { id: user.id } },
      relations: ['department', 'department.hods'],
    });

    if (!employee) {
      throw new NotFoundException('Employee record not found');
    }

    // Check if active cycle exists
    const activeCycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
    });

    if (!activeCycle) {
      throw new BadRequestException('No active appraisal cycle');
    }

    // Create objective with employee as submitter
    const objective = this.objectiveRepo.create({
      title: dto.title,
      description: dto.description,
      category: dto.category,
      weight: dto.weight || 1,
      targetValue: dto.targetValue,
      unit: dto.unit,
      dueDate: dto.dueDate,
      cycle: activeCycle,
      employee,
      createdBy: user,
      submittedBy: user, // 🔑 Employee submitted this
      objectiveType: 'personal', // 🔑 Personal goal
      approvalStatus: 'pending-approval', // 🔑 Waiting for HOD review
      submittedAt: new Date(),
      status: 'open',
      linkedDepartmentObjectiveIds:
        dto.linkedDepartmentObjectiveIds ?? undefined,
    });

    const savedObjective = await this.objectiveRepo.save(objective);

    // 🔔 Notify HODs that employee submitted a goal
    if (employee.department?.hods && employee.department.hods.length > 0) {
      for (const hod of employee.department.hods) {
        await this.notificationsService.notifyObjectiveCreated(
          hod,
          savedObjective.title,
        );
      }
    }

    return savedObjective;
  }

  // ---------------------------------------------------------
  // SUBMIT MULTIPLE PERSONAL GOALS AT ONCE (Bulk submission)
  // ---------------------------------------------------------
  async submitPersonalGoalsBulk(
    dto: SubmitObjectivesBulkDto,
    user: User,
  ): Promise<Objective[]> {
    // Get employee record for this user
    const employee = await this.employeeRepo.findOne({
      where: { user: { id: user.id } },
      relations: ['department', 'department.hods'],
    });

    if (!employee) {
      throw new NotFoundException('Employee record not found');
    }

    // Check if active cycle exists
    const activeCycle = await this.cycleRepo.findOne({
      where: { status: 'active' },
    });

    if (!activeCycle) {
      throw new BadRequestException('No active appraisal cycle');
    }

    // Validate that at least one objective is provided
    if (!dto.objectives || dto.objectives.length === 0) {
      throw new BadRequestException(
        'Please provide at least one objective to submit',
      );
    }

    if (dto.objectives.length > 10) {
      throw new BadRequestException(
        'You can submit a maximum of 10 objectives at once',
      );
    }

    // Create all objectives
    const savedObjectives: Objective[] = [];

    for (const objDto of dto.objectives) {
      const objective = this.objectiveRepo.create({
        title: objDto.title,
        description: objDto.description,
        category: objDto.category,
        weight: objDto.weight || 1,
        targetValue: objDto.targetValue,
        unit: objDto.unit,
        dueDate: objDto.dueDate,
        cycle: activeCycle,
        employee,
        createdBy: user,
        submittedBy: user, // 🔑 Employee submitted this
        objectiveType: 'personal', // 🔑 Personal goal
        approvalStatus: 'pending-approval', // 🔑 Waiting for HOD review
        submittedAt: new Date(),
        status: 'open',
        linkedDepartmentObjectiveIds:
          objDto.linkedDepartmentObjectiveIds ?? undefined,
      });

      const savedObjective = await this.objectiveRepo.save(objective);
      savedObjectives.push(savedObjective);
    }

    // 🔔 Notify HODs that employee submitted goals (one notification for each HOD)
    if (employee.department?.hods && employee.department.hods.length > 0) {
      for (const hod of employee.department.hods) {
        await this.notificationsService.notifyObjectiveCreated(
          hod,
          `${dto.objectives.length} objectives submitted by ${employee.firstName} ${employee.lastName}`,
        );
      }
    }

    return savedObjectives;
  }

  // ---------------------------------------------------------
  // REVIEW EMPLOYEE GOAL (HOD approves or requests revision)
  // ---------------------------------------------------------
  async reviewEmployeeGoal(
    objectiveId: string,
    dto: ReviewObjectiveDto,
    hodUser: User,
  ): Promise<Objective> {
    const objective = await this.objectiveRepo.findOne({
      where: { id: objectiveId },
      relations: [
        'employee',
        'employee.department',
        'employee.department.hods',
        'employee.user',
      ],
    });

    if (!objective) {
      throw new NotFoundException('Objective not found');
    }

    // Verify HOD is reviewing their own department's employee
    const isDepartmentHod = objective.employee?.department?.hods?.some(
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (h: any) => h.id === hodUser.id,
    );
    if (!isDepartmentHod) {
      throw new ForbiddenException(
        'You can only review objectives for your department',
      );
    }

    const employeeUser = objective.employee?.user;

    if (dto.action === ObjectiveReviewAction.APPROVE) {
      console.log(
        '✅ [reviewEmployeeGoal] APPROVING objective:',
        objective.id,
        'Title:',
        objective.title,
      );
      objective.approvalStatus = 'approved';
      objective.approvedBy = hodUser;
      objective.approvedAt = new Date();

      // 🔒 GOAL LOCKING - Professional System Feature
      objective.isLocked = true;
      objective.lockedAt = new Date();
      objective.lockedBy = hodUser;
      objective.lockedReason = `Approved by HOD on ${new Date().toLocaleDateString()}. Goal is now immutable for evaluation.`;

      const savedObjective = await this.objectiveRepo.save(objective);

      console.log(
        '✅ [reviewEmployeeGoal] SAVED objective with approvalStatus:',
        savedObjective.approvalStatus,
      );

      // 🔔 Notify employee that their goal was approved and locked
      if (employeeUser) {
        await this.notificationsService.notifyGoalApproved(
          employeeUser,
          savedObjective.title,
        );
      }

      return savedObjective;
    } else if (dto.action === ObjectiveReviewAction.REQUEST_REVISION) {
      console.log(
        '↩️ [reviewEmployeeGoal] REQUESTING REVISION for objective:',
        objective.id,
        'Title:',
        objective.title,
      );
      if (!dto.comment) {
        throw new BadRequestException('Comment required for revision request');
      }
      objective.approvalStatus = 'revision-requested';
      objective.approvalComment = dto.comment;
      // 🔒 NOT locked - goal can still be edited during revision request phase

      const savedObjective = await this.objectiveRepo.save(objective);

      console.log(
        '↩️ [reviewEmployeeGoal] SAVED objective with approvalStatus:',
        savedObjective.approvalStatus,
      );

      // 🔔 Notify employee that their goal was rejected/needs revision
      if (employeeUser) {
        await this.notificationsService.notifyGoalRejected(
          employeeUser,
          savedObjective.title,
          dto.comment,
        );
      }

      return savedObjective;
    }

    return await this.objectiveRepo.save(objective);
  }

  // ---------------------------------------------------------
  // GET PENDING GOALS FOR HOD TO REVIEW
  // ---------------------------------------------------------
  async getPendingReviewForHOD(hodUserId: string): Promise<Objective[]> {
    // Find ALL departments where hodUserId is the HOD (HOD can manage multiple departments!)
    const departments = await this.departmentRepo.find({
      where: { hods: { id: hodUserId } },
    });

    if (departments.length === 0) {
      throw new ForbiddenException('HOD not assigned to any department');
    }

    const departmentIds = departments.map((d) => d.id);

    return await this.objectiveRepo
      .createQueryBuilder('objective')
      .innerJoinAndSelect('objective.employee', 'employee')
      .leftJoinAndSelect('employee.user', 'user')
      .leftJoinAndSelect('employee.department', 'department')
      .leftJoinAndSelect('objective.submittedBy', 'submittedBy')
      .where('employee.departmentId IN (:...departmentIds)', { departmentIds })
      .andWhere('objective.approvalStatus = :status', {
        status: 'pending-approval',
      })
      .andWhere('objective.objectiveType = :objectiveType', {
        objectiveType: 'personal',
      })
      .orderBy('objective.createdAt', 'DESC')
      .getMany();
  }

  // ---------------------------------------------------------
  // GET PENDING GOALS FOR HOD TO REVIEW (with pagination and filters)
  // ---------------------------------------------------------
  async getPendingReviewForHODWithPagination(
    hodUserId: string,
    filter?: {
      skip?: number;
      take?: number;
      employeeId?: string;
    },
  ): Promise<{ data: Objective[]; total: number; skip: number; take: number }> {
    console.log(
      '🔍 [getPendingReviewForHODWithPagination] HOD User ID:',
      hodUserId,
    );

    // Find ALL departments where hodUserId is the HOD (HOD can manage multiple departments!)
    const departments = await this.departmentRepo.find({
      where: { hods: { id: hodUserId } },
      relations: ['hods'],
    });

    console.log(
      '🔍 [getPendingReviewForHODWithPagination] Departments found:',
      departments.length,
    );
    console.log(
      '🔍 [getPendingReviewForHODWithPagination] Department IDs:',
      departments.map((d) => d.id),
    );

    if (departments.length === 0) {
      console.log(
        '❌ [getPendingReviewForHODWithPagination] HOD not assigned to any department',
      );
      throw new ForbiddenException('HOD not assigned to any department');
    }

    // Get all department IDs that this HOD manages
    const departmentIds = departments.map((d) => d.id);

    const qb = this.objectiveRepo
      .createQueryBuilder('objective')
      .innerJoinAndSelect('objective.employee', 'employee')
      .leftJoinAndSelect('employee.user', 'user')
      .leftJoinAndSelect('employee.department', 'department')
      .leftJoinAndSelect('objective.submittedBy', 'submittedBy')
      .where('employee.departmentId IN (:...departmentIds)', { departmentIds })
      .andWhere('objective.approvalStatus = :status', {
        status: 'pending-approval',
      })
      .andWhere('objective.objectiveType = :objectiveType', {
        objectiveType: 'personal',
      });

    console.log('🔍 [getPendingReviewForHODWithPagination] Query filters:');
    console.log('  - Department IDs:', departmentIds);
    console.log('  - Approval Status: pending-approval');
    console.log('  - Objective Type: personal');

    // Filter by employee if provided
    if (filter?.employeeId) {
      qb.andWhere('employee.id = :employeeId', {
        employeeId: filter.employeeId,
      });
      console.log('  - Employee ID:', filter.employeeId);
    }

    qb.orderBy('objective.createdAt', 'DESC');

    const skip = filter?.skip ?? 0;
    const take = filter?.take ?? 25;

    qb.skip(skip).take(take);

    const [data, total] = await qb.getManyAndCount();

    console.log(
      '🔍 [getPendingReviewForHODWithPagination] Results: total =',
      total,
      ', returned =',
      data.length,
    );
    if (data.length === 0 && total === 0) {
      // Debug: let's check ALL objectives in the system
      const allObjectives = await this.objectiveRepo.find({
        relations: ['employee', 'employee.department'],
      });
      console.log(
        '❌ [getPendingReviewForHODWithPagination] No pending objectives found. Debug info:',
      );
      console.log('  - Total objectives in system:', allObjectives.length);
      allObjectives.forEach((obj, idx) => {
        console.log(
          `  [${idx}] ID: ${obj.id}, Type: ${obj.objectiveType}, Status: ${obj.approvalStatus}, DeptId: ${obj.employee?.department?.id}`,
        );
      });
    }

    return { data, total, skip, take };
  }

  // ---------------------------------------------------------
  // GET APPROVED OBJECTIVES FOR HOD (WITH PAGINATION)
  // ---------------------------------------------------------
  async getApprovedReviewForHODWithPagination(
    hodUserId: string,
    options: { skip?: number; take?: number; employeeId?: string } = {},
  ): Promise<{ data: Objective[]; total: number; skip: number; take: number }> {
    const { skip = 0, take = 25, employeeId } = options;

    console.log(
      '🔍 [getApprovedReviewForHODWithPagination] HOD User ID:',
      hodUserId,
    );

    // Find ALL departments where hodUserId is the HOD (same as pending query)
    const departments = await this.departmentRepo.find({
      where: { hods: { id: hodUserId } },
      relations: ['hods'],
    });

    console.log(
      '🔍 [getApprovedReviewForHODWithPagination] Departments found:',
      departments.length,
    );
    console.log(
      '🔍 [getApprovedReviewForHODWithPagination] Department IDs:',
      departments.map((d) => d.id),
    );

    if (departments.length === 0) {
      console.log(
        '❌ [getApprovedReviewForHODWithPagination] HOD not assigned to any department',
      );
      return { data: [], total: 0, skip, take };
    }

    const departmentIds = departments.map((d) => d.id);

    // Build query for APPROVED objectives
    const query = this.objectiveRepo
      .createQueryBuilder('objective')
      .leftJoinAndSelect('objective.employee', 'employee')
      .leftJoinAndSelect('employee.department', 'department')
      .leftJoinAndSelect('objective.cycle', 'cycle')
      .where('objective.objectiveType = :type', { type: 'personal' })
      .andWhere('objective.approvalStatus = :status', { status: 'approved' })
      .andWhere('department.id IN (:...departmentIds)', { departmentIds });

    console.log('🔍 [getApprovedReviewForHODWithPagination] Query filters:');
    console.log('  - Department IDs:', departmentIds);
    console.log('  - Approval Status: approved');
    console.log('  - Objective Type: personal');

    if (employeeId) {
      query.andWhere('employee.id = :employeeId', { employeeId });
      console.log('  - Employee ID:', employeeId);
    }

    const [data, total] = await query
      .skip(skip)
      .take(take)
      .orderBy('objective.createdAt', 'DESC')
      .getManyAndCount();

    console.log(
      '🔍 [getApprovedReviewForHODWithPagination] Results: total =',
      total,
      ', returned =',
      data.length,
    );

    return { data, total, skip, take };
  }

  // ---------------------------------------------------------
  // GET REVISION-REQUESTED OBJECTIVES FOR HOD (WITH PAGINATION)
  // ---------------------------------------------------------
  async getRevisionRequestedReviewForHODWithPagination(
    hodUserId: string,
    options: { skip?: number; take?: number; employeeId?: string } = {},
  ): Promise<{ data: Objective[]; total: number; skip: number; take: number }> {
    const { skip = 0, take = 25, employeeId } = options;

    console.log(
      '🔍 [getRevisionRequestedReviewForHODWithPagination] HOD User ID:',
      hodUserId,
    );

    // Find ALL departments where hodUserId is the HOD (same as pending query)
    const departments = await this.departmentRepo.find({
      where: { hods: { id: hodUserId } },
      relations: ['hods'],
    });

    console.log(
      '🔍 [getRevisionRequestedReviewForHODWithPagination] Departments found:',
      departments.length,
    );
    console.log(
      '🔍 [getRevisionRequestedReviewForHODWithPagination] Department IDs:',
      departments.map((d) => d.id),
    );

    if (departments.length === 0) {
      console.log(
        '❌ [getRevisionRequestedReviewForHODWithPagination] HOD not assigned to any department',
      );
      return { data: [], total: 0, skip, take };
    }

    const departmentIds = departments.map((d) => d.id);

    // Build query for REVISION-REQUESTED objectives
    const query = this.objectiveRepo
      .createQueryBuilder('objective')
      .leftJoinAndSelect('objective.employee', 'employee')
      .leftJoinAndSelect('employee.department', 'department')
      .leftJoinAndSelect('objective.cycle', 'cycle')
      .where('objective.objectiveType = :type', { type: 'personal' })
      .andWhere('objective.approvalStatus = :status', {
        status: 'revision-requested',
      })
      .andWhere('department.id IN (:...departmentIds)', { departmentIds });

    console.log(
      '🔍 [getRevisionRequestedReviewForHODWithPagination] Query filters:',
    );
    console.log('  - Department IDs:', departmentIds);
    console.log('  - Approval Status: revision-requested');
    console.log('  - Objective Type: personal');

    if (employeeId) {
      query.andWhere('employee.id = :employeeId', { employeeId });
      console.log('  - Employee ID:', employeeId);
    }

    const [data, total] = await query
      .skip(skip)
      .take(take)
      .orderBy('objective.createdAt', 'DESC')
      .getManyAndCount();

    console.log(
      '🔍 [getRevisionRequestedReviewForHODWithPagination] Results: total =',
      total,
      ', returned =',
      data.length,
    );

    return { data, total, skip, take };
  }

  // ---------------------------------------------------------
  // GET APPROVED GOALS BY CYCLE
  // ---------------------------------------------------------
  async getApprovedGoals(
    cycleId: string,
    employeeId?: string,
  ): Promise<Objective[]> {
    const query = this.objectiveRepo
      .createQueryBuilder('objective')
      .where('objective.approvalStatus = :status', { status: 'approved' })
      .andWhere('objective.cycleId = :cycleId', { cycleId })
      .leftJoinAndSelect('objective.employee', 'employee')
      .leftJoinAndSelect('objective.cycle', 'cycle');

    if (employeeId) {
      query.andWhere('employee.id = :employeeId', { employeeId });
    }

    return await query.getMany();
  }

  // ---------------------------------------------------------
  // GET GOALS WITH REVISION REQUEST
  // ---------------------------------------------------------
  async getRevisionRequestedGoals(
    employeeUserId: string,
  ): Promise<Objective[]> {
    return await this.objectiveRepo.find({
      where: {
        submittedBy: { id: employeeUserId },
        approvalStatus: 'revision-requested',
      },
      relations: ['employee', 'approvedBy'],
      order: { updatedAt: 'DESC' },
    });
  }
}
