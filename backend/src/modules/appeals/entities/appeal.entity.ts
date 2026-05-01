import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { ManagerReview } from 'src/modules/reviews/entities/manager-review.entity';
import { AppraisalCycle } from 'src/modules/appraisal-cycles/entities/appraisal-cycle.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { Attachment } from 'src/modules/attachments/entities/attachment.entity';

@Entity('appeals')
export class Appeal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ManagerReview)
  @JoinColumn({ name: 'managerReviewId' })
  managerReview: ManagerReview;

  @ManyToOne(() => AppraisalCycle)
  @JoinColumn({ name: 'cycleId' })
  cycle: AppraisalCycle;

  @Column({ type: 'uuid' })
  cycleId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'submittedById' })
  submittedBy: User; // Employee

  @Column({ type: 'text' })
  statement: string; // Employee's appeal statement

  @Column({ type: 'boolean', default: false })
  isLate: boolean; // True if submitted after cycle.appealDeadline

  attachments?: Attachment[];

  @Column({ type: 'varchar', default: 'pending-hod-feedback' })
  status: 'pending-hod-feedback' | 'pending-dean-decision' | 'pending-hod-agreement' | 'finalized' | 'overturned';

  // HOD FEEDBACK FIELDS
  @Column({ type: 'text', nullable: true })
  hodFeedback?: string; // HOD's feedback on the appeal

  @ManyToOne(() => User, { nullable: true })
  hodFeedbackBy?: User; // HOD who provided feedback

  @Column({ type: 'timestamp', nullable: true })
  hodFeedbackAt?: Date; // When HOD provided feedback

  // DEAN DECISION FIELDS
  @Column({ type: 'text', nullable: true })
  deanDecision?: string; // Dean's decision on the appeal

  @Column({ type: 'varchar', nullable: true })
  deanAction?: 'uphold' | 'overturn' | 'modify'; // Dean's action

  @ManyToOne(() => User, { nullable: true })
  deanDecidedBy?: User; // Dean who decided

  @Column({ type: 'timestamp', nullable: true })
  deanDecidedAt?: Date; // When Dean decided

  // HOD AGREEMENT FIELDS
  @Column({ type: 'boolean', nullable: true })
  hodAgreedWithDean?: boolean; // HOD agreed with Dean's decision

  @Column({ type: 'text', nullable: true })
  hodAgreementComments?: string; // HOD's comments on agreement

  @ManyToOne(() => User, { nullable: true })
  hodAgreedBy?: User; // HOD who agreed

  @Column({ type: 'timestamp', nullable: true })
  hodAgreedAt?: Date; // When HOD agreed

  // FINAL DECISION (if overturned)
  @Column({ type: 'numeric', nullable: true })
  newRating?: number;

  @Column({ type: 'varchar', nullable: true })
  newRecommendation?: 'promote' | 'retain' | 'train' | 'PIP' | 'dismiss';

  @Column({ type: 'text', nullable: true })
  finalDecisionJustification?: string; // Final justification shown to employee

  @CreateDateColumn()
  submittedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
