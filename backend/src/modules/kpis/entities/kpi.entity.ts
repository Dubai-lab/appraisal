import { Objective } from 'src/modules/objectives/entities/objective.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('kpis')
export class KPI {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  @ManyToOne(() => Objective, (obj) => obj.kpis)
  objective: Objective;

  @Column()
  title: string;

  @Column({ default: 'rating' })
  kpiType: string; // rating, numeric, qualitative

  @Column({ nullable: true })
  targetValue?: string;

  @Column({ nullable: true })
  unit?: string;

  @Column({ type: 'numeric', default: 1 })
  weight: number;

  @Column({ type: 'numeric', nullable: true })
  progress?: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
