import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ManagerReview } from 'src/modules/reviews/entities/manager-review.entity';
import { User } from 'src/modules/users/entities/user.entity';

@Entity('approvals')
export class Approval {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ManagerReview)
  managerReview: ManagerReview;

  @Column({ type: 'varchar' })
  actionType: 'promote' | 'PIP' | 'dismiss' | 'transfer';

  @Column({ type: 'varchar', default: 'pending' })
  status: 'pending' | 'approved' | 'rejected';

  @ManyToOne(() => User, { nullable: true })
  approvedBy?: User; // Dean

  @Column({ type: 'text', nullable: true })
  approvalNotes?: string;

  @Column({ type: 'text', nullable: true })
  rejectionReason?: string;

  @CreateDateColumn()
  requestedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  decidedAt?: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
