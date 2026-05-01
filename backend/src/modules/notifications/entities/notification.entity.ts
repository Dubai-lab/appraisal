import { User } from 'src/modules/users/entities/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  user: User;

  @Column()
  type: string; // cycle_activated, goals_submitted, goals_approved, review_requested, review_completed, deadline_approaching

  @Column()
  title: string; // e.g., "Appraisal Cycle Activated"

  @Column()
  message: string; // e.g., "Appraisal cycle Q4 2025 has been activated"

  @Column({ type: 'jsonb', nullable: true })
  payload?: any;

  @Column({ default: false })
  isRead: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
