import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Department } from './entities/department.entity';
import { User } from '../users/entities/user.entity';
import { Faculty } from '../faculties/entities/faculty.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department)
    private readonly deptRepo: Repository<Department>,

    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,

    @InjectRepository(Faculty)
    private readonly facultyRepo: Repository<Faculty>,
  ) {}

  // ---------------------------------------------
  // CREATE DEPARTMENT
  // ---------------------------------------------
  async create(dto: CreateDepartmentDto) {
    const nameExists = await this.deptRepo.findOne({
      where: { name: dto.name },
    });
    if (nameExists)
      throw new ConflictException('Department name already exists');

    const codeExists = await this.deptRepo.findOne({
      where: { code: dto.code },
    });
    if (codeExists)
      throw new ConflictException('Department code already exists');

    let manager: User | null = null;
    if (dto.managerId) {
      manager = await this.usersRepo.findOne({ where: { id: dto.managerId } });
      if (!manager) throw new NotFoundException('Manager not found');
    }

    let hods: User[] = [];
    if (dto.hodId) {
      const hod = await this.usersRepo.findOne({ where: { id: dto.hodId } });
      if (!hod) throw new NotFoundException('HOD not found');
      hods = [hod];
    }

    let faculty: Faculty | null = null;
    if (dto.facultyId) {
      faculty = await this.facultyRepo.findOne({ where: { id: dto.facultyId } });
      if (!faculty) throw new NotFoundException('Faculty not found');
    }

    const dept = this.deptRepo.create({
      name: dto.name,
      code: dto.code,
      description: dto.description,
      manager: manager || undefined,
      hods: hods.length > 0 ? hods : undefined,
      faculty: faculty || undefined,
    });

    return await this.deptRepo.save(dept);
  }

  // ---------------------------------------------
  // GET ALL DEPARTMENTS
  // ---------------------------------------------
  findAll() {
    return this.deptRepo.find({ relations: ['manager', 'hods', 'faculty'] });
  }

  // ---------------------------------------------
  // GET SINGLE DEPARTMENT
  // ---------------------------------------------
  async findOne(id: string) {
    const dept = await this.deptRepo.findOne({
      where: { id },
      relations: ['manager', 'hods', 'faculty'],
    });

    if (!dept) throw new NotFoundException('Department not found');

    return dept;
  }

  // ---------------------------------------------
  // UPDATE DEPARTMENT
  // ---------------------------------------------
  async update(id: string, dto: UpdateDepartmentDto) {
    const dept = await this.findOne(id);

    if (dto.managerId) {
      const manager = await this.usersRepo.findOne({
        where: { id: dto.managerId },
      });
      if (!manager) throw new NotFoundException('Manager not found');
      dept.manager = manager;
    }

    if (dto.hodId) {
      const hod = await this.usersRepo.findOne({
        where: { id: dto.hodId },
      });
      if (!hod) throw new NotFoundException('HOD not found');
      dept.hods = [hod];
    }

    if (dto.facultyId) {
      const faculty = await this.facultyRepo.findOne({
        where: { id: dto.facultyId },
      });
      if (!faculty) throw new NotFoundException('Faculty not found');
      dept.faculty = faculty;
    }

    if (dto.name) dept.name = dto.name;
    if (dto.code) dept.code = dto.code;
    if (dto.description) dept.description = dto.description;

    return this.deptRepo.save(dept);
  }

  // =====================================================
  // GET DEPARTMENTS BY FACULTY
  // =====================================================
  async getByFaculty(facultyId: string) {
    const faculties = await this.deptRepo.find({
      where: { faculty: { id: facultyId } },
      relations: ['manager', 'hods', 'faculty'],
    });

    return faculties;
  }

  // =====================================================
  // GET DEPARTMENT BY HOD
  // =====================================================
  async getByHod(hodId: string) {
    const dept = await this.deptRepo.findOne({
      where: { hods: { id: hodId } },
      relations: ['manager', 'hods', 'faculty'],
    });

    // Return null instead of throwing error - let controller handle the response
    return dept || null;
  }

  // =====================================================
  // GET ALL DEPARTMENTS BY HOD (Multiple departments support)
  // =====================================================
  async getAllByHod(hodId: string) {
    const depts = await this.deptRepo.find({
      where: { hods: { id: hodId } },
      relations: ['manager', 'hods', 'faculty'],
    });

    return depts || [];
  }

  // =====================================================
  // ASSIGN HOD TO DEPARTMENT
  // =====================================================
  async assignHod(deptId: string, userId: string) {
    const dept = await this.deptRepo.findOne({
      where: { id: deptId },
      relations: ['hods'],
    });

    if (!dept) throw new NotFoundException('Department not found');

    if (!userId) {
      dept.hods = [];
      return await this.deptRepo.save(dept);
    }

    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // Add to the hods array if not already there
    if (!dept.hods) {
      dept.hods = [];
    }
    const hodExists = dept.hods.some((h: any) => h.id === userId);
    if (!hodExists) {
      dept.hods.push(user);
    }

    return await this.deptRepo.save(dept);
  }

  // ---------------------------------------------
  // DELETE DEPARTMENT
  // ---------------------------------------------
  async remove(id: string) {
    const dept = await this.findOne(id);
    await this.deptRepo.remove(dept);
    return { message: 'Department deleted' };
  }
}
