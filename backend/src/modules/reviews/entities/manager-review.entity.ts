import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SelfReview } from './self-review.entity';
import { Employee } from '../../employees/entities/employee.entity';
import { User } from 'src/modules/users/entities/user.entity';

@Entity('manager_reviews')
export class ManagerReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SelfReview, { nullable: true })
  @JoinColumn({ name: 'selfReviewId' })
  selfReview?: SelfReview;

  @ManyToOne(() => Employee, { nullable: true })
  @JoinColumn({ name: 'employeeId' })
  employee?: Employee;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'managerId' })
  manager: User;

  @Column({ type: 'numeric', nullable: true })
  rating?: number; // 1-5

  @Column({ type: 'text', nullable: true })
  comments?: string;

  @Column({ nullable: true })
  recommendation?: string; // promote, retain, train, pip

  @Column({ type: 'timestamptz', nullable: true })
  submittedAt?: Date;

  // NEW FIELDS FOR DEAN REVIEW & HR ACTIONS
  @Column({ type: 'varchar', default: 'pending-dean-review' })
  deanReviewStatus: 'pending-dean-review' | 'approved' | 'override' | 'flagged-for-appeal';

  @Column({ type: 'boolean', default: false })
  flaggedForAppeal: boolean;

  @Column({ type: 'boolean', default: false })
  flaggedForHRAction: boolean;

  @Column({ type: 'varchar', default: 'pending' })
  recommendationStatus: 'pending' | 'approved' | 'rejected';

  @Column({ type: 'text', nullable: true })
  strengths?: string;

  @Column({ type: 'text', nullable: true })
  developmentAreas?: string;

  @ManyToOne(() => User, { nullable: true })
  submittedBy?: User; // Which user submitted this review

  // DEAN REVIEW FIELDS
  @Column({ type: 'text', nullable: true })
  deanComments?: string; // Dean's feedback

  @Column({ type: 'varchar', nullable: true })
  deanRecommendationOverride?: 'promote' | 'retain' | 'train' | 'PIP' | 'dismiss' | null;

  @Column({ type: 'text', nullable: true })
  deanOverrideJustification?: string;

  @Column({ type: 'varchar', nullable: true })
  deanConsistencyCheck?: 'consistent' | 'rating-too-high' | 'rating-too-low' | 'recommendation-harsh' | 'other';

  @Column({ type: 'timestamptz', nullable: true })
  deanApprovedAt?: Date; // When dean approved/overrode this review

  @ManyToOne(() => User, { nullable: true })
  deanReviewedBy?: User; // Which dean reviewed this

  // HOD AGREEMENT FIELDS (Two-step agreement workflow)
  @Column({ type: 'boolean', default: false })
  hodAgreedWithDean: boolean; // HOD agreed with dean's assessment

  @Column({ type: 'text', nullable: true })
  hodAgreementComments?: string; // HOD's response to dean feedback

  @Column({ type: 'timestamptz', nullable: true })
  hodAgreedAt?: Date; // When HOD confirmed agreement

  @Column({ type: 'varchar', default: 'pending-hod-agreement' })
  agreementStatus: 'pending-hod-agreement' | 'hod-agreed' | 'hod-disagreed' | 'both-agreed' | 'finalized';

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

