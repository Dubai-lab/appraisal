import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from 'src/common/guards/roles.guard';

import { KpisService } from './kpis.service';
import { CreateKpiDto } from './dto/create-kpi.dto';
import { UpdateKpiDto } from './dto/update-kpi.dto';

@Controller('kpis')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class KpisController {
  constructor(private readonly kpisService: KpisService) {}

  // ---------------------------------------------------------
  // CREATE KPI
  // ---------------------------------------------------------
  @Post()
  async create(@Body() dto: CreateKpiDto, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.kpisService.createKpi(dto, req.user);
  }

  // ---------------------------------------------------------
  // GET ALL KPIs
  // ---------------------------------------------------------
  @Get()
  async findAll(
    @Query('objectiveId') objectiveId?: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
  ) {
    return this.kpisService.findAll({
      objectiveId,
      skip: skip ? parseInt(skip, 10) : 0,
      take: take ? parseInt(take, 10) : 50,
    });
  }

  // ---------------------------------------------------------
  // GET KPIs BY OBJECTIVE
  // ---------------------------------------------------------
  @Get('objective/:objectiveId')
  async getByObjective(
    @Param('objectiveId', ParseUUIDPipe) objectiveId: string,
  ) {
    return this.kpisService.getKpisByObjective(objectiveId);
  }

  // ---------------------------------------------------------
  // GET SINGLE KPI
  // ---------------------------------------------------------
  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.kpisService.findOne(id);
  }

  // ---------------------------------------------------------
  // UPDATE KPI
  // ---------------------------------------------------------
  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateKpiDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.kpisService.updateKpi(id, dto, req.user);
  }

  // ---------------------------------------------------------
  // UPDATE KPI PROGRESS
  // ---------------------------------------------------------
  @Patch(':id/progress')
  async updateProgress(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: { progress: number },
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-member-access
    return this.kpisService.updateProgress(id, dto.progress, req.user);
  }

  // ---------------------------------------------------------
  // DELETE KPI
  // ---------------------------------------------------------
  @Delete(':id')
  async delete(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.kpisService.deleteKpi(id, req.user);
  }
}
