import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Employee } from '../../employees/entities/employee.entity';
import { User } from '../../users/entities/user.entity';
import { AppraisalCycle } from '../../appraisal-cycles/entities/appraisal-cycle.entity';

@Entity('mid_cycle_checkins')
export class MidCycleCheckin {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'employeeId' })
  employee: Employee;

  @ManyToOne(() => AppraisalCycle)
  @JoinColumn({ name: 'cycleId' })
  cycle: AppraisalCycle;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'hodUserId' })
  hod: User; // Head of Department conducting check-in

  @Column({ type: 'text', nullable: true })
  employeeProgress?: string; // Employee's progress update (what they've accomplished)

  @Column({ type: 'text', nullable: true })
  challenges?: string; // Obstacles or difficulties encountered

  @Column({ type: 'text', nullable: true })
  supportNeeded?: string; // Resources or support needed from HOD

  @Column({ type: 'text', nullable: true })
  hodFeedback?: string; // HOD's coaching/feedback

  @Column({ type: 'text', nullable: true })
  adjustmentsDiscussed?: string; // Any goal adjustments discussed (e.g., due to new priorities)

  // ✅ NEW: Support for custom form templates (like self-review)
  @Column({ type: 'jsonb', nullable: true, default: {} })
  formResponses?: Record<string, any>; // Responses to custom form template questions

  @Column({ type: 'varchar', default: 'completed' })
  status: 'scheduled' | 'completed' | 'postponed'; // Track check-in status

  @Column({ type: 'timestamp', nullable: true })
  scheduledDate?: Date; // When check-in is scheduled

  @Column({ type: 'timestamp', nullable: true })
  completedDate?: Date; // When check-in actually happened

  @Column({ type: 'boolean', default: false })
  isOfficial: boolean; // If true, this is a formal recorded check-in (might affect evaluation)

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
