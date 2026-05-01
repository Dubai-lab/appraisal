import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AppraisalCycle } from 'src/modules/appraisal-cycles/entities/appraisal-cycle.entity';

@Entity('form_templates')
export class FormTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'jsonb', nullable: false })
  questions: any[]; // Array of FormQuestion objects

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @ManyToOne(() => AppraisalCycle, (cycle) => cycle.formTemplates, {
    onDelete: 'CASCADE',
    eager: false,
  })
  @JoinColumn({ name: 'cycleId' })
  cycle: AppraisalCycle;

  @Column('uuid')
  cycleId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
