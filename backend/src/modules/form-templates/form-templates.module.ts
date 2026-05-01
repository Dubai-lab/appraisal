import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FormTemplate } from './entities/form-template.entity';
import { FormTemplatesService } from './form-templates.service';
import { FormTemplatesController } from './form-templates.controller';

@Module({
  imports: [TypeOrmModule.forFeature([FormTemplate])],
  providers: [FormTemplatesService],
  controllers: [FormTemplatesController],
  exports: [FormTemplatesService],
})
export class FormTemplatesModule {}
