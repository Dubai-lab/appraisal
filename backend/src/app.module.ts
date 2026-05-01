import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { DepartmentsModule } from './modules/departments/departments.module';
import { FacultiesModule } from './modules/faculties/faculties.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AdminModule } from './modules/admin/admin.module';
import { HrModule } from './modules/hr/hr.module';
import { ManagerModule } from './modules/manager/manager.module';
import { AppraisalCyclesModule } from './modules/appraisal-cycles/appraisal-cycles.module';
import { FormTemplatesModule } from './modules/form-templates/form-templates.module';
import { ObjectivesModule } from './modules/objectives/objectives.module';
import { KpisModule } from './modules/kpis/kpis.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { AuditModule } from './modules/audit/audit.module';
import { RolesModule } from './modules/roles/roles.module';
import { AttachmentsModule } from './modules/attachments/attachments.module';
import { CheckinsModule } from './modules/checkins/checkins.module';

@Module({
  imports: [
    // Load .env globally
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // TypeORM database config with async factory
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        port: parseInt(config.get<string>('DB_PORT') || '5432', 10),
        username: config.get('DB_USERNAME'),
        password: config.get('DB_PASSWORD'),
        database: config.get('DB_NAME'),

        autoLoadEntities: true, // auto-load all *.entity.ts
        synchronize: false, // MUST be false for migrations
        logging: false,

        migrations: ['dist/migrations/*.js'],
        migrationsRun: false,
      }),
    }),

    // Your application modules
    RolesModule, // IMPORTANT: Must be first to seed roles
    AuthModule,
    UsersModule,
    DepartmentsModule,
    FacultiesModule,
    EmployeesModule,
    NotificationsModule,
    AdminModule,
    HrModule,
    ManagerModule,
    AppraisalCyclesModule,
    FormTemplatesModule,
    ObjectivesModule,
    KpisModule,
    ReviewsModule,
    AuditModule,
    AttachmentsModule,
    CheckinsModule,
  ],
})
export class AppModule {}
