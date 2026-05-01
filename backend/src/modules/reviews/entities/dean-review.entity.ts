import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ManagerReview } from './manager-review.entity';
import { User } from 'src/modules/users/entities/user.entity';

@Entity('dean_reviews')
export class DeanReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ManagerReview)
  managerReview: ManagerReview;

  @ManyToOne(() => User)
  submittedBy: User; // Dean user

  @Column({ type: 'text' })
  comments: string; // Dean review comments

  @Column({ type: 'varchar' })
  consistencyCheck:
    | 'consistent'
    | 'rating-too-high'
    | 'rating-too-low'
    | 'recommendation-harsh'
    | 'other';

  @Column({ type: 'varchar', nullable: true })
  recommendationOverride?: 'promote' | 'retain' | 'train' | 'PIP' | 'dismiss';

  @Column({ type: 'text', nullable: true })
  overrideJustification?: string;

  @Column({ type: 'boolean', default: false })
  flagForAppeal: boolean;

  @Column({ type: 'boolean', default: false })
  flagForHRAction: boolean;

  @Column({ type: 'varchar', default: 'submitted' })
  status: 'submitted' | 'under-review' | 'completed';

  @CreateDateColumn()
  submittedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
