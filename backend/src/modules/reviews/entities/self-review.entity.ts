import { Employee } from 'src/modules/employees/entities/employee.entity';
import { Objective } from 'src/modules/objectives/entities/objective.entity';
import { AppraisalCycle } from 'src/modules/appraisal-cycles/entities/appraisal-cycle.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';

@Entity('self_reviews')
export class SelfReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Objective, { nullable: true })
  @JoinColumn({ name: 'objectiveId' })
  objective?: Objective;

  // 📋 Store multiple objectives (both department and personal) for this self-review
  @Column('uuid', { array: true, nullable: true, default: [] })
  objectiveIds?: string[];

  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'employeeId' })
  employee: Employee;

  @ManyToOne(() => AppraisalCycle)
  @JoinColumn({ name: 'cycleId' })
  cycle: AppraisalCycle;

  @Column({ type: 'uuid' })
  cycleId: string;

  @Column({ type: 'text', nullable: true })
  narrative?: string;

  @Column({ type: 'text', nullable: true })
  achievements?: string;

  @Column({ type: 'text', nullable: true })
  challenges?: string;

  @Column({ type: 'text', nullable: true })
  trainingRequests?: string;

  @Column('uuid', { array: true, nullable: true })
  evidenceIds?: string[];

  @Column({ type: 'jsonb', nullable: true, default: {} })
  formResponses?: Record<string, any>;

  @Column({ type: 'varchar', default: 'draft' })
  status: 'draft' | 'submitted' | 'approved' | 'rejected';

  @Column({ type: 'timestamptz', nullable: true })
  submittedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
