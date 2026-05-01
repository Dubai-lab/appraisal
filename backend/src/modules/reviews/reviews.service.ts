import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SelfReview } from './entities/self-review.entity';
import { ManagerReview } from './entities/manager-review.entity';
import { PeerReview } from './entities/peer-review.entity';
import { Employee } from '../employees/entities/employee.entity';
import { Objective } from '../objectives/entities/objective.entity';
import { User } from '../users/entities/user.entity';
import { Appeal } from '../appeals/entities/appeal.entity';
import { Faculty } from '../faculties/entities/faculty.entity';
import { Department } from '../departments/entities/department.entity';
import { CreateSelfReviewDto } from './dto/create-self-review.dto';
import {
  CreateManagerReviewDto,
  CreatePeerReviewDto,
} from './dto/create-review.dto';
import { Role } from 'src/common/enums/role.enum';
import { AppraisalCyclesService } from '../appraisal-cycles/appraisal-cycles.service';
import { NotificationsService } from '../notifications/notifications.service';
import { FormTemplatesService } from '../form-templates/form-templates.service';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(SelfReview)
    private readonly selfReviewRepo: Repository<SelfReview>,

    @InjectRepository(ManagerReview)
    private readonly managerReviewRepo: Repository<ManagerReview>,

    @InjectRepository(PeerReview)
    private readonly peerReviewRepo: Repository<PeerReview>,

    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,

    @InjectRepository(Objective)
    private readonly objectiveRepo: Repository<Objective>,

    @InjectRepository(Appeal)
    private readonly appealRepo: Repository<Appeal>,

    @InjectRepository(Faculty)
    private readonly facultyRepo: Repository<Faculty>,

    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    private readonly cyclesService: AppraisalCyclesService,
    private readonly notificationsService: NotificationsService,
    private readonly formTemplatesService: FormTemplatesService,
  ) {}

  // ---------------------------------------------------------
  // SELF REVIEW OPERATIONS
  // ---------------------------------------------------------

  async createSelfReview(dto: CreateSelfReviewDto, reviewer: User) {
    const employee = await this.employeeRepo.findOne({
      where: { id: dto.employeeId },
      relations: ['user'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Only employee themselves or admin can submit self-review
    if (
      employee.user?.id !== reviewer.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      reviewer.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException(
        'You can only submit a self-review for yourself',
      );
    }

    // Check if self-review already exists for this cycle
    const existing = await this.selfReviewRepo.findOne({
      where: {
        employee: { id: dto.employeeId },
        cycleId: dto.cycleId,
      },
    });

    if (existing) {
      throw new BadRequestException(
        'Self-review already submitted for this cycle',
      );
    }

    // Determine if this is a draft or submission
    const isDraft = !dto.status || dto.status === 'draft';

    const selfReview = this.selfReviewRepo.create({
      employee,
      cycleId: dto.cycleId,
      narrative: dto.narrative,
      achievements: dto.achievements,
      challenges: dto.challenges,
      trainingRequests: dto.trainingRequests,
      evidenceIds: dto.evidenceIds,
      // 📋 Store all approved objectives (department + personal) for this review
      objectiveIds: dto.objectiveIds || [],
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      formResponses: dto.formResponses,
      status: isDraft ? 'draft' : 'submitted',
      submittedAt: isDraft ? undefined : new Date(),
    });

    return await this.selfReviewRepo.save(selfReview);
  }

  async getSelfReview(employeeId: string) {
    // Get the active cycle first
    let activeCycle;
    try {
      activeCycle = await this.cyclesService.getActiveCycle();
    } catch {
      // If no active cycle, just return null without throwing
      return null;
    }

    const review = await this.selfReviewRepo.findOne({
      where: {
        employee: { id: employeeId },
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        cycleId: activeCycle.id,
      },
      relations: ['employee'],
    });

    return review || null;
  }

  async getSelfReviewsByEmployee(employeeId: string) {
    return await this.selfReviewRepo.find({
      where: { employee: { id: employeeId } },
      relations: ['employee'],
    });
  }

  async getSelfReviewsByDepartment(departmentId: string, cycleId?: string) {
    const where: any = {
      employee: { department: { id: departmentId } },
      status: 'submitted', // Only show submitted reviews to HOD, not drafts
    };

    // If cycleId is provided, filter by active cycle
    if (cycleId) {
      where.cycleId = cycleId;
    }

    return await this.selfReviewRepo.find({
      where,
      relations: ['employee'],
    });
  }

  async updateSelfReview(
    employeeId: string,
    updates: Partial<CreateSelfReviewDto>,
    updatedBy: User,
  ) {
    const review = await this.getSelfReview(employeeId);

    if (!review) {
      throw new NotFoundException('Self-review not found for employee');
    }

    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['user'],
    });

    // Only employee or admin can update
    if (
      employee?.user?.id !== updatedBy.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      updatedBy.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException('Cannot update other users self-review');
    }

    if (updates.narrative !== undefined) review.narrative = updates.narrative;
    if (updates.achievements !== undefined)
      review.achievements = updates.achievements;
    if (updates.challenges !== undefined)
      review.challenges = updates.challenges;
    if (updates.trainingRequests !== undefined)
      review.trainingRequests = updates.trainingRequests;
    if (updates.evidenceIds !== undefined)
      review.evidenceIds = updates.evidenceIds;
    if (updates.objectiveIds !== undefined)
      review.objectiveIds = updates.objectiveIds;
    if (updates.formResponses !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      review.formResponses = updates.formResponses;
    }

    return await this.selfReviewRepo.save(review);
  }

  async submitSelfReviewDraft(employeeId: string, submittedBy: User) {
    const review = await this.getSelfReview(employeeId);

    if (!review) {
      throw new NotFoundException('Self-review not found for employee');
    }

    // Only employee or admin can submit
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['user', 'department', 'department.hods'],
    });

    if (
      employee?.user?.id !== submittedBy.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      submittedBy.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException('Cannot submit other users self-review');
    }

    // Can only submit if currently in draft status
    if (review.status !== 'draft') {
      throw new BadRequestException(
        `Cannot submit self-review with status: ${review.status}`,
      );
    }

    review.status = 'submitted';
    review.submittedAt = new Date();

    const savedReview = await this.selfReviewRepo.save(review);

    // 🔔 Notify HODs that employee submitted self-review
    if (employee?.department?.hods && employee.department.hods.length > 0) {
      const employeeName = `${employee.firstName} ${employee.lastName}`;
      for (const hod of employee.department.hods) {
        await this.notificationsService.notifySelfReviewSubmitted(
          hod,
          employeeName,
        );
      }
    }

    return savedReview;
  }

  // ---------------------------------------------------------
  // MANAGER REVIEW OPERATIONS
  // ---------------------------------------------------------

  async createManagerReview(dto: CreateManagerReviewDto, manager: User) {
    const selfReview = await this.selfReviewRepo.findOne({
      where: { id: dto.selfReviewId },
      relations: [
        'employee',
        'employee.manager',
        'employee.department',
        'employee.department.hods',
      ],
    });

    if (!selfReview) {
      throw new NotFoundException('Self-review not found');
    }

    // Check authorization: only direct manager, HOD of the department, or admin can submit review
    const isDirectManager = selfReview.employee.manager?.id === manager.id;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    const isAdmin = manager.role?.name === Role.ADMIN;
    const isHodOfDepartment =
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      manager.role?.name === Role.HOD &&
      selfReview.employee.department?.hods?.some(
        (h: any) => h.id === manager.id,
      );

    if (!isDirectManager && !isAdmin && !isHodOfDepartment) {
      throw new ForbiddenException(
        'Only the assigned manager, HOD, or admin can submit a review',
      );
    }

    // Check if review already exists for this self-review
    const existing = await this.managerReviewRepo.findOne({
      where: { selfReview: { id: dto.selfReviewId } },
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
      submittedBy: manager, // Track who submitted this review (HOD or direct manager)
      rating: dto.rating,
      comments: dto.comments,
      recommendation: dto.recommendation,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      strengths: dto.strengths,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      developmentAreas: dto.areasForImprovement,
      submittedAt: new Date(),
      // ✅ Set initial dean review status to pending
      deanReviewStatus: 'pending-dean-review',
    });

    return await this.managerReviewRepo.save(review);
  }

  async getManagerReview(selfReviewId: string) {
    const review = await this.managerReviewRepo.findOne({
      where: { selfReview: { id: selfReviewId } },
      relations: ['selfReview', 'manager'],
    });

    if (!review) {
      throw new NotFoundException('Manager review not found');
    }

    return review;
  }

  async getManagerReviewsByEmployee(employeeId: string) {
    // Only return reviews that are approved (both HOD and Dean agreed)
    // Reviews should not be visible to employee until final approval
    return await this.managerReviewRepo.find({
      where: {
        employee: { id: employeeId },
        // Only show finalized reviews (both dean and HOD agreed)
        agreementStatus: 'hod-agreed',
      },
      relations: ['selfReview', 'selfReview.cycle', 'employee', 'manager'],
      order: { submittedAt: 'DESC' },
    });
  }

  async updateManagerReview(
    selfReviewId: string,
    updates: Partial<CreateManagerReviewDto>,
    updatedBy: User,
  ) {
    const review = await this.getManagerReview(selfReviewId);

    // Only the manager who submitted or admin can update
    if (
      review.manager.id !== updatedBy.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      updatedBy.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException('Cannot update other managers review');
    }

    if (updates.rating !== undefined) review.rating = updates.rating;
    if (updates.comments !== undefined) review.comments = updates.comments;
    if (updates.recommendation !== undefined)
      review.recommendation = updates.recommendation;

    return await this.managerReviewRepo.save(review);
  }

  // ---------------------------------------------------------
  // PEER REVIEW OPERATIONS
  // ---------------------------------------------------------

  async createPeerReview(dto: CreatePeerReviewDto, reviewer: User) {
    const objective = await this.objectiveRepo.findOne({
      where: { id: dto.objectiveId },
      relations: ['employee'],
    });

    if (!objective) {
      throw new NotFoundException('Objective not found');
    }

    // Peer cannot review themselves
    if (objective.employee.user?.id === reviewer.id) {
      throw new ForbiddenException(
        'You cannot submit a peer review for yourself',
      );
    }

    const review = this.peerReviewRepo.create({
      objective,
      reviewer,
      rating: dto.rating,
      comments: dto.comments,
      isAnonymous: dto.isAnonymous ?? true,
    });

    return await this.peerReviewRepo.save(review);
  }

  async getPeerReviewsForObjective(objectiveId: string) {
    return await this.peerReviewRepo.find({
      where: { objective: { id: objectiveId } },
      relations: ['objective', 'reviewer'],
    });
  }

  async getPeerReviewsByEmployee(employeeId: string) {
    return await this.peerReviewRepo
      .createQueryBuilder('pr')
      .leftJoinAndSelect('pr.objective', 'objective')
      .leftJoinAndSelect('objective.employee', 'employee')
      .leftJoinAndSelect('pr.reviewer', 'reviewer')
      .where('employee.id = :employeeId', { employeeId })
      .getMany();
  }

  async updatePeerReview(
    reviewId: string,
    updates: Partial<CreatePeerReviewDto>,
    updatedBy: User,
  ) {
    const review = await this.peerReviewRepo.findOne({
      where: { id: reviewId },
      relations: ['reviewer'],
    });

    if (!review) {
      throw new NotFoundException('Peer review not found');
    }

    // Only the reviewer or admin can update
    if (
      review.reviewer.id !== updatedBy.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      updatedBy.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException('Cannot update other users peer review');
    }

    if (updates.rating !== undefined) review.rating = updates.rating;
    if (updates.comments !== undefined) review.comments = updates.comments;
    if (updates.isAnonymous !== undefined)
      review.isAnonymous = updates.isAnonymous;

    return await this.peerReviewRepo.save(review);
  }

  // ---------------------------------------------------------
  // BATCH OPERATIONS
  // ---------------------------------------------------------

  async getAllReviewsForObjective(objectiveId: string) {
    const objective = await this.objectiveRepo.findOne({
      where: { id: objectiveId },
    });

    if (!objective) {
      throw new NotFoundException('Objective not found');
    }

    const [managerReview, peerReviews] = await Promise.all([
      this.managerReviewRepo
        .createQueryBuilder('mr')
        .leftJoinAndSelect('mr.selfReview', 'sr')
        .leftJoinAndSelect('sr.objective', 'obj')
        .leftJoinAndSelect('mr.manager', 'manager')
        .where('obj.id = :objectiveId', { objectiveId })
        .getOne(),
      this.peerReviewRepo.find({
        where: { objective: { id: objectiveId } },
        relations: ['reviewer'],
      }),
    ]);

    return {
      objective,
      managerReview: managerReview || null,
      peerReviews,
    };
  }

  // ---------------------------------------------------------
  // DEAN REVIEW OPERATIONS
  // ---------------------------------------------------------

  /**
   * Get all manager reviews for dean to review (across all departments)
   */
  async getAllManagerReviewsForDean(
    filters: { skip: number; take: number; status: string },
    deanUser: User,
  ) {
    if (!deanUser.isDean) {
      throw new ForbiddenException('Only dean can view all manager reviews');
    }

    // Get all faculty IDs for this dean
    const faculties = await this.facultyRepo.find({
      where: { dean: { id: deanUser.id } },
      select: ['id'],
    });
    const facultyIds = faculties.map((f) => f.id);

    if (facultyIds.length === 0) {
      return { data: [], total: 0 };
    }

    const [data, total] = await this.managerReviewRepo
      .createQueryBuilder('mr')
      .leftJoinAndSelect('mr.selfReview', 'sr')
      .leftJoinAndSelect('sr.employee', 'emp')
      .leftJoinAndSelect('emp.department', 'dept')
      .leftJoinAndSelect('dept.faculty', 'faculty')
      .leftJoinAndSelect('mr.manager', 'manager')
      .where('mr.deanReviewStatus = :status', { status: filters.status })
      .andWhere('faculty.id IN (:...facultyIds)', { facultyIds })
      .skip(filters.skip)
      .take(filters.take)
      .orderBy('mr.createdAt', 'DESC')
      .getManyAndCount();

    return { data, total };
  }

  /**
   * Get single manager review for detailed review
   */
  async getManagerReviewForDean(reviewId: string, deanUser: User) {
    if (!deanUser.isDean) {
      throw new ForbiddenException('Only dean can view manager reviews');
    }

    const review = await this.managerReviewRepo.findOne({
      where: { id: reviewId },
      relations: [
        'selfReview',
        'selfReview.employee',
        'selfReview.employee.department',
        'employee',
        'manager',
      ],
    });

    if (!review) {
      throw new NotFoundException('Manager review not found');
    }

    return review;
  }

  /**
   * Create/Update Dean Review
   */
  async createDeanReview(dto: any, deanUser: User) {
    if (!deanUser.isDean) {
      throw new ForbiddenException('Only dean can submit reviews');
    }

    const managerReview = await this.managerReviewRepo.findOne({
      where: { id: dto.managerReviewId },
    });

    if (!managerReview) {
      throw new NotFoundException('Manager review not found');
    }

    // Update manager review with dean review status
    managerReview.deanReviewStatus = 'approved';
    managerReview.deanComments = dto.comments;
    managerReview.deanConsistencyCheck = dto.consistencyCheck;
    managerReview.deanRecommendationOverride = dto.recommendationOverride;
    managerReview.deanOverrideJustification = dto.overrideJustification;
    managerReview.deanReviewedBy = deanUser;
    managerReview.flaggedForAppeal = dto.flagForAppeal;
    managerReview.flaggedForHRAction = dto.flagForHRAction;

    if (dto.recommendationOverride) {
      managerReview.deanReviewStatus = 'override';
    }
    if (dto.flagForAppeal) {
      managerReview.deanReviewStatus = 'flagged-for-appeal';
    }

    // Reset HOD agreement for iterative workflow
    managerReview.agreementStatus = 'pending-hod-agreement';
    managerReview.hodAgreedWithDean = false;
    managerReview.hodAgreementComments = undefined;
    managerReview.hodAgreedAt = undefined;
    managerReview.deanApprovedAt = undefined; // Don't approve until HOD agrees

    await this.managerReviewRepo.save(managerReview);

    return {
      id: dto.managerReviewId,
      deanComments: dto.comments,
      consistencyCheck: dto.consistencyCheck,
      recommendationOverride: dto.recommendationOverride,
      overrideJustification: dto.overrideJustification,
      flagForAppeal: dto.flagForAppeal,
      flagForHRAction: dto.flagForHRAction,
      submittedBy: deanUser.id,
      agreementStatus: 'pending-hod-agreement',
      message:
        'Dean review submitted. Awaiting HOD confirmation before student sees appraisal.',
      submittedAt: new Date(),
    };
  }

  /**
   * Get dashboard statistics for Dean
   */
  async getDeanDashboardStats(deanUser: User) {
    if (!deanUser.isDean) {
      throw new ForbiddenException('Only dean can view dashboard');
    }

    // Get all faculty IDs for this dean
    const faculties = await this.facultyRepo.find({
      where: { dean: { id: deanUser.id } },
      select: ['id'],
    });
    const facultyIds = faculties.map((f) => f.id);

    if (facultyIds.length === 0) {
      return {
        totalEmployees: 0,
        selfReviewsSubmitted: 0,
        managerReviewsSubmitted: 0,
        deanReviewsPending: 0,
        pendingAppeals: 0,
        pendingApprovals: 0,
      };
    }

    const [
      selfReviewsSubmitted,
      managerReviewsSubmitted,
      deanReviewsPending,
      pendingAppeals,
    ] = await Promise.all([
      this.selfReviewRepo
        .createQueryBuilder('sr')
        .leftJoin('sr.employee', 'emp')
        .leftJoin('emp.department', 'dept')
        .leftJoin('dept.faculty', 'faculty')
        .where('faculty.id IN (:...facultyIds)', { facultyIds })
        .getCount(),
      this.managerReviewRepo
        .createQueryBuilder('mr')
        .leftJoin('mr.selfReview', 'sr')
        .leftJoin('sr.employee', 'emp')
        .leftJoin('emp.department', 'dept')
        .leftJoin('dept.faculty', 'faculty')
        .where('faculty.id IN (:...facultyIds)', { facultyIds })
        .getCount(),
      this.managerReviewRepo
        .createQueryBuilder('mr')
        .leftJoin('mr.selfReview', 'sr')
        .leftJoin('sr.employee', 'emp')
        .leftJoin('emp.department', 'dept')
        .leftJoin('dept.faculty', 'faculty')
        .where('faculty.id IN (:...facultyIds)', { facultyIds })
        .andWhere('mr.deanReviewStatus = :status', {
          status: 'pending-dean-review',
        })
        .getCount(),
      this.appealRepo
        .createQueryBuilder('appeal')
        .leftJoin('appeal.managerReview', 'mr')
        .leftJoin('mr.selfReview', 'sr')
        .leftJoin('sr.employee', 'emp')
        .leftJoin('emp.department', 'dept')
        .leftJoin('dept.faculty', 'faculty')
        .where('faculty.id IN (:...facultyIds)', { facultyIds })
        .andWhere('appeal.status = :status', {
          status: 'pending-dean-decision',
        })
        .getCount(),
    ]);

    return {
      totalEmployees: 0, // Would require employee count query
      selfReviewsSubmitted,
      managerReviewsSubmitted,
      deanReviewsPending,
      pendingAppeals,
      pendingApprovals: 0,
    };
  }

  /**
   * Get department statistics for all departments
   */
  async getDepartmentStats(deanUser: User) {
    if (!deanUser.isDean) {
      throw new ForbiddenException('Only dean can view department stats');
    }

    // Get all faculty IDs for this dean
    const faculties = await this.facultyRepo.find({
      where: { dean: { id: deanUser.id } },
      select: ['id'],
    });
    const facultyIds = faculties.map((f) => f.id);

    if (facultyIds.length === 0) {
      return [];
    }

    const reviews = await this.managerReviewRepo
      .createQueryBuilder('mr')
      .leftJoinAndSelect('mr.selfReview', 'sr')
      .leftJoinAndSelect('sr.employee', 'emp')
      .leftJoinAndSelect('emp.department', 'dept')
      .leftJoinAndSelect('dept.faculty', 'faculty')
      .where('faculty.id IN (:...facultyIds)', { facultyIds })
      .getMany();

    const departmentMap = new Map();
    reviews.forEach((review) => {
      const dept = review.selfReview?.employee?.department;
      if (dept) {
        if (!departmentMap.has(dept.id)) {
          departmentMap.set(dept.id, {
            departmentId: dept.id,
            departmentName: dept.name,
            totalReviews: 0,
            averageRating: 0,
            recommendations: {},
          });
        }
        const stats = departmentMap.get(dept.id);
        stats.totalReviews += 1;
      }
    });

    return Array.from(departmentMap.values());
  }

  /**
   * Flag an employee for special attention
   */
  async flagEmployee(managerReviewId: string, dto: any, deanUser: User) {
    if (!deanUser.isDean) {
      throw new ForbiddenException('Only dean can flag employees');
    }

    const review = await this.managerReviewRepo.findOne({
      where: { id: managerReviewId },
    });

    if (!review) {
      throw new NotFoundException('Manager review not found');
    }

    if (dto.flagType === 'appeal' || dto.flagType === 'both') {
      review.flaggedForAppeal = true;
      review.deanReviewStatus = 'flagged-for-appeal';
    }
    if (dto.flagType === 'hr-action' || dto.flagType === 'both') {
      review.flaggedForHRAction = true;
    }

    return await this.managerReviewRepo.save(review);
  }

  /**
   * Search reviews with advanced filters
   */
  async searchReviews(searchParams: any, deanUser: User) {
    if (!deanUser.isDean) {
      throw new ForbiddenException('Only dean can search reviews');
    }

    const query = this.managerReviewRepo
      .createQueryBuilder('mr')
      .leftJoinAndSelect('mr.selfReview', 'sr')
      .leftJoinAndSelect('sr.employee', 'emp')
      .leftJoinAndSelect('emp.department', 'dept')
      .leftJoinAndSelect('mr.manager', 'manager');

    if (searchParams.query) {
      query.where('emp.firstName LIKE :query OR emp.lastName LIKE :query', {
        query: `%${searchParams.query}%`,
      });
    }

    if (searchParams.department) {
      query.andWhere('dept.id = :departmentId', {
        departmentId: searchParams.department,
      });
    }

    if (searchParams.rating) {
      query.andWhere('mr.overallRating = :rating', {
        rating: searchParams.rating,
      });
    }

    if (searchParams.recommendation) {
      query.andWhere('mr.recommendation = :recommendation', {
        recommendation: searchParams.recommendation,
      });
    }

    const [data, total] = await query
      .skip(searchParams.skip)
      .take(searchParams.take)
      .getManyAndCount();

    return { data, total };
  }

  /**
   * Get final appraisal for employee (only after dean approval)
   */
  async getEmployeeFinalAppraisal(employeeId: string, cycleId: string) {
    // Verify employee exists
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['user', 'department'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Get manager review for this employee in this cycle
    const managerReview = await this.managerReviewRepo.findOne({
      where: {
        selfReview: {
          employee: { id: employeeId },
          cycleId: cycleId,
        },
      },
      relations: ['selfReview', 'manager', 'deanReview'],
    });

    if (!managerReview) {
      throw new NotFoundException('No appraisal found for this cycle');
    }

    // Only show if dean has reviewed and approved
    if (
      !managerReview.deanReviewStatus ||
      managerReview.deanReviewStatus === 'pending-dean-review'
    ) {
      throw new ForbiddenException(
        'Appraisal not yet final - still under dean review',
      );
    }

    // Check if appeal window has opened (both dean AND hod agreed)
    if (!managerReview.deanApprovedAt) {
      throw new ForbiddenException('Dean has not yet approved this appraisal');
    }

    // NEW: Check if HOD has agreed to dean's feedback
    if (!managerReview.hodAgreedWithDean) {
      throw new ForbiddenException(
        'HOD has not yet confirmed agreement with dean feedback - appraisal not yet final',
      );
    }

    // Calculate appeal window (7 days from approval)
    const appealWindowOpenDate = new Date(managerReview.deanApprovedAt);
    const appealWindowCloseDate = new Date(appealWindowOpenDate);
    appealWindowCloseDate.setDate(appealWindowCloseDate.getDate() + 7);

    const isAppealWindowOpen = new Date() <= appealWindowCloseDate;

    return {
      appraisalCycleId: cycleId,
      employee: {
        id: employee.id,
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        employeeCode: employee.employeeCode,
        department: employee.department,
      },
      finalAppraisal: {
        // Manager's original rating
        managerRating: managerReview.rating,
        managerRecommendation: managerReview.recommendation,
        managerComments: managerReview.comments,
        managerSubmittedAt: managerReview.submittedAt,

        // Dean's decision (final)
        deanConsistencyCheck: managerReview.deanReviewStatus,
        deanRecommendationOverride: managerReview.deanRecommendationOverride,
        deanOverrideJustification: managerReview.deanOverrideJustification,
        deanApprovedAt: managerReview.deanApprovedAt,

        // Final rating (use dean override if exists, else manager rating)
        finalRating:
          (managerReview.deanRecommendationOverride as string) ||
          (managerReview.recommendation as string),
        finalComments: managerReview.deanComments || managerReview.comments,
      },
      appealWindow: {
        isOpen: isAppealWindowOpen,
        openedAt: managerReview.deanApprovedAt,
        closesAt: appealWindowCloseDate,
        daysRemaining: Math.ceil(
          (appealWindowCloseDate.getTime() - new Date().getTime()) /
            (1000 * 60 * 60 * 24),
        ),
      },
      flaggedForAppeal: managerReview.flaggedForAppeal,
      flaggedForHRAction: managerReview.flaggedForHRAction,
    };
  }

  /**
   * Get all reviews submitted by HOD - for HOD dashboard
   * Shows reviews pending dean review or awaiting HOD agreement with dean
   */
  async getHodSubmittedReviews(
    hodUserId: string,
    pagination: { skip: number; take: number },
  ) {
    const [reviews, total] = await this.managerReviewRepo.findAndCount({
      where: [
        { submittedBy: { id: hodUserId } },
        { manager: { id: hodUserId } }, // Fallback for existing reviews where submittedBy wasn't set
      ],
      relations: [
        'selfReview',
        'selfReview.employee',
        'selfReview.employee.department',
        'deanReviewedBy',
        'submittedBy',
      ],
      skip: pagination.skip,
      take: pagination.take,
      order: { submittedAt: 'DESC' },
    });

    return {
      data: reviews.map((review) => ({
        id: review.id,
        selfReview: {
          id: review.selfReview?.id,
        },
        employee: {
          firstName: review.selfReview?.employee?.firstName,
          lastName: review.selfReview?.employee?.lastName,
          id: review.selfReview?.employee?.id,
          department: {
            name: review.selfReview?.employee?.department?.name,
          },
        },
        rating: review.rating,
        recommendation: review.recommendation,
        submittedAt: review.submittedAt,
        deanReviewStatus: review.deanReviewStatus, // pending-dean-review | approved | override
        agreementStatus: review.agreementStatus, // pending-hod-agreement | hod-agreed | hod-disagreed
        deanComments: review.deanComments,
        deanReviewedBy: review.deanReviewedBy
          ? `${review.deanReviewedBy.firstName} ${review.deanReviewedBy.lastName}`
          : null,
        deanReviewedAt: review.deanApprovedAt,
        hodAgreedAt: review.hodAgreedAt,
        hodAgreedWithDean: review.hodAgreedWithDean,
        message: this.getReviewStatusMessage(
          review.deanReviewStatus,
          review.agreementStatus,
        ),
      })),
      total,
      page: Math.floor(pagination.skip / pagination.take) + 1,
    };
  }

  /**
   * Helper to get user-friendly status message for HOD reviews
   */
  private getReviewStatusMessage(
    deanReviewStatus: string | undefined,
    agreementStatus: string,
  ): string {
    if (!deanReviewStatus || deanReviewStatus === 'pending-dean-review') {
      return '⏳ Waiting for dean to review';
    }
    if (agreementStatus === 'pending-hod-agreement') {
      return '⏳ Waiting for your agreement with dean feedback';
    }
    if (agreementStatus === 'hod-agreed') {
      return '✅ You agreed with dean - Employee can now see review';
    }
    if (agreementStatus === 'hod-disagreed') {
      return '⚠️ You disagreed with dean - Needs discussion';
    }
    return 'Review status unknown';
  }

  /**
   * Get HOD feedback on their manager reviews after dean review
   */
  async getHodDeanFeedback(hodUserId: string, managerReviewId: string) {
    const managerReview = await this.managerReviewRepo.findOne({
      where: { id: managerReviewId },
      relations: [
        'manager',
        'submittedBy',
        'selfReview',
        'selfReview.employee',
        'selfReview.employee.department',
        'selfReview.employee.department.hods',
      ],
    });

    if (!managerReview) {
      throw new NotFoundException('Manager review not found');
    }

    // Verify HOD is authorized: either submitted the review, or is HOD of the employee's department
    const isSubmitter =
      managerReview.submittedBy?.id === hodUserId ||
      managerReview.manager?.id === hodUserId;
    const isDepartmentHod =
      managerReview.selfReview?.employee?.department?.hods?.some(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        (h: any) => h.id === hodUserId,
      );

    if (!isSubmitter && !isDepartmentHod) {
      throw new ForbiddenException(
        'You can only view feedback on reviews you submitted or for your department',
      );
    }

    // Only show if dean has reviewed
    if (
      !managerReview.deanReviewStatus ||
      managerReview.deanReviewStatus === 'pending-dean-review'
    ) {
      throw new ForbiddenException(
        'Dean has not yet provided feedback on this review',
      );
    }

    return {
      managerReviewId: managerReview.id,
      employee: managerReview.selfReview?.employee,
      yourRating: managerReview.rating,
      yourRecommendation: managerReview.recommendation,
      yourComments: managerReview.comments,
      deanFeedback: {
        consistencyCheck: managerReview.deanReviewStatus,
        recommendationOverride: managerReview.deanRecommendationOverride,
        overrideJustification: managerReview.deanOverrideJustification,
        deanApprovedAt: managerReview.deanApprovedAt,
        deanComments: managerReview.deanComments,
      },
      flaggedForAppeal: managerReview.flaggedForAppeal,
      flaggedForHRAction: managerReview.flaggedForHRAction,
    };
  }

  /**
   * HOD responds to dean feedback (agree or disagree)
   * Two-step workflow: Dean reviews → HOD must confirm agreement → Then student sees
   */
  async hodRespondToDeanFeedback(
    managerReviewId: string,
    dto: {
      agreedWithDean: boolean;
      comments?: string;
    },
    hodUser: User,
  ) {
    const managerReview = await this.managerReviewRepo.findOne({
      where: { id: managerReviewId },
      relations: [
        'submittedBy',
        'selfReview',
        'selfReview.employee',
        'selfReview.employee.department',
        'selfReview.employee.department.hods',
      ],
    });

    if (!managerReview) {
      throw new NotFoundException('Manager review not found');
    }

    // Verify HOD is authorized: either submitted the review, or is HOD of the employee's department
    const isSubmitter =
      managerReview.submittedBy?.id === hodUser.id ||
      managerReview.manager?.id === hodUser.id;
    const isDepartmentHod =
      managerReview.selfReview?.employee?.department?.hods?.some(
        (h: any) => h.id === hodUser.id,
      );

    if (!isSubmitter && !isDepartmentHod) {
      throw new ForbiddenException(
        'Only the HOD who submitted this review or the department HOD can respond to dean feedback',
      );
    }

    // Can only respond if dean has already reviewed
    if (
      !managerReview.deanReviewStatus ||
      managerReview.deanReviewStatus === 'pending-dean-review'
    ) {
      throw new BadRequestException(
        'Dean has not yet provided feedback on this review',
      );
    }

    // Update HOD agreement
    managerReview.hodAgreedWithDean = dto.agreedWithDean;
    managerReview.hodAgreementComments = dto.comments;
    managerReview.hodAgreedAt = new Date();

    // Update agreement status
    if (dto.agreedWithDean) {
      managerReview.agreementStatus = 'hod-agreed';
      // If HOD agreed, mark as ready for finalization
      managerReview.deanApprovedAt = new Date();
    } else {
      managerReview.agreementStatus = 'hod-disagreed';
      // If HOD disagreed, status goes back to pending (requires dean+hod discussion)
      managerReview.deanApprovedAt = undefined;
    }

    await this.managerReviewRepo.save(managerReview);

    return {
      managerReviewId: managerReview.id,
      hodAgreedWithDean: managerReview.hodAgreedWithDean,
      hodAgreementComments: managerReview.hodAgreementComments,
      hodAgreedAt: managerReview.hodAgreedAt,
      agreementStatus: managerReview.agreementStatus,
      isReadyForStudent: managerReview.deanApprovedAt !== undefined,
    };
  }

  /**
   * Get review for dean & HOD collaboration (agreement view)
   * Shows both dean feedback and HOD response status
   */
  async getReviewForAgreement(managerReviewId: string, userId: User) {
    const managerReview = await this.managerReviewRepo.findOne({
      where: { id: managerReviewId },
      relations: [
        'submittedBy',
        'deanReviewedBy',
        'selfReview',
        'selfReview.employee',
        'selfReview.employee.department',
        'selfReview.employee.department.hods',
        'manager',
      ],
    });

    if (!managerReview) {
      throw new NotFoundException('Manager review not found');
    }

    // Only dean and HOD who submitted the review or is department HOD can see collaboration view
    const isDean = userId.isDean;
    const isSubmitter =
      managerReview.submittedBy?.id === userId.id ||
      managerReview.manager?.id === userId.id;
    const isDepartmentHod =
      managerReview.selfReview?.employee?.department?.hods?.some(
        (h: any) => h.id === userId.id,
      );
    const isHod = isSubmitter || isDepartmentHod;

    if (!isDean && !isHod) {
      throw new ForbiddenException(
        'Only dean and HOD can view review collaboration',
      );
    }

    // For HOD, can only view if dean has already reviewed
    if (
      isHod &&
      (!managerReview.deanReviewStatus ||
        managerReview.deanReviewStatus === 'pending-dean-review')
    ) {
      throw new BadRequestException('Dean has not yet reviewed this');
    }

    return {
      managerReviewId: managerReview.id,
      employee: managerReview.selfReview?.employee,

      // HOD's original submission
      hodSubmission: {
        rating: managerReview.rating,
        recommendation: managerReview.recommendation,
        comments: managerReview.comments,
        strengths: managerReview.strengths,
        developmentAreas: managerReview.developmentAreas,
        submittedAt: managerReview.submittedAt,
        submittedBy:
          managerReview.submittedBy?.firstName +
          ' ' +
          managerReview.submittedBy?.lastName,
      },

      // Dean's feedback (may be null if not reviewed yet)
      deanFeedback: managerReview.deanComments
        ? {
            deanComments: managerReview.deanComments,
            consistencyCheck: managerReview.deanConsistencyCheck,
            recommendationOverride: managerReview.deanRecommendationOverride,
            overrideJustification: managerReview.deanOverrideJustification,
            flaggedForAppeal: managerReview.flaggedForAppeal,
            flaggedForHRAction: managerReview.flaggedForHRAction,
            submittedAt: managerReview.updatedAt,
            submittedBy:
              managerReview.deanReviewedBy?.firstName +
              ' ' +
              managerReview.deanReviewedBy?.lastName,
          }
        : null,

      // HOD's response (if available)
      hodResponse: managerReview.hodAgreedAt
        ? {
            agreedWithDean: managerReview.hodAgreedWithDean,
            comments: managerReview.hodAgreementComments,
            respondedAt: managerReview.hodAgreedAt,
          }
        : null,

      // Agreement status
      agreement: {
        status: managerReview.agreementStatus,
        isReadyForStudent: managerReview.deanApprovedAt !== undefined,
        appealWindowOpensAt: managerReview.deanApprovedAt,
        message: this.getAgreementStatusMessage(managerReview.agreementStatus),
      },

      // Who can respond
      canRespond: isHod && !!managerReview.deanComments,
      canDeanSubmit:
        isDean &&
        (!managerReview.deanComments ||
          (managerReview.hodAgreedAt && !managerReview.hodAgreedWithDean)),
    };
  }

  /**
   * Helper to get user-friendly agreement status message
   */
  private getAgreementStatusMessage(status: string): string {
    const messages: Record<string, string> = {
      'pending-hod-agreement': '⏳ Awaiting HOD confirmation of dean feedback',
      'hod-agreed':
        '✅ HOD agreed with dean feedback - Ready for student viewing',
      'hod-disagreed': '❌ HOD disagreed - Requires dean & HOD discussion',
      'both-agreed': '✅ Both dean and HOD agreed - Student can view',
      finalized: '✅ Finalized - Appeal window is open',
    };
    return messages[status] || 'Unknown status';
  }

  // ---------------------------------------------------------
  // HISTORY ENDPOINTS - FOR COMPLETED CYCLES
  // ---------------------------------------------------------

  /**
   * Get employee's history of self-reviews from completed appraisal cycles
   */
  async getEmployeeHistoryReviews(employeeId: string) {
    // Get all self-reviews for this employee
    const selfReviews = await this.selfReviewRepo
      .createQueryBuilder('sr')
      .leftJoinAndSelect('sr.cycle', 'cycle')
      .leftJoinAndSelect('sr.employee', 'employee')
      .leftJoinAndSelect(ManagerReview, 'mr', 'mr.selfReviewId = sr.id')
      .leftJoinAndSelect('mr.manager', 'manager')
      .where('sr.employee.id = :employeeId', { employeeId })
      .andWhere('cycle.status = :closedStatus', { closedStatus: 'closed' })
      .orderBy('cycle.endDate', 'DESC')
      .addOrderBy('sr.submittedAt', 'DESC')
      .getMany();

    return selfReviews;
  }

  /**
   * Get manager/HOD/Dean's history of reviews they submitted
   */
  async getEmployeeSelfReviewHistory(employeeId: string) {
    // Get all self-reviews submitted by this employee for closed cycles
    const selfReviews = await this.selfReviewRepo
      .createQueryBuilder('sr')
      .leftJoinAndSelect('sr.cycle', 'cycle')
      .leftJoinAndSelect('sr.employee', 'employee')
      .leftJoinAndSelect('employee.department', 'department')
      .where('sr.employee.id = :employeeId', { employeeId })
      .andWhere('cycle.status = :closedStatus', { closedStatus: 'closed' })
      .orderBy('cycle.endDate', 'DESC')
      .addOrderBy('sr.submittedAt', 'DESC')
      .getMany();

    // Fetch form template for each cycle and attach to the response
    const selfReviewsWithTemplates = await Promise.all(
      selfReviews.map(async (sr) => {
        const templates = await this.formTemplatesService.findByCycle(
          sr.cycleId,
        );
        return {
          ...sr,
          formTemplate: templates && templates.length > 0 ? templates[0] : null,
        };
      }),
    );

    return selfReviewsWithTemplates;
  }

  async getReviewerHistorySubmissions(reviewerId: string) {
    // Get the reviewer user to check their role
    const reviewer = await this.userRepo.findOne({
      where: { id: reviewerId },
      relations: ['role'],
    });

    if (!reviewer) {
      throw new ForbiddenException('Reviewer not found');
    }

    let managerReviews: ManagerReview[] = [];

    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (reviewer.role?.name === Role.HOD) {
      // For HOD: Get reviews for employees in their department(s)
      // Query departments where this user is in the hods array
      const departments = await this.departmentRepo.find({
        where: {
          hods: {
            id: reviewerId,
          },
        },
      });

      const departmentIds = departments.map((d: any) => d.id);

      if (departmentIds.length > 0) {
        managerReviews = await this.managerReviewRepo
          .createQueryBuilder('mr')
          .leftJoinAndSelect('mr.selfReview', 'sr')
          .leftJoinAndSelect('sr.cycle', 'cycle')
          .leftJoinAndSelect('cycle.formTemplates', 'formTemplates')
          .leftJoinAndSelect('mr.employee', 'employee')
          .leftJoinAndSelect('employee.department', 'department')
          .leftJoinAndSelect('mr.manager', 'manager')
          .where('employee.department.id IN (:...departmentIds)', { departmentIds })
          .andWhere('cycle.status = :closedStatus', { closedStatus: 'closed' })
          .orderBy('cycle.endDate', 'DESC')
          .addOrderBy('mr.submittedAt', 'DESC')
          .getMany();
      }
    } else if (reviewer.role?.name === Role.DEAN) {
      // For Dean: Get all HOD reviews from their faculty's departments
      const faculties = await this.facultyRepo.find({
        where: {
          dean: { id: reviewerId },
        },
        relations: ['departments'],
      });

      const departmentIds = faculties
        .flatMap((f: any) => f.departments || [])
        .map((d: any) => d.id);

      if (departmentIds.length > 0) {
        // Get all reviews for employees in these departments
        // (This will include reviews by HODs and any other reviewers in these departments)
        managerReviews = await this.managerReviewRepo
          .createQueryBuilder('mr')
          .leftJoinAndSelect('mr.selfReview', 'sr')
          .leftJoinAndSelect('sr.cycle', 'cycle')
          .leftJoinAndSelect('cycle.formTemplates', 'formTemplates')
          .leftJoinAndSelect('mr.employee', 'employee')
          .leftJoinAndSelect('employee.department', 'department')
          .leftJoinAndSelect('mr.manager', 'manager')
          .where('employee.department.id IN (:...departmentIds)', { departmentIds })
          .andWhere('cycle.status = :closedStatus', { closedStatus: 'closed' })
          .orderBy('cycle.endDate', 'DESC')
          .addOrderBy('mr.submittedAt', 'DESC')
          .getMany();
      }
    } else if (reviewer.role?.name === Role.VICE_CHANCELLOR) {
      // For Vice Chancellor: Get all manager/dean reviews in the system
      managerReviews = await this.managerReviewRepo
        .createQueryBuilder('mr')
        .leftJoinAndSelect('mr.selfReview', 'sr')
        .leftJoinAndSelect('sr.cycle', 'cycle')
        .leftJoinAndSelect('cycle.formTemplates', 'formTemplates')
        .leftJoinAndSelect('mr.employee', 'employee')
        .leftJoinAndSelect('employee.department', 'department')
        .leftJoinAndSelect('mr.manager', 'manager')
        .where('cycle.status = :closedStatus', { closedStatus: 'closed' })
        .orderBy('cycle.endDate', 'DESC')
        .addOrderBy('mr.submittedAt', 'DESC')
        .getMany();
    } else {
      // For Manager or other roles: Get reviews they submitted
      managerReviews = await this.managerReviewRepo
        .createQueryBuilder('mr')
        .leftJoinAndSelect('mr.selfReview', 'sr')
        .leftJoinAndSelect('sr.cycle', 'cycle')
        .leftJoinAndSelect('cycle.formTemplates', 'formTemplates')
        .leftJoinAndSelect('mr.employee', 'employee')
        .leftJoinAndSelect('employee.department', 'department')
        .leftJoinAndSelect('mr.manager', 'manager')
        .where('mr.manager.id = :reviewerId', { reviewerId })
        .andWhere('cycle.status = :closedStatus', { closedStatus: 'closed' })
        .orderBy('cycle.endDate', 'DESC')
        .addOrderBy('mr.submittedAt', 'DESC')
        .getMany();
    }

    return managerReviews;
  }
}
