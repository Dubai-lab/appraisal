import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Objective } from '../../objectives/entities/objective.entity';
import { User } from 'src/modules/users/entities/user.entity';

@Entity('peer_reviews')
export class PeerReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return, prettier/prettier
  @ManyToOne(() => Objective, obj => obj.peerReviews)
  objective: Objective;

  @ManyToOne(() => User)
  reviewer: User;

  @Column({ type: 'numeric', nullable: true })
  rating?: number;

  @Column({ type: 'text', nullable: true })
  comments?: string;

  @Column({ default: true })
  isAnonymous: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
