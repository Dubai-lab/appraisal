import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { User } from '../users/entities/user.entity';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
    @InjectRepository(Department)
    private readonly departmentRepo: Repository<Department>,
  ) {}

  // ---------------------------------------------------------
  // GET EMPLOYEE BY USER ID
  // ---------------------------------------------------------
  async getEmployeeByUserId(userId: string) {
    const employee = await this.employeeRepo.findOne({
      where: { user: { id: userId } },
      relations: ['user', 'department', 'manager', 'createdBy'],
    });

    if (!employee) {
      throw new NotFoundException('Employee profile not found');
    }

    return employee;
  }

  // ---------------------------------------------------------
  // GET EMPLOYEE BY ID
  // ---------------------------------------------------------
  async getEmployeeById(id: string) {
    const employee = await this.employeeRepo.findOne({
      where: { id },
      relations: ['user', 'department', 'manager', 'createdBy'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  // ---------------------------------------------------------
  // GET ALL EMPLOYEES (with filters)
  // ---------------------------------------------------------
  async findAll(filter?: {
    search?: string;
    departmentId?: string;
    approvalStatus?: string;
    skip?: number;
    take?: number;
  }) {
    const qb = this.employeeRepo
      .createQueryBuilder('employee')
      .leftJoinAndSelect('employee.user', 'user')
      .leftJoinAndSelect('employee.department', 'department')
      .leftJoinAndSelect('employee.manager', 'manager');

    if (filter?.search) {
      qb.andWhere(
        '(employee.firstName ILIKE :search OR employee.lastName ILIKE :search OR employee.email ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    if (filter?.departmentId) {
      qb.andWhere('employee.departmentId = :deptId', {
        deptId: filter.departmentId,
      });
    }

    if (filter?.approvalStatus) {
      qb.andWhere('employee.approvalStatus = :status', {
        status: filter.approvalStatus,
      });
    }

    const skip = filter?.skip ?? 0;
    const take = filter?.take ?? 25;

    qb.orderBy('employee.createdAt', 'DESC').skip(skip).take(take);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, skip, take };
  }

  // ---------------------------------------------------------
  // GET APPROVED EMPLOYEES ONLY
  // ---------------------------------------------------------
  async getApprovedEmployees(filter?: {
    departmentId?: string;
    skip?: number;
    take?: number;
  }) {
    return this.findAll({
      approvalStatus: 'approved',
      departmentId: filter?.departmentId,
      skip: filter?.skip,
      take: filter?.take,
    });
  }

  // ---------------------------------------------------------
  // GET EMPLOYEES BY DEPARTMENT
  // ---------------------------------------------------------
  async getEmployeesByDepartment(departmentId: string) {
    const result = await this.findAll({
      departmentId,
      approvalStatus: 'approved',
    });
    // Return just the data array, not the pagination wrapper
    return result.data;
  }

  // ---------------------------------------------------------
  // GET EMPLOYEES BY MANAGER
  // ---------------------------------------------------------
  async getEmployeesByManager(managerId: string) {
    const employees = await this.employeeRepo
      .createQueryBuilder('employee')
      .leftJoinAndSelect('employee.user', 'user')
      .leftJoinAndSelect('employee.department', 'department')
      .where('employee.managerId = :managerId', { managerId })
      .andWhere('employee.approvalStatus = :status', { status: 'approved' })
      .orderBy('employee.createdAt', 'DESC')
      .getMany();

    return employees;
  }

  // ---------------------------------------------------------
  // GET EMPLOYEE PROFILE (Employee self-access)
  // ---------------------------------------------------------
  async getMyProfile(user: User) {
    return this.getEmployeeByUserId(user.id);
  }

  // ---------------------------------------------------------
  // UPDATE EMPLOYEE PROFILE (Basic fields only)
  // ---------------------------------------------------------
  async updateProfile(
    employeeId: string,
    updates: Partial<Employee>,
    updatedBy: User,
  ) {
    const employee = await this.getEmployeeById(employeeId);

    // Only self or admin can update
    if (
      employee.user?.id !== updatedBy.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      updatedBy.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException('Cannot update other employees profile');
    }

    // Only allow certain fields to be updated by employee
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (updatedBy.role?.name === Role.EMPLOYEE) {
      // Employees can only update these fields
      if (updates.address !== undefined) employee.address = updates.address;
      if (updates.dateOfBirth !== undefined)
        employee.dateOfBirth = updates.dateOfBirth;
      if (updates.nationalId !== undefined)
        employee.nationalId = updates.nationalId;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    } else if (updatedBy.role?.name === Role.ADMIN) {
      // Admins can update more fields
      if (updates.firstName !== undefined)
        employee.firstName = updates.firstName;
      if (updates.lastName !== undefined) employee.lastName = updates.lastName;
      if (updates.email !== undefined) employee.email = updates.email;
      if (updates.employeeCode !== undefined)
        employee.employeeCode = updates.employeeCode;
      if (updates.jobTitle !== undefined) employee.jobTitle = updates.jobTitle;
      if (updates.salaryLevel !== undefined)
        employee.salaryLevel = updates.salaryLevel;
      if (updates.employmentType !== undefined)
        employee.employmentType = updates.employmentType;
      if (updates.address !== undefined) employee.address = updates.address;
      if (updates.dateOfBirth !== undefined)
        employee.dateOfBirth = updates.dateOfBirth;
      if (updates.dateOfHire !== undefined)
        employee.dateOfHire = updates.dateOfHire;
      if (updates.nationalId !== undefined)
        employee.nationalId = updates.nationalId;
    }

    return await this.employeeRepo.save(employee);
  }

  // ---------------------------------------------------------
  // GET EMPLOYEE STATISTICS
  // ---------------------------------------------------------
  async getEmployeeStats() {
    const [total, approved, pending, rejected] = await Promise.all([
      this.employeeRepo.count(),
      this.employeeRepo.count({ where: { approvalStatus: 'approved' } }),
      this.employeeRepo.count({ where: { approvalStatus: 'pending' } }),
      this.employeeRepo.count({ where: { approvalStatus: 'rejected' } }),
    ]);

    return {
      total,
      approved,
      pending,
      rejected,
    };
  }

  // ---------------------------------------------------------
  // SEARCH EMPLOYEES
  // ---------------------------------------------------------
  async searchEmployees(searchTerm: string) {
    const result = await this.findAll({
      search: searchTerm,
      approvalStatus: 'approved',
    });
    // Return just the data array, not the pagination wrapper
    return result.data;
  }

  // ---------------------------------------------------------
  // HOD TRANSFER EMPLOYEE BETWEEN DEPARTMENTS
  // ---------------------------------------------------------
  async hodTransferEmployeeDepartment(
    employeeId: string,
    newDepartmentId: string,
    hodUser: User,
  ) {
    // Fetch employee with current department
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['user', 'department', 'manager', 'createdBy'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Verify the employee's current department exists (if assigned)
    if (!employee.department) {
      throw new ForbiddenException(
        'Cannot transfer unassigned employee. Only HR can reassign unassigned employees.',
      );
    }

    // Fetch HOD's departments to check permissions
    const hodDepartments = await this.departmentRepo
      .createQueryBuilder('department')
      .leftJoinAndSelect('department.hods', 'hods')
      .where('hods.id = :hodId', { hodId: hodUser.id })
      .getMany();

    // Check if employee's current department is managed by this HOD
    const isCurrentDepartmentManaged = hodDepartments.some(
      (dept) => dept.id === employee.department?.id,
    );

    if (!isCurrentDepartmentManaged) {
      throw new ForbiddenException(
        'You can only transfer employees from your own department',
      );
    }

    // Check if new department is managed by this HOD
    const isNewDepartmentManaged = hodDepartments.some(
      (dept) => dept.id === newDepartmentId,
    );

    if (!isNewDepartmentManaged) {
      throw new ForbiddenException(
        'You can only transfer employees to your managed departments',
      );
    }

    // Prevent transfer to same department
    if (employee.department.id === newDepartmentId) {
      throw new ForbiddenException('Employee is already in this department');
    }

    // Fetch new department with manager
    const newDept = await this.departmentRepo.findOne({
      where: { id: newDepartmentId },
      relations: ['manager'],
    });

    if (!newDept) {
      throw new NotFoundException('New department not found');
    }

    // Perform the transfer
    employee.department = newDept;
    employee.manager = newDept.manager || undefined;

    return await this.employeeRepo.save(employee);
  }
}
