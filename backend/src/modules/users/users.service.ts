import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './entities/user.entity';
import { Employee } from '../employees/entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { Notification } from '../notifications/entities/notification.entity';
import { ManagerReview } from '../reviews/entities/manager-review.entity';
import { Objective } from '../objectives/entities/objective.entity';
import { DeanReview } from '../reviews/entities/dean-review.entity';
import { PeerReview } from '../reviews/entities/peer-review.entity';
import { SelfReview } from '../reviews/entities/self-review.entity';
import { Faculty } from '../faculties/entities/faculty.entity';
import { Attachment } from '../attachments/entities/attachment.entity';
import { AuditLog } from '../audit/entities/audit-log.entity';
import { Approval } from '../approvals/entities/approval.entity';
import { Appeal } from '../appeals/entities/appeal.entity';
import { MidCycleCheckin } from '../checkins/entities/mid-cycle-checkin.entity';

import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,

    @InjectRepository(Employee)
    private readonly empRepo: Repository<Employee>,

    @InjectRepository(Department)
    private readonly deptRepo: Repository<Department>,

    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,

    @InjectRepository(ManagerReview)
    private readonly managerReviewRepo: Repository<ManagerReview>,

    @InjectRepository(Objective)
    private readonly objectiveRepo: Repository<Objective>,

    @InjectRepository(DeanReview)
    private readonly deanReviewRepo: Repository<DeanReview>,

    @InjectRepository(PeerReview)
    private readonly peerReviewRepo: Repository<PeerReview>,

    @InjectRepository(Faculty)
    private readonly facultyRepo: Repository<Faculty>,

    @InjectRepository(Attachment)
    private readonly attachmentRepo: Repository<Attachment>,

    @InjectRepository(AuditLog)
    private readonly auditLogRepo: Repository<AuditLog>,

    @InjectRepository(Approval)
    private readonly approvalRepo: Repository<Approval>,

    @InjectRepository(Appeal)
    private readonly appealRepo: Repository<Appeal>,

    @InjectRepository(SelfReview)
    private readonly selfReviewRepo: Repository<SelfReview>,

    @InjectRepository(MidCycleCheckin)
    private readonly midCycleCheckinRepo: Repository<MidCycleCheckin>,
  ) {}

  // FINDERS --------------------------------------------------------

  async findById(id: string): Promise<User | null> {
    return this.usersRepo.findOne({
      where: { id },
      relations: ['role', 'employee', 'employee.department'],
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepo.findOne({
      where: { email },
      relations: ['role', 'employee', 'employee.department'],
    });
  }

  // CREATE (Admin only) --------------------------------------------------------

  async createUser(partial: Partial<User>): Promise<User> {
    if (!partial.email) throw new ConflictException('Email is required');

    const exists = await this.findByEmail(partial.email);
    if (exists) throw new ConflictException('Email already exists');

    const entity = this.usersRepo.create(partial);
    return this.usersRepo.save(entity);
  }

  // USER PROFILE UPDATE --------------------------------------------------------

  async updateUser(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');

    if (dto.firstName !== undefined) user.firstName = dto.firstName;
    if (dto.lastName !== undefined) user.lastName = dto.lastName;
    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.profilePhotoUrl !== undefined)
      user.profilePhotoUrl = dto.profilePhotoUrl;

    return this.usersRepo.save(user);
  }

  // ADMIN UPDATE --------------------------------------------------------

  async adminUpdateUser(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');

    if (dto.firstName !== undefined) user.firstName = dto.firstName;
    if (dto.lastName !== undefined) user.lastName = dto.lastName;
    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.profilePhotoUrl !== undefined)
      user.profilePhotoUrl = dto.profilePhotoUrl;

    return this.usersRepo.save(user);
  }

  // MANAGER ACCESS CHECK --------------------------------------------------------

  async findEmployeeByUserId(userId: string): Promise<Employee | null> {
    return this.empRepo.findOne({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      where: { user: { id: userId } } as any,
      relations: ['department', 'manager', 'user'],
    });
  }

  // LIST USERS (with full filtering + RBAC) -------------------------------------

  async listUsers(
    filter: {
      search?: string;
      skip?: number;
      take?: number;
      departmentId?: string;
      role?: string;
    },
    requester: { id: string; role: Role },
  ) {
    const qb = this.usersRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.employee', 'employee')
      .leftJoinAndSelect('employee.department', 'department');

    // Manager: only see employees they manage
    if (requester.role === Role.VICE_CHANCELLOR) {
      const employees = await this.empRepo.find({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        where: { manager: { id: requester.id } } as any,
        relations: ['user', 'department'],
      });

      const ids = employees.map((e) => e.user?.id).filter(Boolean);

      if (ids.length === 0) return { items: [], total: 0 };

      qb.where('user.id IN (:...ids)', { ids });
    }

    // Admin / HR filters
    if (filter.role && requester.role === Role.ADMIN) {
      qb.andWhere('role.name = :r', { r: filter.role });
    }

    if (filter.departmentId) {
      qb.andWhere(
        'user.id IN ' +
          qb
            .subQuery()
            .select('emp.userId')
            .from(Employee, 'emp')
            .where('emp.departmentId = :dept', { dept: filter.departmentId })
            .getQuery(),
      );
    }

    if (filter.search) {
      qb.andWhere(
        '(user.firstName ILIKE :s OR user.lastName ILIKE :s OR user.email ILIKE :s)',
        { s: `%${filter.search}%` },
      );
    }

    qb.skip(filter.skip ?? 0).take(filter.take ?? 25);

    const [items, total] = await qb.getManyAndCount();
    // Ensure the serialization includes department in employee object
    return {
      items: items.map((item) => ({
        ...item,
        employee: item.employee
          ? {
              ...item.employee,
              department: item.employee.department,
            }
          : undefined,
      })),
      total,
    };
  }

  // DELETE USER (Admin only) --------------------------------------------------------

  async deleteUser(id: string) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');

    // Delete audit logs FIRST (they reference the user as actor via foreign key)
    // This ensures the user can be deleted without FK constraint violations
    await this.auditLogRepo.delete({ actor: { id } });

    // Delete user-specific data that should be removed
    await this.notificationRepo.delete({ user: { id } });

    // Delete manager reviews where this user is the manager (non-nullable foreign key)
    await this.managerReviewRepo.delete({ manager: { id } });

    // Delete manager reviews where this user is the dean reviewer (nullable foreign key)
    await this.managerReviewRepo.delete({ deanReviewedBy: { id } });

    // Nullify nullable foreign key references using raw SQL to set column values to null
    await this.managerReviewRepo.query(
      'UPDATE manager_reviews SET "submittedById" = NULL WHERE "submittedById" = $1',
      [id],
    );

    // Delete objectives where this user is the creator (createdBy is NOT nullable)
    await this.objectiveRepo.delete({ createdBy: { id } });

    // Update objectives with nullable user references
    await this.objectiveRepo.query(
      'UPDATE objectives SET "submittedById" = NULL WHERE "submittedById" = $1',
      [id],
    );

    await this.objectiveRepo.query(
      'UPDATE objectives SET "approvedById" = NULL WHERE "approvedById" = $1',
      [id],
    );

    // Delete peer reviews where this user is the reviewer (reviewer is NOT nullable)
    await this.peerReviewRepo.delete({ reviewer: { id } });

    await this.facultyRepo.query(
      'UPDATE faculties SET "deanId" = NULL WHERE "deanId" = $1',
      [id],
    );

    await this.attachmentRepo.query(
      'UPDATE attachments SET "uploadedById" = NULL WHERE "uploadedById" = $1',
      [id],
    );

    await this.empRepo.query(
      'UPDATE employees SET "managerId" = NULL WHERE "managerId" = $1',
      [id],
    );

    await this.empRepo.query(
      'UPDATE employees SET "createdById" = NULL WHERE "createdById" = $1',
      [id],
    );

    // Before deleting employee, handle all records that reference the employee
    // Get the employee record associated with this user
    const employee = await this.empRepo.findOne({
      where: { user: { id } },
    });

    if (employee) {
      // Delete self_reviews (has NON-NULLABLE foreign key to employees)
      await this.selfReviewRepo.delete({ employee: { id: employee.id } });

      // Delete mid_cycle_checkins (has NON-NULLABLE foreign key to employees)
      await this.midCycleCheckinRepo.delete({ employee: { id: employee.id } });

      // Nullify employee reference in objectives (NULLABLE foreign key)
      await this.objectiveRepo.query(
        'UPDATE objectives SET "employeeId" = NULL WHERE "employeeId" = $1',
        [employee.id],
      );

      // Nullify employee reference in manager_reviews (NULLABLE foreign key)
      await this.managerReviewRepo.query(
        'UPDATE manager_reviews SET "employeeId" = NULL WHERE "employeeId" = $1',
        [employee.id],
      );
    }

    // Remove HOD from all departments (using the join table)
    await this.deptRepo.query(
      'DELETE FROM department_hods WHERE "userId" = $1',
      [id],
    );

    await this.deptRepo.query(
      'UPDATE departments SET "managerId" = NULL WHERE "managerId" = $1',
      [id],
    );

    await this.approvalRepo.query(
      'UPDATE approvals SET "approvedById" = NULL WHERE "approvedById" = $1',
      [id],
    );

    // Note: Appeal.submittedBy is NOT nullable, so we skip setting it to null
    // Appeal used to have decidedById, but schema now uses hodFeedbackById, deanDecidedById, hodAgreedById
    await this.appealRepo.query(
      'UPDATE appeals SET "hodFeedbackById" = NULL WHERE "hodFeedbackById" = $1',
      [id],
    );
    await this.appealRepo.query(
      'UPDATE appeals SET "deanDecidedById" = NULL WHERE "deanDecidedById" = $1',
      [id],
    );
    await this.appealRepo.query(
      'UPDATE appeals SET "hodAgreedById" = NULL WHERE "hodAgreedById" = $1',
      [id],
    );

    // Delete the employee record if it exists (linked via OneToOne relation)
    await this.empRepo.delete({ user: { id } });

    // Finally delete the user
    await this.usersRepo.delete({ id });
    return { message: 'User deleted successfully' };
  }

  // HELPER METHODS FOR ADMIN DASHBOARD --------------------------------

  async getAllUsers() {
    return this.usersRepo.find({
      relations: ['role'],
    });
  }

  getUsersQuery() {
    return this.usersRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role');
  }

  async getRecentUsers(limit: number = 10) {
    return this.usersRepo.find({
      order: { createdAt: 'DESC' },
      take: limit,
      relations: ['role'],
    });
  }
}
