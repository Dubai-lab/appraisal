import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MidCycleCheckin } from './entities/mid-cycle-checkin.entity';
import { CheckinsService } from './checkins.service';
import { CheckinsController } from './checkins.controller';

/**
 * Checkins Module
 * 
 * Handles mid-cycle check-ins between employees and HODs
 * Provides informal progress reviews and coaching opportunities during appraisal cycle
 */
@Module({
  imports: [TypeOrmModule.forFeature([MidCycleCheckin])],
  providers: [CheckinsService],
  controllers: [CheckinsController],
  exports: [CheckinsService],
})
export class CheckinsModule {}
