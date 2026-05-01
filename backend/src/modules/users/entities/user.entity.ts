import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Role } from '../../roles/entities/role.entity';
import { Employee } from '../../employees/entities/employee.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column()
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ nullable: true })
  profilePhotoUrl?: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @ManyToOne(() => Role, (role) => role.users, { eager: true })
  role: Role;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: true })
  defaultPasswordUsed: boolean;

  @Column({ default: true })
  mustChangePassword: boolean;

  @Column({ nullable: true, type: 'timestamptz' })
  lastLoginAt?: Date;

  // 🆕 Hierarchy fields for DEAN/HOD roles
  @Column({ default: false })
  isDean: boolean;

  @Column({ default: false })
  isHod: boolean;

  // One-to-One relation with Employee (inverse side - no join column here)
  @OneToOne(() => Employee, (employee) => employee.user, { nullable: true })
  employee?: Employee;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
