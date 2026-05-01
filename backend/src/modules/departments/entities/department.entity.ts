import { Employee } from 'src/modules/employees/entities/employee.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { Faculty } from '../../faculties/entities/faculty.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinTable,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('departments')
export class Department {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @Column({ unique: true })
  code: string; // FIN, ICT, HRM, etc.

  @Column({ nullable: true })
  description?: string;

  // 🆕 Link to Faculty
  @ManyToOne(() => Faculty, (faculty) => faculty.departments, {
    nullable: true,
  })
  faculty?: Faculty | null;

  // Head of Department (HOD) - Multiple HODs can manage a department
  @ManyToMany(() => User, { nullable: true, eager: false })
  @JoinTable({
    name: 'department_hods',
    joinColumn: { name: 'departmentId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'userId', referencedColumnName: 'id' },
  })
  hods?: User[] | null;

  // Line Manager (kept for backward compatibility)
  @ManyToOne(() => User, { nullable: true })
  manager?: User | null;

  @OneToMany(() => Employee, (emp) => emp.department)
  employees: Employee[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
