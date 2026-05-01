import { User } from 'src/modules/users/entities/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User)
  actor: User;

  @Column()
  action: string;

  @Column({ nullable: true })
  resource?: string;

  @Column({ nullable: true })
  resourceId?: string;

  @Column({ type: 'jsonb', nullable: true })
  details?: any;

  @Column({ nullable: true })
  ipAddress?: string;

  @CreateDateColumn()
  createdAt: Date;
}
