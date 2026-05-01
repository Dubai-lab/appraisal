import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('admin_settings')
export class AdminSettings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // General Settings
  @Column({ default: 'Performance Appraisal System' })
  systemName: string;

  @Column({ default: 10 })
  maxUploadSize: number; // in MB

  @Column({ default: true })
  enableAutoNotifications: boolean;

  @Column({ default: 7 })
  autoNotificationDays: number;

  @Column({ default: true })
  enableAuditLogging: boolean;

  @Column({ default: 90 })
  logRetentionDays: number;

  @Column({ default: false })
  maintenanceMode: boolean;

  // Email Settings
  @Column({ nullable: true })
  emailHost: string;

  @Column({ nullable: true })
  emailPort: number;

  @Column({ nullable: true })
  emailUser: string;

  @Column({ nullable: true })
  emailPassword: string;

  @Column({ default: false })
  emailSecure: boolean;

  // Appraisal Settings
  @Column({ nullable: true })
  appraisalStartDate: Date;

  @Column({ nullable: true })
  appraisalEndDate: Date;

  @Column({ default: 'inactive' })
  appraisalStatus: string; // 'active' or 'inactive'

  // Appearance Settings
  @Column({ nullable: true })
  themeName: string;

  @Column({ nullable: true })
  primaryColor: string;

  @Column({ nullable: true })
  logoUrl: string;

  @Column({ nullable: true })
  schoolName: string;

  @Column({ nullable: true })
  schoolAddress: string;

  // Security Settings
  @Column({ default: 30 })
  sessionTimeout: number; // in minutes

  @Column({ default: 5 })
  maxLoginAttempts: number;

  @Column({ default: 90 })
  passwordExpiryDays: number;

  @Column({ default: false })
  requireMfa: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
