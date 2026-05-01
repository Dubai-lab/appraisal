import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { KPI } from './entities/kpi.entity';
import { Objective } from '../objectives/entities/objective.entity';
import { User } from '../users/entities/user.entity';
import { CreateKpiDto } from './dto/create-kpi.dto';
import { UpdateKpiDto } from './dto/update-kpi.dto';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class KpisService {
  constructor(
    @InjectRepository(KPI)
    private readonly kpiRepo: Repository<KPI>,

    @InjectRepository(Objective)
    private readonly objectiveRepo: Repository<Objective>,
  ) {}

  // ---------------------------------------------------------
  // CREATE KPI
  // ---------------------------------------------------------
  async createKpi(dto: CreateKpiDto, createdBy: User) {
    const objective = await this.objectiveRepo.findOne({
      where: { id: dto.objectiveId },
      relations: ['createdBy'],
    });

    if (!objective) {
      throw new NotFoundException('Objective not found');
    }

    // Only creator of objective or admin can add KPIs
    if (
      objective.createdBy.id !== createdBy.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      createdBy.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException(
        'Only the objective creator or admin can add KPIs',
      );
    }

    const kpi = this.kpiRepo.create({
      objective,
      title: dto.title,
      kpiType: dto.kpiType || 'rating',
      targetValue: dto.targetValue,
      unit: dto.unit,
      weight: dto.weight || 1,
    });

    return await this.kpiRepo.save(kpi);
  }

  // ---------------------------------------------------------
  // GET ALL KPIs (with filters)
  // ---------------------------------------------------------
  async findAll(filter?: {
    objectiveId?: string;
    skip?: number;
    take?: number;
  }) {
    const qb = this.kpiRepo
      .createQueryBuilder('kpi')
      .leftJoinAndSelect('kpi.objective', 'objective');

    if (filter?.objectiveId) {
      qb.andWhere('kpi.objectiveId = :objectiveId', {
        objectiveId: filter.objectiveId,
      });
    }

    const skip = filter?.skip ?? 0;
    const take = filter?.take ?? 50;

    qb.orderBy('kpi.createdAt', 'DESC').skip(skip).take(take);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  // ---------------------------------------------------------
  // GET SINGLE KPI
  // ---------------------------------------------------------
  async findOne(id: string) {
    const kpi = await this.kpiRepo.findOne({
      where: { id },
      relations: ['objective'],
    });

    if (!kpi) {
      throw new NotFoundException('KPI not found');
    }

    return kpi;
  }

  // ---------------------------------------------------------
  // UPDATE KPI
  // ---------------------------------------------------------
  async updateKpi(id: string, dto: UpdateKpiDto, updatedBy: User) {
    const kpi = await this.findOne(id);

    // Only objective creator or admin can update
    if (
      kpi.objective.createdBy.id !== updatedBy.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      updatedBy.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException(
        'Only the objective creator or admin can update KPIs',
      );
    }

    if (dto.title !== undefined) kpi.title = dto.title;
    if (dto.kpiType !== undefined) kpi.kpiType = dto.kpiType;
    if (dto.targetValue !== undefined) kpi.targetValue = dto.targetValue;
    if (dto.unit !== undefined) kpi.unit = dto.unit;
    if (dto.weight !== undefined) kpi.weight = dto.weight;
    if (dto.progress !== undefined) kpi.progress = dto.progress;

    return await this.kpiRepo.save(kpi);
  }

  // ---------------------------------------------------------
  // DELETE KPI
  // ---------------------------------------------------------
  async deleteKpi(id: string, deletedBy: User) {
    const kpi = await this.findOne(id);

    // Only objective creator or admin can delete
    if (
      kpi.objective.createdBy.id !== deletedBy.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      deletedBy.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException(
        'Only the objective creator or admin can delete KPIs',
      );
    }

    await this.kpiRepo.remove(kpi);
    return { message: 'KPI deleted successfully' };
  }

  // ---------------------------------------------------------
  // GET KPIs BY OBJECTIVE
  // ---------------------------------------------------------
  async getKpisByObjective(objectiveId: string) {
    return this.findAll({ objectiveId });
  }

  // ---------------------------------------------------------
  // UPDATE KPI PROGRESS
  // ---------------------------------------------------------
  async updateProgress(id: string, progress: number, updatedBy: User) {
    const kpi = await this.findOne(id);

    // Employee or objective creator can update progress
    if (
      kpi.objective.employee.id !== updatedBy.id &&
      kpi.objective.createdBy.id !== updatedBy.id &&
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      updatedBy.role?.name !== Role.ADMIN
    ) {
      throw new ForbiddenException(
        'Only the employee, objective creator, or admin can update progress',
      );
    }

    kpi.progress = progress;
    return await this.kpiRepo.save(kpi);
  }
}
