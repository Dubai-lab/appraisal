import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';
import { Department } from '../../departments/entities/department.entity';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  employeeCode: string;

  // 🔥 REQUIRED — ADDED NOW
  @Column()
  firstName: string;

  @Column()
  lastName: string;

  // 🔥 Employee email provided by HR BEFORE approval
  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  jobTitle?: string;

  @Column({ nullable: true })
  employmentType?: string;

  @Column({ nullable: true })
  salaryLevel?: number;

  @Column({ nullable: true, type: 'date' })
  dateOfHire?: Date;

  @Column({ nullable: true, type: 'date' })
  dateOfBirth?: Date;

  @Column({ nullable: true })
  address?: string;

  @Column({ nullable: true })
  nationalId?: string;

  @Column({ default: 'pending' })
  approvalStatus: 'pending' | 'approved' | 'rejected';

  @Column({ nullable: true })
  rejectionReason?: string;

  // When approved, this becomes linked to User
  @OneToOne(() => User, (user) => user.employee, { nullable: true })
  @JoinColumn()
  user?: User;

  @ManyToOne(() => Department, { nullable: true, onDelete: 'SET NULL' })
  department?: Department;

  @ManyToOne(() => User, { nullable: true })
  manager?: User;

  // HR who created this employee
  @ManyToOne(() => User, { nullable: true })
  createdBy?: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
