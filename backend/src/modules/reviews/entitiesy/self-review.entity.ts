import { Employee } from 'src/modules/employees/entities/employee.entity';
import { Objective } from 'src/modules/objectives/entities/objective.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
} from 'typeorm';

@Entity('self_reviews')
export class SelfReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => Objective, (obj) => obj.id)
  objective: Objective;

  @ManyToOne(() => Employee)
  employee: Employee;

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

  @Column({ type: 'timestamptz', nullable: true })
  submittedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
