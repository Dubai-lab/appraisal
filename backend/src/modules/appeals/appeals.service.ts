import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appeal } from './entities/appeal.entity';
import { ManagerReview } from 'src/modules/reviews/entities/manager-review.entity';
import { AppraisalCycle } from 'src/modules/appraisal-cycles/entities/appraisal-cycle.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { Department } from 'src/modules/departments/entities/department.entity';
import { Faculty } from 'src/modules/faculties/entities/faculty.entity';
import { NotificationsService } from 'src/modules/notifications/notifications.service';
import { CreateAppealDto } from './dto/create-appeal.dto';
import { HodFeedbackDto } from './dto/hod-feedback.dto';
import { DeanDecisionDto } from './dto/dean-decision.dto';
import { HodAgreementDto } from './dto/hod-agreement.dto';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class AppealsService {
  constructor(
    @InjectRepository(Appeal)
    private readonly appealRepo: Repository<Appeal>,

    @InjectRepository(ManagerReview)
    private readonly managerReviewRepo: Repository<ManagerReview>,

    @InjectRepository(AppraisalCycle)
    private readonly cycleRepo: Repository<AppraisalCycle>,

    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,

    @InjectRepository(Faculty)
    private readonly facultyRepo: Repository<Faculty>,

    private readonly notificationsService: NotificationsService,
  ) {}

  // EMPLOYEE SUBMITS APPEAL
  async submitAppeal(dto: CreateAppealDto, employee: User): Promise<Appeal> {
    // Get manager review
    const managerReview = await this.managerReviewRepo.findOne({
      where: { id: dto.managerReviewId },
      relations: [
        'selfReview',
        'selfReview.employee',
        'selfReview.employee.user',
        'selfReview.cycle',
      ],
    });

    if (!managerReview) {
      throw new NotFoundException('Manager review not found');
    }

    // Verify the employee owns this review
    if (managerReview.selfReview?.employee?.user?.id !== employee.id) {
      throw new ForbiddenException('You can only appeal your own reviews');
    }

    // Get the appraisal cycle
    const cycle = await this.cycleRepo.findOne({
      where: { id: managerReview.selfReview?.cycleId },
    });

    if (!cycle) {
      throw new NotFoundException('Appraisal cycle not found');
    }

    // Check if appeal deadline has passed and set isLate flag
    let isLate = false;
    if (cycle.appealDeadline) {
      const deadline = new Date(cycle.appealDeadline);
      const now = new Date();
      // Allow appeals on the deadline day (until 23:59:59)
      deadline.setHours(23, 59, 59, 999);
      if (now > deadline) {
        isLate = true;
        throw new BadRequestException(
          `Appeal deadline has passed on ${deadline.toLocaleDateString()}. No late appeals are accepted.`
        );
      }
    }

    // Check if appeal already exists
    const existingAppeal = await this.appealRepo.findOne({
      where: { managerReview: { id: managerReview.id } },
    });

    if (existingAppeal) {
      throw new BadRequestException('Appeal already submitted for this review');
    }

    const appeal = this.appealRepo.create({
      statement: dto.statement,
      managerReview,
      cycle,
      cycleId: cycle.id,
      submittedBy: employee,
      status: 'pending-hod-feedback',
      isLate,
    });

    const savedAppeal = await this.appealRepo.save(appeal);

    // Send notification to HOD
    try {
      await this.notificationsService.sendAppealSubmittedNotification(
        savedAppeal,
        employee,
      );
    } catch (error) {
      console.error('Error sending appeal notification:', error);
      // Don't fail the appeal submission if notification fails
    }

    return savedAppeal;
  }

  // HOD PROVIDES FEEDBACK ON APPEAL
  async provideHodFeedback(
    appealId: string,
    dto: HodFeedbackDto,
    hodUser: User,
  ): Promise<Appeal> {
    const roleCheck = hodUser.role?.name?.toLowerCase() === Role.HOD.toLowerCase() || 
                      hodUser.role?.name?.toLowerCase() === Role.ADMIN.toLowerCase() ||
                      hodUser.isHod === true;
    
    if (!roleCheck) {
      throw new ForbiddenException('Only HOD can provide feedback on appeals');
    }

    const appeal = await this.appealRepo.findOne({
      where: { id: appealId },
      relations: ['managerReview', 'managerReview.selfReview', 'managerReview.selfReview.employee', 'managerReview.selfReview.employee.department', 'managerReview.selfReview.employee.department.hods'],
    });

    if (!appeal) {
      throw new NotFoundException('Appeal not found');
    }

    if (appeal.status !== 'pending-hod-feedback') {
      throw new BadRequestException('Appeal is not in the correct status for HOD feedback');
    }

    // Verify HOD has access to this employee's department
    const employeeDept = appeal.managerReview.selfReview?.employee?.department;
    const isDeptHod = employeeDept?.hods?.some((h: any) => h.id === hodUser.id);
    if (!employeeDept || !isDeptHod) {
      throw new ForbiddenException('You can only provide feedback on appeals from your department');
    }

    appeal.hodFeedback = dto.feedback;
    appeal.hodFeedbackBy = hodUser;
    appeal.hodFeedbackAt = new Date();
    appeal.status = 'pending-dean-decision';

    return await this.appealRepo.save(appeal);
  }

  // DEAN MAKES DECISION ON APPEAL
  async makeDeanDecision(
    appealId: string,
    dto: DeanDecisionDto,
    deanUser: User,
  ): Promise<Appeal> {
    const roleCheck = (deanUser.isDean && deanUser.role?.name?.toLowerCase() === Role.DEAN.toLowerCase()) || 
                      deanUser.role?.name?.toLowerCase() === Role.ADMIN.toLowerCase();
    
    if (!roleCheck) {
      throw new ForbiddenException('Only Dean can make decisions on appeals');
    }

    const appeal = await this.appealRepo.findOne({
      where: { id: appealId },
      relations: ['managerReview'],
    });

    if (!appeal) {
      throw new NotFoundException('Appeal not found');
    }

    if (appeal.status !== 'pending-dean-decision') {
      throw new BadRequestException('Appeal is not in the correct status for Dean decision');
    }

    appeal.deanDecision = dto.decision;
    appeal.deanAction = dto.action;
    appeal.deanDecidedBy = deanUser;
    appeal.deanDecidedAt = new Date();

    // If overturning or modifying, update manager review
    if (dto.action === 'overturn' || dto.action === 'modify') {
      if (dto.newRating) {
        appeal.managerReview.rating = dto.newRating;
        appeal.newRating = dto.newRating;
      }
      if (dto.newRecommendation) {
        appeal.managerReview.recommendation = dto.newRecommendation;
        appeal.newRecommendation = dto.newRecommendation;
      }
      await this.managerReviewRepo.save(appeal.managerReview);
    }

    appeal.finalDecisionJustification = dto.finalJustification;
    appeal.status = 'pending-hod-agreement';

    return await this.appealRepo.save(appeal);
  }

  // HOD AGREES WITH DEAN'S DECISION
  async provideHodAgreement(
    appealId: string,
    dto: HodAgreementDto,
    hodUser: User,
  ): Promise<Appeal> {
    const roleCheck = hodUser.role?.name?.toLowerCase() === Role.HOD.toLowerCase() || 
                      hodUser.role?.name?.toLowerCase() === Role.ADMIN.toLowerCase() ||
                      hodUser.isHod === true;
    
    if (!roleCheck) {
      throw new ForbiddenException('Only HOD can agree to appeal decisions');
    }

    const appeal = await this.appealRepo.findOne({
      where: { id: appealId },
      relations: ['managerReview', 'managerReview.selfReview', 'managerReview.selfReview.employee', 'managerReview.selfReview.employee.department', 'managerReview.selfReview.employee.department.hods'],
    });

    if (!appeal) {
      throw new NotFoundException('Appeal not found');
    }

    if (appeal.status !== 'pending-hod-agreement') {
      throw new BadRequestException('Appeal is not in the correct status for HOD agreement');
    }

    // Verify HOD has access to this employee's department
    const employeeDept = appeal.managerReview.selfReview?.employee?.department;
    const isDeptHod = employeeDept?.hods?.some((h: any) => h.id === hodUser.id);
    if (!employeeDept || !isDeptHod) {
      throw new ForbiddenException('You can only agree to decisions on appeals from your department');
    }

    appeal.hodAgreedWithDean = dto.agreed;
    appeal.hodAgreementComments = dto.comments;
    appeal.hodAgreedBy = hodUser;
    appeal.hodAgreedAt = new Date();

    if (dto.agreed) {
      appeal.status = 'finalized';
    } else {
      // If HOD disagrees, it goes back to Dean for reconsideration
      appeal.status = 'pending-dean-decision';
    }

    return await this.appealRepo.save(appeal);
  }

  // GET APPEALS FOR HOD
  async getAppealsForHod(
    hodUser: User,
    filters: { status?: string; skip: number; take: number },
  ): Promise<{ data: Appeal[]; total: number }> {
    // Check if user is HOD or ADMIN
    const roleCheck = hodUser.role?.name?.toLowerCase() === Role.HOD.toLowerCase() || 
                      hodUser.role?.name?.toLowerCase() === Role.ADMIN.toLowerCase() ||
                      hodUser.isHod === true;
    
    if (!roleCheck) {
      throw new ForbiddenException('Only HOD can access appeals for feedback');
    }

    // Find departments where this user is HOD (HOD can manage multiple departments)
    const departments = await this.departmentRepo.find({
      where: { hods: { id: hodUser.id } },
    });

    if (departments.length === 0) {
      // If no departments found, return empty
      return { data: [], total: 0 };
    }

    const departmentIds = departments.map(d => d.id);

    const query = this.appealRepo
      .createQueryBuilder('appeal')
      .leftJoinAndSelect('appeal.submittedBy', 'submittedBy')
      .leftJoinAndSelect('appeal.managerReview', 'mr')
      .leftJoinAndSelect('mr.selfReview', 'sr')
      .leftJoinAndSelect('sr.employee', 'emp')
      .leftJoinAndSelect('emp.department', 'empDept')
      .leftJoinAndSelect('appeal.hodFeedbackBy', 'hodFeedbackUser')
      .leftJoinAndSelect('appeal.deanDecidedBy', 'deanUser')
      .leftJoinAndSelect('appeal.hodAgreedBy', 'hodAgreedUser')
      .where('empDept.id IN (:...departmentIds)', { departmentIds });

    if (filters.status) {
      query.andWhere('appeal.status = :status', { status: filters.status });
    }

    const [data, total] = await query
      .orderBy('appeal.submittedAt', 'DESC')
      .skip(filters.skip)
      .take(filters.take)
      .getManyAndCount();

    return { data, total };
  }

  // GET APPEALS FOR DEAN
  async getAppealsForDean(
    deanUser: User,
    filters: { status?: string; skip: number; take: number },
  ): Promise<{ data: Appeal[]; total: number }> {
    if (!deanUser.isDean && deanUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Only Dean can access appeals');
    }

    // Get all faculty IDs for this dean
    const faculties = await this.facultyRepo.find({
      where: { dean: { id: deanUser.id } },
      select: ['id'],
    });
    const facultyIds = faculties.map(f => f.id);

    if (facultyIds.length === 0) {
      return { data: [], total: 0 };
    }

    const query = this.appealRepo
      .createQueryBuilder('appeal')
      .leftJoinAndSelect('appeal.submittedBy', 'employee')
      .leftJoinAndSelect('appeal.managerReview', 'mr')
      .leftJoinAndSelect('mr.selfReview', 'sr')
      .leftJoinAndSelect('sr.employee', 'emp')
      .leftJoinAndSelect('emp.department', 'dept')
      .leftJoinAndSelect('dept.faculty', 'faculty')
      .where('faculty.id IN (:...facultyIds)', { facultyIds });

    if (filters.status) {
      query.andWhere('appeal.status = :status', { status: filters.status });
    }

    const [data, total] = await query
      .orderBy('appeal.submittedAt', 'DESC')
      .skip(filters.skip)
      .take(filters.take)
      .getManyAndCount();

    return { data, total };
  }

  // GET APPEALS FOR EMPLOYEE
  async getAppealsForEmployee(
    employee: User,
    filters: { status?: string; skip: number; take: number },
  ): Promise<{ data: Appeal[]; total: number }> {
    const roleCheck = employee.role?.name?.toLowerCase() === Role.EMPLOYEE.toLowerCase();
    
    if (!roleCheck) {
      throw new ForbiddenException('Only employees can view their own appeals');
    }

    const query = this.appealRepo
      .createQueryBuilder('appeal')
      .leftJoinAndSelect('appeal.managerReview', 'mr')
      .leftJoinAndSelect('mr.selfReview', 'sr')
      .leftJoinAndSelect('appeal.hodFeedbackBy', 'hodFeedback')
      .leftJoinAndSelect('appeal.deanDecidedBy', 'deanDecision')
      .leftJoinAndSelect('appeal.hodAgreedBy', 'hodAgreed')
      .where('appeal.submittedById = :userId', { userId: employee.id });

    if (filters.status) {
      query.andWhere('appeal.status = :status', { status: filters.status });
    }

    const [data, total] = await query
      .orderBy('appeal.submittedAt', 'DESC')
      .skip(filters.skip)
      .take(filters.take)
      .getManyAndCount();

    return { data, total };
  }

  async getAppeal(id: string, user: User): Promise<Appeal> {
    const appeal = await this.appealRepo.findOne({
      where: { id },
      relations: [
        'submittedBy',
        'hodFeedbackBy',
        'deanDecidedBy',
        'hodAgreedBy',
        'managerReview',
        'managerReview.selfReview',
        'managerReview.selfReview.employee',
        'managerReview.selfReview.employee.department',
        'managerReview.selfReview.employee.department.hods',
      ],
    });

    if (!appeal) {
      throw new NotFoundException('Appeal not found');
    }

    // Debug logging
    console.log('🔍 Checking Appeal Permissions:');
    console.log('User ID:', user.id);
    console.log('User Role:', user.role?.name);
    console.log('User isHod:', user.isHod);
    console.log('User isDean:', user.isDean);
    console.log('Employee Dept HODs:', appeal.managerReview?.selfReview?.employee?.department?.hods?.map((h: any) => h.id));
    console.log('Employee Dept ID:', appeal.managerReview?.selfReview?.employee?.department?.id);
    console.log('Appeal submitted by:', appeal.submittedBy.id);

    // Check permissions
    const isEmployee = appeal.submittedBy.id === user.id;
    const isDean = user.isDean && user.role?.name?.toLowerCase() === Role.DEAN.toLowerCase();
    const isAdmin = user.role?.name?.toLowerCase() === Role.ADMIN.toLowerCase();

    let isHod = false;
    if (user.role?.name?.toLowerCase() === Role.HOD.toLowerCase() || user.isHod === true) {
      // Check if this user is HOD of the employee's department
      const employeeDept = appeal.managerReview.selfReview?.employee?.department;
      if (employeeDept?.hods?.some((h: any) => h.id === user.id)) {
        isHod = true;
      }
    }

    console.log('Permission Check Results:');
    console.log('isEmployee:', isEmployee);
    console.log('isHod:', isHod);
    console.log('isDean:', isDean);
    console.log('isAdmin:', isAdmin);

    if (!isEmployee && !isHod && !isDean && !isAdmin) {
      throw new ForbiddenException('You do not have permission to view this appeal');
    }

    return appeal;
  }

  async getPendingCountForDean(deanUser: User): Promise<{ count: number }> {
    if (!deanUser.isDean && deanUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Only Dean can access this');
    }

    // Get all faculty IDs for this dean
    const faculties = await this.facultyRepo.find({
      where: { dean: { id: deanUser.id } },
      select: ['id'],
    });
    const facultyIds = faculties.map(f => f.id);

    if (facultyIds.length === 0) {
      return { count: 0 };
    }

    const count = await this.appealRepo
      .createQueryBuilder('appeal')
      .leftJoin('appeal.managerReview', 'mr')
      .leftJoin('mr.selfReview', 'sr')
      .leftJoin('sr.employee', 'emp')
      .leftJoin('emp.department', 'dept')
      .leftJoin('dept.faculty', 'faculty')
      .where('faculty.id IN (:...facultyIds)', { facultyIds })
      .andWhere('appeal.status IN (:...statuses)', {
        statuses: ['pending-dean-decision']
      })
      .getCount();

    return { count };
  }

  async getPendingCountForHod(hodUser: User): Promise<{ count: number }> {
    if (hodUser.role?.name !== 'HOD' && hodUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Only HOD can access this');
    }

    // Find departments where this user is HOD (HOD can manage multiple departments)
    const departments = await this.departmentRepo.find({
      where: { hods: { id: hodUser.id } },
    });

    if (departments.length === 0) {
      return { count: 0 };
    }

    const departmentIds = departments.map(d => d.id);

    const count = await this.appealRepo
      .createQueryBuilder('appeal')
      .leftJoin('appeal.managerReview', 'mr')
      .leftJoin('mr.selfReview', 'sr')
      .leftJoin('sr.employee', 'emp')
      .where('emp.departmentId IN (:...departmentIds)', { departmentIds })
      .andWhere('appeal.status IN (:...statuses)', {
        statuses: ['pending-hod-feedback', 'pending-hod-agreement']
      })
      .getCount();

    return { count };
  }
}
