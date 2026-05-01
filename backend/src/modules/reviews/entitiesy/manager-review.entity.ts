import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Objective } from '../../objectives/entities/objective.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { Employee } from '../../employees/entities/employee.entity';

@Entity('manager_reviews')
export class ManagerReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Objective, { nullable: true })
  objective?: Objective;

  @ManyToOne(() => Employee)
  employee: Employee;

  @ManyToOne(() => User)
  manager: User;

  @Column({ type: 'numeric', nullable: true })
  rating?: number; // 1-5

  @Column({ type: 'text', nullable: true })
  comments?: string;

  @Column({ nullable: true })
  recommendation?: string; // promote, retain, train, pip

  @Column({ type: 'timestamptz', nullable: true })
  submittedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
