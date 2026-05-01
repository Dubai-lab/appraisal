import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';

import { Employee } from '../employees/entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { Faculty } from '../faculties/entities/faculty.entity';
import { Attachment } from '../attachments/entities/attachment.entity';
import { Role } from '../roles/entities/role.entity';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { AdminSettings } from './entities/admin-settings.entity';
import { sendEmail } from 'src/utils/mailer.utils';
import { getAccountCreationTemplate } from 'src/utils/email-templates';
import { UpdateAdminSettingsDto } from './dto/update-admin-settings.dto';
import { UpdateEmailSettingsDto } from './dto/update-email-settings.dto';
import { UpdateAppraisalSettingsDto } from './dto/update-appraisal-settings.dto';
import { UpdateAppearanceSettingsDto } from './dto/update-appearance-settings.dto';
import { UpdateSecuritySettingsDto } from './dto/update-security-settings.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,

    @InjectRepository(Department)
    private readonly deptRepo: Repository<Department>,

    @InjectRepository(Faculty)
    private readonly facultyRepo: Repository<Faculty>,

    @InjectRepository(Attachment)
    private readonly attachmentRepo: Repository<Attachment>,

    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,

    @InjectRepository(AdminSettings)
    private readonly settingsRepo: Repository<AdminSettings>,

    private readonly usersService: UsersService,
    private readonly config: ConfigService,
  ) {}

  private getDefaultUserPassword(): string {
    return (
      this.config.get<string>('DEFAULT_EMPLOYEE_PASSWORD') ||
      this.config.get<string>('DEFAULT_USER_PASSWORD') ||
      'Password@123'
    );
  }

  // --------------------- CREATE HR ---------------------
  async createHr(payload: {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) {
    const existing = await this.usersService.findByEmail(payload.email);
    if (existing) throw new ConflictException('Email already exists');

    // Find the HR role
    const hrRole = await this.roleRepo.findOne({
      where: { name: 'hr' },
    });
    if (!hrRole) throw new NotFoundException('HR role not found in database');

    const passwordPlain = this.getDefaultUserPassword();
    const passwordHash = await bcrypt.hash(passwordPlain, 10);

    const userPartial: Partial<User> = {
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone,
      passwordHash,
      mustChangePassword: true,
      defaultPasswordUsed: true,
      isActive: true,
      role: hrRole,
    };

    const user = await this.usersService.createUser(userPartial);

    const htmlContent = getAccountCreationTemplate(
      payload.firstName,
      'HR',
      passwordPlain,
      process.env.FRONTEND_URL || 'https://appraisal.university.edu',
    );

    await sendEmail(
      payload.email,
      'HR Account Created - Appraisal System',
      `Hello ${payload.firstName}, your HR account has been created.\nPassword: ${passwordPlain}`,
      htmlContent,
    );

    return { message: 'HR created successfully', user };
  }

  // --------------------- CREATE VICE CHANCELLOR ---------------------
  async createViceChancellor(payload: {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) {
    const existing = await this.usersService.findByEmail(payload.email);
    if (existing) throw new ConflictException('Email already exists');

    // Find the VICE_CHANCELLOR role
    const viceChanRole = await this.roleRepo.findOne({
      where: { name: 'vice-chancellor' },
    });
    if (!viceChanRole)
      throw new NotFoundException('Vice Chancellor role not found in database');

    const passwordPlain = this.getDefaultUserPassword();
    const passwordHash = await bcrypt.hash(passwordPlain, 10);

    const userPartial: Partial<User> = {
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone,
      passwordHash,
      mustChangePassword: true,
      defaultPasswordUsed: true,
      isActive: true,
      role: viceChanRole,
    };

    const user = await this.usersService.createUser(userPartial);

    const htmlContent = getAccountCreationTemplate(
      payload.firstName,
      'Vice Chancellor',
      passwordPlain,
      process.env.FRONTEND_URL || 'https://appraisal.university.edu',
    );

    await sendEmail(
      payload.email,
      'Vice Chancellor Account Created - Appraisal System',
      `Hello ${payload.firstName}, your Vice Chancellor account has been created.\nPassword: ${passwordPlain}`,
      htmlContent,
    );

    return { message: 'Vice Chancellor created successfully', user };
  }

  // --------------------- CREATE DEAN ---------------------
  async createDean(payload: {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) {
    const existing = await this.usersService.findByEmail(payload.email);
    if (existing) throw new ConflictException('Email already exists');

    // Find the DEAN role
    const deanRole = await this.roleRepo.findOne({
      where: { name: 'dean' },
    });
    if (!deanRole)
      throw new NotFoundException('Dean role not found in database');

    const passwordPlain = this.getDefaultUserPassword();
    const passwordHash = await bcrypt.hash(passwordPlain, 10);

    const userPartial: Partial<User> = {
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone,
      passwordHash,
      mustChangePassword: true,
      defaultPasswordUsed: true,
      isActive: true,
      isDean: true,
      role: deanRole,
    };

    const user = await this.usersService.createUser(userPartial);

    const htmlContent = getAccountCreationTemplate(
      payload.firstName,
      'Dean',
      passwordPlain,
      process.env.FRONTEND_URL || 'https://appraisal.university.edu',
    );

    await sendEmail(
      payload.email,
      'Dean Account Created - Appraisal System',
      `Hello ${payload.firstName}, your Dean account has been created.\nPassword: ${passwordPlain}`,
      htmlContent,
    );

    return { message: 'Dean created successfully', user };
  }

  // --------------------- CREATE HOD ---------------------
  async createHod(payload: {
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) {
    const existing = await this.usersService.findByEmail(payload.email);
    if (existing) throw new ConflictException('Email already exists');

    // Find the HOD role
    const hodRole = await this.roleRepo.findOne({
      where: { name: 'hod' },
    });
    if (!hodRole) throw new NotFoundException('HOD role not found in database');

    const passwordPlain = this.getDefaultUserPassword();
    const passwordHash = await bcrypt.hash(passwordPlain, 10);

    const userPartial: Partial<User> = {
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone,
      passwordHash,
      mustChangePassword: true,
      defaultPasswordUsed: true,
      isActive: true,
      isHod: true,
      role: hodRole,
    };

    const user = await this.usersService.createUser(userPartial);

    const htmlContent = getAccountCreationTemplate(
      payload.firstName,
      'Head of Department',
      passwordPlain,
      process.env.FRONTEND_URL || 'https://appraisal.university.edu',
    );

    await sendEmail(
      payload.email,
      'HOD Account Created - Appraisal System',
      `Hello ${payload.firstName}, your Head of Department account has been created.\nPassword: ${passwordPlain}`,
      htmlContent,
    );

    return { message: 'HOD created successfully', user };
  }

  // --------------------- CREATE DEPARTMENT ---------------------
  async createDepartment(payload: {
    name: string;
    code: string;
    description?: string;
    facultyId?: string;
    hodId?: string;
    managerId?: string;
  }) {
    const nameExists = await this.deptRepo.findOne({
      where: { name: payload.name },
    });
    if (nameExists)
      throw new ConflictException('Department name already exists');

    const codeExists = await this.deptRepo.findOne({
      where: { code: payload.code },
    });
    if (codeExists)
      throw new ConflictException('Department code already exists');

    let faculty: Faculty | undefined = undefined;
    if (payload.facultyId) {
      const foundFaculty = await this.facultyRepo.findOne({
        where: { id: payload.facultyId },
      });
      if (!foundFaculty) {
        throw new NotFoundException('Faculty not found');
      }
      faculty = foundFaculty;
    }

    let hod: User | undefined = undefined;
    if (payload.hodId) {
      const foundHod = await this.usersService.findById(payload.hodId);
      if (!foundHod) {
        throw new NotFoundException('HOD not found');
      }
      hod = foundHod;
    }

    let manager: User | undefined = undefined;
    if (payload.managerId) {
      const found = await this.usersService.findById(payload.managerId);
      if (!found) {
        throw new NotFoundException('Manager not found');
      }
      manager = found;
    }

    const dept = this.deptRepo.create({
      name: payload.name,
      code: payload.code,
      description: payload.description,
      faculty,
      hods: hod ? [hod] : undefined,
      manager,
    });

    await this.deptRepo.save(dept);

    return { message: 'Department created', dept };
  }

  // --------------------- LIST PENDING EMPLOYEES ---------------------
  async listPendingEmployees() {
    return this.employeeRepo.find({
      where: { approvalStatus: 'pending' },
      relations: ['createdBy', 'department', 'manager'],
    });
  }

  // --------------------- GET EMPLOYEE DETAILS ---------------------
  async getEmployeeDetails(employeeId: string) {
    const emp = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['user', 'department', 'manager', 'createdBy'],
    });

    if (!emp) throw new NotFoundException('Employee not found');

    const attachments = await this.attachmentRepo.find({
      where: { ownerType: 'employee', ownerId: emp.id },
    });

    return { employee: emp, attachments };
  }

  // --------------------- APPROVE EMPLOYEE ---------------------
  async approveEmployee(employeeId: string, dto?: { welcomeMessage?: string }) {
    const emp = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['createdBy', 'user'],
    });

    if (!emp) throw new NotFoundException('Employee not found');
    if (!emp.email) throw new BadRequestException('Employee email missing');
    if (emp.approvalStatus === 'approved')
      throw new BadRequestException('Employee already approved');

    const existing = await this.usersService.findByEmail(emp.email);
    
    let user = existing;
    let passwordPlain: string;

    if (existing) {
      // If user already exists, just link them to the employee
      emp.user = existing;
      passwordPlain = '[Previously sent password]';
    } else {
      // Create a new user account
      passwordPlain = this.getDefaultUserPassword();
      const passwordHash = await bcrypt.hash(passwordPlain, 10);

      const employeeRole = await this.roleRepo.findOne({
        where: { name: 'employee' },
      });
      if (!employeeRole)
        throw new NotFoundException('Employee role not found in database');

      const userPartial: Partial<User> = {
        email: emp.email,
        firstName: emp.firstName,
        lastName: emp.lastName,
        phone: emp.nationalId ?? undefined,
        passwordHash,
        mustChangePassword: true,
        defaultPasswordUsed: true,
        isActive: true,
        role: employeeRole,
      };

      user = await this.usersService.createUser(userPartial);
      emp.user = user;
    }

    emp.approvalStatus = 'approved';

    await this.employeeRepo.save(emp);

    await sendEmail(
      emp.email,
      'Your Account Has Been Approved',
      `${dto?.welcomeMessage ?? `Hello ${emp.firstName},`}\nYour account is approved.\nEmail: ${emp.email}\nPassword: ${passwordPlain}`,
    );

    return { message: 'Employee approved successfully', employee: emp };
  }

  // --------------------- REJECT EMPLOYEE ---------------------
  async rejectEmployee(employeeId: string, reason: string) {
    const emp = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['createdBy'],
    });

    if (!emp) throw new NotFoundException('Employee not found');
    if (emp.approvalStatus === 'approved')
      throw new BadRequestException('Employee already approved');

    emp.approvalStatus = 'rejected';
    emp.rejectionReason = reason;

    await this.employeeRepo.save(emp);

    if (emp.email) {
      await sendEmail(
        emp.email,
        'Registration Rejected',
        `Hello ${emp.firstName}, your registration was rejected.\nReason: ${reason}`,
      );
    }

    if (emp.createdBy?.email) {
      await sendEmail(
        emp.createdBy.email,
        'Employee Registration Rejected',
        `The registration for ${emp.firstName} ${emp.lastName} was rejected.\nReason: ${reason}`,
      );
    }

    return { message: 'Employee rejected', employee: emp };
  }

  // --------------------- DASHBOARD STATISTICS ---------------------
  async getDashboardStats() {
    // Count total users by role
    const users = await this.usersService.getAllUsers();
    const totalUsers = users.length;

    // Count pending employees
    const pendingEmployees = await this.employeeRepo.count({
      where: { approvalStatus: 'pending' },
    });

    // Count approved employees
    const approvedEmployees = await this.employeeRepo.count({
      where: { approvalStatus: 'approved' },
    });

    // Count faculties
    const totalFaculties = await this.facultyRepo.count();

    // Count departments
    const totalDepartments = await this.deptRepo.count();

    // Count by role
    const deans = users.filter((u) => u.role?.name === 'dean').length;
    const hods = users.filter((u) => u.role?.name === 'hod').length;
    const hrs = users.filter((u) => u.role?.name === 'hr').length;
    const managers = users.filter((u) => u.role?.name === 'manager').length;
    const employees = users.filter((u) => u.role?.name === 'employee').length;

    return {
      totalUsers,
      totalFaculties,
      totalDepartments,
      deans,
      hods,
      hrs,
      managers,
      employees,
      approvedEmployees,
      pendingEmployees,
      rejectedEmployees: await this.employeeRepo.count({
        where: { approvalStatus: 'rejected' },
      }),
    };
  }

  // --------------------- GET ALL USERS (with filtering) ---------------------
  async getAllUsersWithDetails(
    skip: number = 0,
    take: number = 50,
    role?: string,
  ) {
    const query = this.usersService.getUsersQuery();

    if (role) {
      query.where('role.name = :role', { role });
    }

    const [users, total] = await Promise.all([
      query.skip(skip).take(take).getMany(),
      query.getCount(),
    ]);

    return { users, total, skip, take };
  }

  // --------------------- GET SYSTEM OVERVIEW ---------------------
  async getSystemOverview() {
    const stats = await this.getDashboardStats();
    const recentUsers = await this.usersService.getRecentUsers(10);
    const recentEmployees = await this.employeeRepo.find({
      order: { createdAt: 'DESC' },
      take: 10,
      relations: ['department', 'manager', 'createdBy'],
    });

    return {
      statistics: stats,
      recentUsers,
      recentEmployees,
      timestamp: new Date(),
    };
  }

  // --------------------- ADMIN SETTINGS ---------------------
  async getAdminSettings() {
    const settings = await this.settingsRepo.find();
    if (settings.length === 0) {
      throw new NotFoundException('Settings not configured');
    }
    return settings[0];
  }

  async updateAdminSettings(updateSettingsDto: UpdateAdminSettingsDto) {
    const allSettings = await this.settingsRepo.find();
    let settings = allSettings.length > 0 ? allSettings[0] : null;

    if (!settings) {
      settings = this.settingsRepo.create({
        ...updateSettingsDto,
      });
    } else {
      Object.assign(settings, updateSettingsDto);
    }

    return await this.settingsRepo.save(settings);
  }

  async getEmailSettings() {
    const settings = await this.getAdminSettings();
    return {
      host: settings.emailHost,
      port: settings.emailPort,
      user: settings.emailUser,
      // Don't expose password
      secure: settings.emailSecure,
    };
  }

  async updateEmailSettings(emailSettingsDto: UpdateEmailSettingsDto) {
    const settings = await this.getAdminSettings();
    if (emailSettingsDto.host) {
      settings.emailHost = emailSettingsDto.host;
    }
    if (emailSettingsDto.port) {
      settings.emailPort = emailSettingsDto.port;
    }
    if (emailSettingsDto.user) {
      settings.emailUser = emailSettingsDto.user;
    }
    if (emailSettingsDto.password) {
      settings.emailPassword = emailSettingsDto.password;
    }
    if (emailSettingsDto.secure !== undefined) {
      settings.emailSecure = emailSettingsDto.secure;
    }

    return await this.settingsRepo.save(settings);
  }

  async getAppraisalSettings() {
    const settings = await this.getAdminSettings();
    return {
      startDate: settings.appraisalStartDate,
      endDate: settings.appraisalEndDate,
      status: settings.appraisalStatus,
    };
  }

  async updateAppraisalSettings(
    appraisalSettingsDto: UpdateAppraisalSettingsDto,
  ) {
    const settings = await this.getAdminSettings();
    if (appraisalSettingsDto.startDate) {
      settings.appraisalStartDate = new Date(appraisalSettingsDto.startDate);
    }
    if (appraisalSettingsDto.endDate) {
      settings.appraisalEndDate = new Date(appraisalSettingsDto.endDate);
    }
    if (appraisalSettingsDto.status) {
      settings.appraisalStatus = appraisalSettingsDto.status;
    }

    return await this.settingsRepo.save(settings);
  }

  async getAppearanceSettings() {
    const settings = await this.getAdminSettings();
    return {
      themeName: settings.themeName,
      primaryColor: settings.primaryColor,
      logoUrl: settings.logoUrl,
      schoolName: settings.schoolName,
      schoolAddress: settings.schoolAddress,
    };
  }

  async updateAppearanceSettings(
    appearanceSettingsDto: UpdateAppearanceSettingsDto,
  ) {
    const settings = await this.getAdminSettings();
    if (appearanceSettingsDto.themeName) {
      settings.themeName = appearanceSettingsDto.themeName;
    }
    if (appearanceSettingsDto.primaryColor) {
      settings.primaryColor = appearanceSettingsDto.primaryColor;
    }
    if (appearanceSettingsDto.logoUrl) {
      settings.logoUrl = appearanceSettingsDto.logoUrl;
    }
    if (appearanceSettingsDto.schoolName) {
      settings.schoolName = appearanceSettingsDto.schoolName;
    }
    if (appearanceSettingsDto.schoolAddress) {
      settings.schoolAddress = appearanceSettingsDto.schoolAddress;
    }

    return await this.settingsRepo.save(settings);
  }

  async getSecuritySettings() {
    const settings = await this.getAdminSettings();
    return {
      sessionTimeout: settings.sessionTimeout,
      maxLoginAttempts: settings.maxLoginAttempts,
      passwordExpiryDays: settings.passwordExpiryDays,
      requireMfa: settings.requireMfa,
    };
  }

  async updateSecuritySettings(securitySettingsDto: UpdateSecuritySettingsDto) {
    const settings = await this.getAdminSettings();
    if (securitySettingsDto.sessionTimeout) {
      settings.sessionTimeout = securitySettingsDto.sessionTimeout;
    }
    if (securitySettingsDto.maxLoginAttempts) {
      settings.maxLoginAttempts = securitySettingsDto.maxLoginAttempts;
    }
    if (securitySettingsDto.passwordExpiryDays !== undefined) {
      settings.passwordExpiryDays = securitySettingsDto.passwordExpiryDays;
    }
    if (securitySettingsDto.requireMfa !== undefined) {
      settings.requireMfa = securitySettingsDto.requireMfa;
    }

    return await this.settingsRepo.save(settings);
  }
}
