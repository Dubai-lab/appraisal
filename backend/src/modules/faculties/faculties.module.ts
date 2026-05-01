import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { FacultiesService } from './faculties.service';
import { FacultiesController } from './faculties.controller';
import { Faculty } from './entities/faculty.entity';
import { User } from '../users/entities/user.entity';
import { Department } from '../departments/entities/department.entity';
import { SelfReview } from '../reviews/entities/self-review.entity';
import { Employee } from '../employees/entities/employee.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Faculty, User, Department, SelfReview, Employee])],
  providers: [FacultiesService],
  controllers: [FacultiesController],
  exports: [FacultiesService],
})
export class FacultiesModule {}
