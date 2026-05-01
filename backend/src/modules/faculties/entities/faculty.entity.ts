import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Department } from '../../departments/entities/department.entity';

@Entity('faculties')
export class Faculty {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string; // e.g., "Faculty of Computing & Information Sciences"

  @Column({ unique: true })
  code: string; // e.g., "FCIS", "CIS", "ENG"

  @Column({ nullable: true })
  description?: string;

  // Dean of this faculty
  @ManyToOne(() => User, { nullable: true, eager: true })
  dean?: User | null;

  // All departments under this faculty
  @OneToMany(() => Department, (dept) => dept.faculty, {
    cascade: true,
    eager: false,
  })
  departments: Department[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
