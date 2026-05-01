import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as path from 'path';

import { Employee } from '../employees/entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { Attachment } from '../attachments/entities/attachment.entity';
import { User } from '../users/entities/user.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';

@Injectable()
export class HrService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,

    @InjectRepository(Department)
    private readonly deptRepo: Repository<Department>,

    @InjectRepository(Attachment)
    private readonly attachmentRepo: Repository<Attachment>,
  ) {}

  // -------------------------------------------------------
  // 1. HR CREATES EMPLOYEE
  // -------------------------------------------------------
  async createEmployee(dto: CreateEmployeeDto, hrUser: User) {
    const dept = await this.deptRepo.findOne({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      where: { id: dto.departmentId },
      relations: ['manager'],
    });

    if (!dept) throw new NotFoundException('Department not found');

    const employee = this.employeeRepo.create({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      firstName: dto.firstName,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      lastName: dto.lastName,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
      email: dto.email,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
      employeeCode: dto.employeeCode,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
      nationalId: dto.nationalId,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
      address: dto.address,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
      dateOfBirth: dto.dateOfBirth,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
      dateOfHire: dto.dateOfHire,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
      jobTitle: dto.jobTitle,
      createdBy: hrUser,
      manager: dept.manager || undefined,
      department: dept,
      approvalStatus: 'pending',
    });

    return await this.employeeRepo.save(employee);
  }

  // -------------------------------------------------------
  // 2. HR UPLOAD DOCUMENTS
  // -------------------------------------------------------
  async uploadDocuments(
    employeeId: string,
    files: Express.Multer.File[],
    hrUser: User,
  ) {
    const emp = await this.employeeRepo.findOne({
      where: { id: employeeId },
    });

    if (!emp) throw new NotFoundException('Employee not found');

    const attachments = files.map((file) => {
      // Extract filename from the file path (multer stores full path)
      const fileName = path.basename(file.path);
      const fileUrl = `/uploads/${fileName}`;

      return this.attachmentRepo.create({
        ownerType: 'employee',
        ownerId: emp.id,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        fileName: file.originalname,
        fileUrl,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        contentType: file.mimetype,
        uploadedBy: hrUser,
      });
    });

    await this.attachmentRepo.save(attachments);
    return { message: 'Documents uploaded successfully' };
  }

  // -------------------------------------------------------
  // 3. HR VIEW EMPLOYEES THEY CREATED
  // -------------------------------------------------------
  async listMyEmployees(hrUserId: string) {
    return await this.employeeRepo.find({
      where: { createdBy: { id: hrUserId } },
      relations: ['department', 'manager'],
    });
  }

  // -------------------------------------------------------
  // 4. HR UPDATE EMPLOYEE DEPARTMENT
  // -------------------------------------------------------
  async updateEmployeeDepartment(employeeId: string, newDepartmentId: string) {
    const employee = await this.employeeRepo.findOne({
      where: { id: employeeId },
      relations: ['department'],
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    // Find the new department
    const newDept = await this.deptRepo.findOne({
      where: { id: newDepartmentId },
      relations: ['manager'],
    });

    if (!newDept) {
      throw new NotFoundException('Department not found');
    }

    // Update employee's department and manager
    employee.department = newDept;
    employee.manager = newDept.manager || undefined;

    return await this.employeeRepo.save(employee);
  }
}
