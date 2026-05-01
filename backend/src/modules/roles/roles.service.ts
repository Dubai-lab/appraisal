import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { Role as RoleEnum } from 'src/common/enums/role.enum';

@Injectable()
export class RolesService implements OnModuleInit {
  private readonly logger = new Logger(RolesService.name);

  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  // ---------------------------------------------------------
  // ON MODULE INIT - SEED DEFAULT ROLES
  // ---------------------------------------------------------
  async onModuleInit() {
    await this.seedDefaultRoles();
  }

  // ---------------------------------------------------------
  // SEED DEFAULT ROLES
  // ---------------------------------------------------------
  async seedDefaultRoles() {
    const defaultRoles = [
      {
        name: RoleEnum.ADMIN,
        description: 'System administrator with full access',
      },
      {
        name: RoleEnum.DEAN,
        description: 'Faculty dean managing faculty and departments',
      },
      {
        name: RoleEnum.HOD,
        description: 'Head of Department managing department operations',
      },
      {
        name: RoleEnum.HR,
        description: 'Human Resources staff managing employees',
      },
      {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        name: RoleEnum.VICE_CHANCELLOR,
        description:
          'Vice Chancellor monitoring all users performance and reviews',
      },
      {
        name: RoleEnum.EMPLOYEE,
        description: 'Regular employee undergoing appraisal',
      },
    ];

    for (const roleData of defaultRoles) {
      const existing = await this.roleRepo.findOne({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        where: { name: roleData.name },
      });

      if (!existing) {
        const role = this.roleRepo.create(roleData);
        await this.roleRepo.save(role);
        this.logger.log(`✓ Role "${roleData.name}" seeded successfully`);
      } else {
        this.logger.debug(`Role "${roleData.name}" already exists, skipping`);
      }
    }
  }

  // ---------------------------------------------------------
  // GET ALL ROLES
  // ---------------------------------------------------------
  async findAll() {
    return await this.roleRepo.find();
  }

  // ---------------------------------------------------------
  // GET ROLE BY NAME
  // ---------------------------------------------------------
  async findByName(name: string) {
    return await this.roleRepo.findOne({ where: { name } });
  }

  // ---------------------------------------------------------
  // CREATE CUSTOM ROLE
  // ---------------------------------------------------------
  async createRole(name: string, description?: string) {
    const existing = await this.roleRepo.findOne({ where: { name } });
    if (existing) {
      return existing;
    }

    const role = this.roleRepo.create({ name, description });
    return await this.roleRepo.save(role);
  }
}
