import { AppraisalCycle } from 'src/modules/appraisal-cycles/entities/appraisal-cycle.entity';
import { Employee } from 'src/modules/employees/entities/employee.entity';
import { Department } from 'src/modules/departments/entities/department.entity';
import { KPI } from 'src/modules/kpis/entities/kpi.entity';
import { PeerReview } from 'src/modules/reviews/entities/peer-review.entity';
import { User } from 'src/modules/users/entities/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';

@Entity('objectives')
export class Objective {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @ManyToOne(() => AppraisalCycle, (cycle) => cycle.objectives)
  cycle: AppraisalCycle;

  @ManyToOne(() => Employee, { nullable: true })
  employee: Employee;

  @ManyToOne(() => Department, { nullable: true })
  department: Department;

  @Column({ type: 'uuid', nullable: true })
  departmentId: string;

  @ManyToOne(() => User)
  createdBy: User;

  @Column()
  title: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ default: 'other' })
  category: string; // teaching, research, service, admin

  @Column({ type: 'numeric', default: 1 })
  weight: number;

  @Column({ nullable: true, type: 'date' })
  dueDate?: string;

  @Column({ default: 'open' })
  status: string;

  @Column({ nullable: true, type: 'numeric' })
  targetValue?: number;

  @Column({ nullable: true })
  unit?: string;

  @OneToMany(() => KPI, (kpi) => kpi.objective)
  kpis: KPI[];

  @OneToMany(() => PeerReview, (peer) => peer.objective)
  peerReviews: PeerReview[];

  // NEW FIELDS FOR HOD GOAL REVIEW SYSTEM
  @Column({ type: 'varchar', default: 'department' })
  objectiveType: 'department' | 'personal'; // department = created by HOD, personal = created by employee

  @Column({ type: 'varchar', default: 'draft' })
  approvalStatus:
    | 'draft'
    | 'pending-approval'
    | 'approved'
    | 'revision-requested'
    | 'final';

  @ManyToOne(() => User, { nullable: true })
  submittedBy: User; // Which user created this (HOD or Employee)

  @ManyToOne(() => User, { nullable: true })
  approvedBy: User; // Which HOD approved it

  @Column({ type: 'text', nullable: true })
  approvalComment: string; // Feedback from HOD on revision requests

  @Column({ type: 'timestamp', nullable: true })
  approvedAt: Date; // When HOD approved it

  @Column({ type: 'timestamp', nullable: true })
  submittedAt: Date; // When employee submitted (for personal goals)

  // Linked department objectives for personal goals
  @Column('uuid', { array: true, nullable: true })
  linkedDepartmentObjectiveIds?: string[];

  // GOAL LOCKING - Professional System Feature
  @Column({ type: 'boolean', default: false })
  isLocked: boolean; // Once HOD approves, goal becomes immutable

  @Column({ type: 'text', nullable: true })
  lockedReason?: string; // "Approved by HOD on {date}" or "Locked after deadline"

  @Column({ type: 'timestamp', nullable: true })
  lockedAt?: Date; // When goal was locked

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'lockedByUserId' })
  lockedBy?: User; // Who locked it (usually HOD)

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
