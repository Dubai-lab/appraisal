import { Objective } from 'src/modules/objectives/entities/objective.entity';
import { Department } from 'src/modules/departments/entities/department.entity';
import { Faculty } from 'src/modules/faculties/entities/faculty.entity';
import { FormTemplate } from 'src/modules/form-templates/entities/form-template.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';

@Entity('appraisal_cycles')
export class AppraisalCycle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; // e.g. "2025 Annual Appraisal"

  @Column({ type: 'date', nullable: true })
  startDate?: string;

  @Column({ type: 'date', nullable: true })
  endDate?: string;

  @Column({ default: 'draft' })
  status: string; // draft, active, closed

  @Column({ type: 'date', nullable: true })
  selfReviewDeadline?: string;

  @Column({ type: 'date', nullable: true })
  managerReviewDeadline?: string;

  @Column({ type: 'date', nullable: true })
  appealDeadline?: string;

  @Column({ type: 'jsonb', default: {} })
  weights: any; // { teaching: 40, research: 30, service: 20 }

  // Many-to-many relationship with departments
  @ManyToMany(() => Department)
  @JoinTable({
    name: 'appraisal_cycle_departments',
    joinColumn: { name: 'cycleId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'departmentId', referencedColumnName: 'id' },
  })
  departments: Department[];

  // Many-to-many relationship with faculties
  @ManyToMany(() => Faculty)
  @JoinTable({
    name: 'appraisal_cycle_faculties',
    joinColumn: { name: 'cycleId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'facultyId', referencedColumnName: 'id' },
  })
  faculties: Faculty[];

  @OneToMany(() => Objective, (obj) => obj.cycle, { onDelete: 'CASCADE' })
  objectives: Objective[];

  @OneToMany(() => FormTemplate, (template) => template.cycle, {
    cascade: true,
    eager: false,
    onDelete: 'CASCADE',
  })
  formTemplates: FormTemplate[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
