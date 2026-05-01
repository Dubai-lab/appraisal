import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Faculty } from './entities/faculty.entity';
import { User } from '../users/entities/user.entity';
import { Department } from '../departments/entities/department.entity';
import { SelfReview } from '../reviews/entities/self-review.entity';
import { Employee } from '../employees/entities/employee.entity';
import { CreateFacultyDto } from './dto/create-faculty.dto';
import { UpdateFacultyDto } from './dto/update-faculty.dto';

@Injectable()
export class FacultiesService {
  constructor(
    @InjectRepository(Faculty)
    private readonly facultyRepo: Repository<Faculty>,

    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,

    @InjectRepository(Department)
    private readonly deptRepo: Repository<Department>,

    @InjectRepository(SelfReview)
    private readonly selfReviewRepo: Repository<SelfReview>,

    @InjectRepository(Employee)
    private readonly empRepo: Repository<Employee>,
  ) {}

  // =====================================================
  // CREATE FACULTY
  // =====================================================
  async create(dto: CreateFacultyDto): Promise<Faculty> {
    // Check if faculty name already exists
    const nameExists = await this.facultyRepo.findOne({
      where: { name: dto.name },
    });
    if (nameExists) {
      throw new ConflictException('Faculty name already exists');
    }

    // Check if faculty code already exists
    const codeExists = await this.facultyRepo.findOne({
      where: { code: dto.code },
    });
    if (codeExists) {
      throw new ConflictException('Faculty code already exists');
    }

    let dean: User | undefined;
    if (dto.deanId) {
      const deanUser = await this.usersRepo.findOne({
        where: { id: dto.deanId },
      });
      if (!deanUser) {
        throw new NotFoundException('User not found for Dean assignment');
      }
      dean = deanUser;
    }

    const faculty = this.facultyRepo.create({
      name: dto.name,
      code: dto.code,
      description: dto.description,
      dean,
    });

    return await this.facultyRepo.save(faculty);
  }

  // =====================================================
  // GET ALL FACULTIES
  // =====================================================
  async findAll(skip: number = 0, take: number = 25) {
    const [faculties, total] = await this.facultyRepo.findAndCount({
      relations: ['dean', 'departments'],
      skip,
      take,
      order: { createdAt: 'DESC' },
    });

    return {
      data: faculties,
      total,
      skip,
      take,
    };
  }

  // =====================================================
  // GET SINGLE FACULTY
  // =====================================================
  async findOne(id: string): Promise<Faculty> {
    const faculty = await this.facultyRepo.findOne({
      where: { id },
      relations: ['dean', 'departments', 'departments.hods'],
    });

    if (!faculty) {
      throw new NotFoundException('Faculty not found');
    }

    return faculty;
  }

  // =====================================================
  // UPDATE FACULTY
  // =====================================================
  async update(id: string, dto: UpdateFacultyDto): Promise<Faculty> {
    const faculty = await this.findOne(id);

    if (dto.name && dto.name !== faculty.name) {
      const nameExists = await this.facultyRepo.findOne({
        where: { name: dto.name },
      });
      if (nameExists) {
        throw new ConflictException('Faculty name already exists');
      }
      faculty.name = dto.name;
    }

    if (dto.code && dto.code !== faculty.code) {
      const codeExists = await this.facultyRepo.findOne({
        where: { code: dto.code },
      });
      if (codeExists) {
        throw new ConflictException('Faculty code already exists');
      }
      faculty.code = dto.code;
    }

    if (dto.description !== undefined) {
      faculty.description = dto.description;
    }

    if (dto.deanId) {
      const dean = await this.usersRepo.findOne({
        where: { id: dto.deanId },
      });
      if (!dean) {
        throw new NotFoundException('User not found for Dean assignment');
      }
      faculty.dean = dean;
    }

    return await this.facultyRepo.save(faculty);
  }

  // =====================================================
  // ASSIGN DEAN TO FACULTY
  // =====================================================
  async assignDean(facultyId: string, userId: string): Promise<Faculty> {
    const faculty = await this.findOne(facultyId);

    if (!userId) {
      faculty.dean = undefined;
      return await this.facultyRepo.save(faculty);
    }

    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    faculty.dean = user;
    return await this.facultyRepo.save(faculty);
  }

  // =====================================================
  // GET DEPARTMENTS IN FACULTY
  // =====================================================
  async getDepartments(facultyId: string) {
    const faculty = await this.findOne(facultyId);

    const departments = await this.deptRepo.find({
      where: { faculty: { id: facultyId } },
      relations: ['hod', 'manager'],
    });

    return {
      faculty: {
        id: faculty.id,
        name: faculty.name,
        code: faculty.code,
        dean: faculty.dean,
      },
      departments,
      total: departments.length,
    };
  }

  // =====================================================
  // DELETE FACULTY
  // =====================================================
  async remove(id: string): Promise<{ message: string }> {
    const faculty = await this.findOne(id);

    // Get all departments in this faculty
    const departments = await this.deptRepo.find({
      where: { faculty: { id } },
      relations: ['employees'],
    });

    // For each department, delete all related data in the correct order
    for (const dept of departments) {
      // Delete self_reviews for all employees in this department
      for (const emp of dept.employees) {
        await this.selfReviewRepo.delete({ employee: { id: emp.id } });
      }

      // Delete the department (which will cascade to employees)
      await this.deptRepo.remove(dept);
    }

    // Now delete the faculty
    await this.facultyRepo.remove(faculty);
    return { message: 'Faculty deleted successfully' };
  }

  // =====================================================
  // GET FACULTY STATISTICS
  // =====================================================
  async getFacultyStats(facultyId: string) {
    const faculty = await this.findOne(facultyId);

    const departments = await this.deptRepo.find({
      where: { faculty: { id: facultyId } },
      relations: ['employees'],
    });

    const totalDepartments = departments.length;
    const totalEmployees = departments.reduce(
      (sum, dept) => sum + (dept.employees?.length || 0),
      0,
    );

    return {
      faculty: {
        id: faculty.id,
        name: faculty.name,
        code: faculty.code,
        dean: faculty.dean,
      },
      statistics: {
        totalDepartments,
        totalEmployees,
        createdAt: faculty.createdAt,
        updatedAt: faculty.updatedAt,
      },
    };
  }
}
