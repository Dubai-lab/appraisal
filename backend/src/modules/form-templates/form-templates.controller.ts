import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FormTemplatesService } from './form-templates.service';
import { CreateFormTemplateDto } from './dto/create-form-template.dto';
import { UpdateFormTemplateDto } from './dto/update-form-template.dto';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@Controller('form-templates')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class FormTemplatesController {
  private readonly logger = new Logger(FormTemplatesController.name);

  constructor(private readonly service: FormTemplatesService) {}

  // Create template for a cycle
  @Post('cycle/:cycleId')
  @Roles(Role.HR, Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('cycleId', ParseUUIDPipe) cycleId: string,
    @Body() dto: CreateFormTemplateDto,
  ) {
    this.logger.log(`[create] Received request for cycle ${cycleId}`);
    this.logger.log(`[create] Template name: ${dto.name}`);
    this.logger.log(`[create] Question count: ${dto.questions?.length || 0}`);
    if (dto.questions && dto.questions.length > 0) {
      dto.questions.forEach((q, i) => {
        this.logger.log(`[create] Q${i+1}: label="${q.label}", type=${q.type}, required=${q.required}`);
      });
      this.logger.log(`[create] Full DTO: ${JSON.stringify(dto)}`);
    }
    return await this.service.create(cycleId, dto);
  }

  // Get all templates for a cycle
  @Get('cycle/:cycleId')
  @Roles(Role.HR, Role.ADMIN, Role.EMPLOYEE, Role.VICE_CHANCELLOR, Role.HOD, Role.DEAN)
  async getByCycle(@Param('cycleId', ParseUUIDPipe) cycleId: string) {
    return await this.service.findByCycle(cycleId);
  }

  // Get single template
  @Get(':id')
  @Roles(Role.HR, Role.ADMIN, Role.EMPLOYEE, Role.VICE_CHANCELLOR, Role.HOD, Role.DEAN)
  async getOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.service.findOne(id);
  }

  // Get template with cycle details
  @Get(':id/with-cycle')
  @Roles(Role.HR, Role.ADMIN, Role.EMPLOYEE, Role.VICE_CHANCELLOR, Role.HOD, Role.DEAN)
  async getOneWithCycle(@Param('id', ParseUUIDPipe) id: string) {
    return await this.service.findOneWithCycle(id);
  }

  // Update template
  @Patch(':id')
  @Roles(Role.HR, Role.ADMIN)
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFormTemplateDto,
  ) {
    return await this.service.update(id, dto);
  }

  // Delete template
  @Delete(':id')
  @Roles(Role.HR, Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    await this.service.delete(id);
  }

  // Validate form responses against template
  @Post(':id/validate-responses')
  @Roles(Role.EMPLOYEE, Role.VICE_CHANCELLOR, Role.HOD, Role.DEAN)
  async validateResponses(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { responses: Record<string, any> },
  ) {
    return await this.service.validateResponses(id, body.responses);
  }
}
