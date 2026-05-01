import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { User } from '../users/entities/user.entity';
import { AppraisalCycle } from '../appraisal-cycles/entities/appraisal-cycle.entity';
import { Employee } from '../employees/entities/employee.entity';
import { sendEmail } from 'src/utils/mailer.utils';
import { getAppealSubmittedTemplate } from 'src/utils/email-templates';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(Employee)
    private readonly employeeRepo: Repository<Employee>,
  ) {}

  // ---------------------------------------------------------
  // CREATE NOTIFICATION
  // ---------------------------------------------------------
  async createNotification(
    user: User,
    type: string,
    title: string,
    message: string,
    payload?: Record<string, any>,
  ) {
    const notification = this.notificationRepo.create({
      user,
      type,
      title,
      message,
      payload: payload || {},
      isRead: false,
    });

    return await this.notificationRepo.save(notification);
  }

  // ---------------------------------------------------------
  // BULK CREATE NOTIFICATIONS
  // ---------------------------------------------------------
  async createNotificationsBulk(
    userIds: string[],
    type: string,
    title: string,
    message: string,
    payload?: Record<string, any>,
  ) {
    const users = await Promise.all(
      // eslint-disable-next-line @typescript-eslint/await-thenable
      userIds.map((id) => ({
        id,
      })),
    );

    const notifications = users.map((user) =>
      this.notificationRepo.create({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        user: user as any,
        type,
        title,
        message,
        payload: payload || {},
        isRead: false,
      }),
    );

    return await this.notificationRepo.save(notifications);
  }

  // ---------------------------------------------------------
  // GET USER NOTIFICATIONS
  // ---------------------------------------------------------
  async getUserNotifications(
    userId: string,
    filter?: { isRead?: boolean; skip?: number; take?: number },
  ) {
    const qb = this.notificationRepo
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId });

    if (filter?.isRead !== undefined) {
      qb.andWhere('notification.isRead = :isRead', { isRead: filter.isRead });
    }

    const skip = filter?.skip ?? 0;
    const take = filter?.take ?? 25;

    qb.orderBy('notification.createdAt', 'DESC').skip(skip).take(take);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, skip, take };
  }

  // ---------------------------------------------------------
  // GET UNREAD NOTIFICATIONS COUNT
  // ---------------------------------------------------------
  async getUnreadCount(userId: string) {
    return await this.notificationRepo.count({
      where: { user: { id: userId }, isRead: false },
    });
  }

  // ---------------------------------------------------------
  // MARK NOTIFICATION AS READ
  // ---------------------------------------------------------
  async markAsRead(notificationId: string) {
    const notification = await this.notificationRepo.findOne({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    notification.isRead = true;
    return await this.notificationRepo.save(notification);
  }

  // ---------------------------------------------------------
  // MARK ALL NOTIFICATIONS AS READ
  // ---------------------------------------------------------
  async markAllAsRead(userId: string) {
    await this.notificationRepo.update(
      { user: { id: userId }, isRead: false },
      { isRead: true },
    );

    return { message: 'All notifications marked as read' };
  }

  // ---------------------------------------------------------
  // DELETE NOTIFICATION
  // ---------------------------------------------------------
  async deleteNotification(notificationId: string) {
    const notification = await this.notificationRepo.findOne({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    await this.notificationRepo.remove(notification);
    return { message: 'Notification deleted' };
  }

  // ---------------------------------------------------------
  // DELETE ALL NOTIFICATIONS
  // ---------------------------------------------------------
  async deleteAllNotifications(userId: string) {
    await this.notificationRepo.delete({ user: { id: userId } });
    return { message: 'All notifications deleted' };
  }

  // ---------------------------------------------------------
  // NOTIFICATION TEMPLATES (For common events)
  // ---------------------------------------------------------

  async notifyEmployeeApproved(user: User, welcomeMessage?: string) {
    return this.createNotification(
      user,
      'employee_approved',
      'Account Approved',
      welcomeMessage || 'Your account has been approved!',
      {
        action: 'login',
      },
    );
  }

  async notifyEmployeeRejected(user: User, reason?: string) {
    return this.createNotification(
      user,
      'employee_rejected',
      'Account Rejected',
      'Your registration was rejected',
      {
        reason: reason || 'No reason provided',
      },
    );
  }

  async notifyAppraisalCycleActive(user: User, cycleName: string) {
    return this.createNotification(
      user,
      'cycle_activated',
      '📅 Appraisal Cycle Activated',
      `Appraisal cycle "${cycleName}" is now active`,
      {
        cycleName,
        action: 'view_cycle',
      },
    );
  }

  async notifyObjectiveCreated(user: User, objectiveTitle: string) {
    return this.createNotification(
      user,
      'goals_submitted',
      '🎯 Goal Submitted',
      `New goal: ${objectiveTitle}`,
      {
        objectiveTitle,
        action: 'view_objective',
      },
    );
  }

  async notifyGoalApproved(user: User, goalTitle: string) {
    return this.createNotification(
      user,
      'goals_approved',
      '✅ Goal Approved',
      `Your goal "${goalTitle}" has been approved`,
      {
        goalTitle,
        action: 'view_goal',
      },
    );
  }

  async notifyGoalRejected(user: User, goalTitle: string, feedback?: string) {
    return this.createNotification(
      user,
      'goals_rejected',
      '⚠️ Goal Revision Requested',
      `Goal "${goalTitle}" requires revision`,
      {
        goalTitle,
        feedback: feedback || 'Please review and resubmit',
        action: 'revise_goal',
      },
    );
  }

  async notifyReviewDue(user: User, reviewType: string, dueDate: string) {
    return this.createNotification(
      user,
      'deadline_approaching',
      '⏰ Review Deadline Approaching',
      `${reviewType} review due on ${dueDate}`,
      {
        reviewType,
        dueDate,
        action: 'submit_review',
      },
    );
  }

  async notifyReviewReceived(user: User, reviewType: string) {
    return this.createNotification(
      user,
      'review_completed',
      '🎉 Review Received',
      `You received a new ${reviewType} review`,
      {
        reviewType,
        action: 'view_reviews',
      },
    );
  }

  async notifySelfReviewSubmitted(user: User, employeeName: string) {
    return this.createNotification(
      user,
      'self_review_submitted',
      '📝 Self-Review Submitted',
      `${employeeName} has submitted their self-review for your review`,
      {
        employeeName,
        action: 'view_reviews',
      },
    );
  }

  // ---------------------------------------------------------
  // EMAIL NOTIFICATIONS FOR APPRAISAL CYCLES
  // ---------------------------------------------------------

  /**
   * Send cycle activation emails to DEANs, HODs, and EMPLOYEES
   * This is called when HR activates an appraisal cycle
   */
  async sendCycleActivatedEmails(cycle: AppraisalCycle) {
    try {
      console.log(
        `[sendCycleActivatedEmails] Starting for cycle: ${cycle.id} - ${cycle.name}`,
      );
      console.log(`[sendCycleActivatedEmails] Cycle status: ${cycle.status}`);

      // Collect all unique user IDs to email
      const userIdsToEmail: Set<string> = new Set();

      // Find all DEANs for assigned faculties
      const deanIds: string[] = [];
      if (cycle.faculties && cycle.faculties.length > 0) {
        console.log(
          `[sendCycleActivatedEmails] Processing ${cycle.faculties.length} faculties for deans`,
        );
        for (const faculty of cycle.faculties) {
          console.log(
            `[sendCycleActivatedEmails] Faculty: ${faculty.name} (ID: ${faculty.id})`,
          );
          if (faculty.dean) {
            console.log(
              `[sendCycleActivatedEmails]   - Dean: ${faculty.dean.firstName} ${faculty.dean.lastName} (${faculty.dean.email}, ID: ${faculty.dean.id})`,
            );
            deanIds.push(faculty.dean.id);
            userIdsToEmail.add(faculty.dean.id);
          } else {
            console.log(`[sendCycleActivatedEmails]   - No dean assigned`);
          }
        }
      } else {
        console.log(`[sendCycleActivatedEmails] No faculties in cycle`);
      }

      // Find all HODs for assigned departments
      const hodIds: string[] = [];
      if (cycle.departments && cycle.departments.length > 0) {
        console.log(
          `[sendCycleActivatedEmails] Processing ${cycle.departments.length} departments for HODs`,
        );
        for (const dept of cycle.departments) {
          console.log(
            `[sendCycleActivatedEmails] Department: ${dept.name} (ID: ${dept.id})`,
          );
          if (dept.hods && dept.hods.length > 0) {
            dept.hods.forEach((hod: any) => {
              console.log(
                `[sendCycleActivatedEmails]   - HOD: ${hod.firstName} ${hod.lastName} (${hod.email}, ID: ${hod.id})`,
              );
              hodIds.push(hod.id);
              userIdsToEmail.add(hod.id);
            });
          } else {
            console.log(`[sendCycleActivatedEmails]   - No HOD assigned`);
          }
        }
      } else {
        console.log(`[sendCycleActivatedEmails] No departments in cycle`);
      }

      // Find all employees in assigned departments
      const employeeIds: string[] = [];
      if (cycle.departments && cycle.departments.length > 0) {
        const deptIds = cycle.departments.map((d) => d.id);
        console.log(
          `[sendCycleActivatedEmails] Fetching employees for departments: ${deptIds.join(', ')}`,
        );

        const employees = await this.employeeRepo.find({
          where: { department: { id: In(deptIds) } },
          relations: ['user', 'department'],
        });

        console.log(
          `[sendCycleActivatedEmails] Found ${employees.length} employees in departments`,
        );
        employees.forEach((emp, idx) => {
          if (emp.user) {
            console.log(
              `[sendCycleActivatedEmails]   Employee ${idx + 1}: ${emp.user.firstName} ${emp.user.lastName} (${emp.user.email}, ID: ${emp.user.id}) - Department: ${emp.department?.name}`,
            );
            employeeIds.push(emp.user.id);
            userIdsToEmail.add(emp.user.id);
          }
        });
      } else {
        console.log(
          `[sendCycleActivatedEmails] No departments in cycle, cannot fetch employees`,
        );
      }

      // Find Vice Chancellor for system monitoring notification
      const viceChancellorIds: string[] = [];
      try {
        console.log(`[sendCycleActivatedEmails] Fetching Vice Chancellor user`);
        const viceChancellors = await this.userRepo.find({
          where: { role: { name: Role.VICE_CHANCELLOR } },
          relations: ['role'],
        });

        if (viceChancellors && viceChancellors.length > 0) {
          viceChancellors.forEach((vc, idx) => {
            console.log(
              `[sendCycleActivatedEmails]   Vice Chancellor ${idx + 1}: ${vc.firstName} ${vc.lastName} (${vc.email}, ID: ${vc.id})`,
            );
            viceChancellorIds.push(vc.id);
            userIdsToEmail.add(vc.id);
          });
        } else {
          console.log(`[sendCycleActivatedEmails] No Vice Chancellor assigned`);
        }
      } catch (error) {
        console.error(
          `[sendCycleActivatedEmails] Error fetching Vice Chancellor:`,
          error,
        );
      }

      // Create database notifications for all recipients
      const allRecipientIds = Array.from(userIdsToEmail);
      console.log(
        `[sendCycleActivatedEmails] Total unique recipients: ${allRecipientIds.length}`,
      );
      console.log(
        `[sendCycleActivatedEmails] Breakdown - Deans: ${deanIds.length}, HODs: ${hodIds.length}, Employees: ${employeeIds.length}, Vice Chancellors: ${viceChancellorIds.length}`,
      );

      if (allRecipientIds.length > 0) {
        console.log(
          `[sendCycleActivatedEmails] Creating ${allRecipientIds.length} database notifications`,
        );
        await this.createNotificationsBulk(
          allRecipientIds,
          'cycle_activated',
          '📅 Appraisal Cycle Activated',
          `Appraisal cycle "${cycle.name}" has been activated`,
          {
            cycleName: cycle.name,
            startDate: cycle.startDate,
            endDate: cycle.endDate,
            action: 'view_cycle',
          },
        );
        console.log(
          `[sendCycleActivatedEmails] Database notifications created`,
        );
      } else {
        console.log(
          `[sendCycleActivatedEmails] WARNING: No recipients found for notifications`,
        );
      }

      // Send emails
      console.log(
        `[sendCycleActivatedEmails] Starting email sending to ${allRecipientIds.length} users`,
      );
      await this.sendBulkCycleActivationEmails(cycle, allRecipientIds);

      console.log(`[sendCycleActivatedEmails] Completed successfully`);
      return { message: 'Cycle activation notifications sent' };
    } catch (error) {
      console.error('[sendCycleActivatedEmails] Error:', error);
      // Don't throw - email failures shouldn't block cycle activation
      return { message: 'Cycle activated but email notifications failed' };
    }
  }

  /**
   * Send bulk emails to recipients about cycle activation
   */
  private async sendBulkCycleActivationEmails(
    cycle: AppraisalCycle,
    userIds: string[],
  ) {
    try {
      console.log(
        `[sendBulkCycleActivationEmails] Sending emails to ${userIds.length} users`,
      );
      const users = await this.userRepo.find({
        where: { id: In(userIds) },
        relations: ['role'],
      });

      console.log(
        `[sendBulkCycleActivationEmails] Retrieved ${users.length} users from DB`,
      );

      for (const user of users) {
        try {
          console.log(
            `[sendBulkCycleActivationEmails] Sending email to ${user.email} (role: ${user.role?.name})`,
          );
          const emailContent = this.generateCycleEmailContent(cycle, user);
          const htmlContent = this.generateCycleEmailHtml(cycle, user);
          await sendEmail(
            user.email,
            `New Appraisal Cycle: ${cycle.name}`,
            emailContent,
            htmlContent,
          );
          console.log(
            `[sendBulkCycleActivationEmails] Email sent successfully to ${user.email}`,
          );
        } catch (error) {
          console.error(
            `[sendBulkCycleActivationEmails] Failed to send email to ${user.email}:`,
            error,
          );
          // Continue sending to other users
        }
      }
    } catch (error) {
      console.error('[sendBulkCycleActivationEmails] Error:', error);
    }
  }

  /**
   * Generate professional HTML email for cycle activation
   */
  private generateCycleEmailHtml(cycle: AppraisalCycle, user: User): string {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const userRole = user.role?.name || 'EMPLOYEE';
    const startDate = cycle.startDate
      ? new Date(cycle.startDate).toLocaleDateString()
      : 'TBD';
    const endDate = cycle.endDate
      ? new Date(cycle.endDate).toLocaleDateString()
      : 'TBD';
    const selfReviewDeadline = cycle.selfReviewDeadline
      ? new Date(cycle.selfReviewDeadline).toLocaleDateString()
      : 'TBD';
    const managerReviewDeadline = cycle.managerReviewDeadline
      ? new Date(cycle.managerReviewDeadline).toLocaleDateString()
      : 'TBD';

    let roleContent = '';
    let actionLink = '';

    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (userRole === Role.EMPLOYEE) {
      actionLink = `${frontendUrl}/employee/appraisals`;
      roleContent = `
        <h3 style="color: #1f2937; margin-top: 20px;">Your Tasks:</h3>
        <ol style="color: #374151; line-height: 2;">
          <li>Review department objectives set by your HOD</li>
          <li>Propose your personal development goals (optional but recommended)</li>
          <li>Submit your self-assessment/self-review</li>
          <li>Submit all reviews before the deadline: <strong>${selfReviewDeadline}</strong></li>
        </ol>
      `;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    } else if (userRole === Role.HOD) {
      actionLink = `${frontendUrl}/hod/dashboard`;
      roleContent = `
        <h3 style="color: #1f2937; margin-top: 20px;">Your Primary Tasks:</h3>
        <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>1. CREATE DEPARTMENT OBJECTIVES</strong><br>
          Set performance objectives for your department employees
        </div>
        <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>2. REVIEW EMPLOYEE PERSONAL GOALS</strong><br>
          Review and approve goals from your employees
        </div>
        <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>3. SUBMIT MANAGER REVIEWS</strong><br>
          Review each employee's self-assessment and provide ratings (1-5 scale)<br>
          Deadline: <strong>${managerReviewDeadline}</strong>
        </div>
        <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>4. MONITOR PROGRESS</strong><br>
          Track objective creation, goal approval, and review submissions
        </div>
      `;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    } else if (userRole === Role.DEAN) {
      actionLink = `${frontendUrl}/dean/dashboard`;
      roleContent = `
        <h3 style="color: #1f2937; margin-top: 20px;">Your Primary Tasks:</h3>
        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>1. REVIEW HOD EVALUATIONS</strong><br>
          Ensure consistent application of rating standards
        </div>
        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>2. CONSISTENCY CHECKING</strong><br>
          Monitor rating distributions across departments
        </div>
        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>3. HANDLE EMPLOYEE APPEALS</strong><br>
          Review and decide on employee appeals
        </div>
      `;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    } else if (userRole === Role.VICE_CHANCELLOR) {
      actionLink = `${frontendUrl}/vicechancellor/monitoring`;
      roleContent = `
        <h3 style="color: #1f2937; margin-top: 20px;">System Monitoring Overview:</h3>
        <div style="background-color: #f3e8ff; border-left: 4px solid #ec4899; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>1. MONITOR OVERALL PROGRESS</strong><br>
          Track completion rates across all departments and faculties
        </div>
        <div style="background-color: #f3e8ff; border-left: 4px solid #ec4899; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>2. DEPARTMENT-WISE ANALYSIS</strong><br>
          Review department performance and objective achievement
        </div>
        <div style="background-color: #f3e8ff; border-left: 4px solid #ec4899; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>3. EMPLOYEE MONITORING</strong><br>
          View individual employee profiles, ratings, and feedback
        </div>
        <div style="background-color: #f3e8ff; border-left: 4px solid #ec4899; padding: 15px; margin: 10px 0; border-radius: 4px;">
          <strong>4. REAL-TIME DASHBOARD</strong><br>
          Access real-time statistics and completion metrics
        </div>
      `;
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f5f5f5;
            padding: 20px;
            margin: 0;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .header {
            background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
          }
          .header img {
            max-width: 150px;
            height: auto;
            margin-bottom: 15px;
          }
          .content {
            padding: 30px;
          }
          .button {
            display: inline-block;
            background-color: #3b82f6;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            font-weight: 600;
            margin: 20px 0;
            transition: background-color 0.3s;
          }
          .button:hover {
            background-color: #2563eb;
          }
          .timeline {
            background-color: #f8f9fa;
            border-left: 4px solid #3b82f6;
            padding: 15px;
            margin: 15px 0;
            border-radius: 4px;
          }
          .footer {
            background-color: #f3f4f6;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
            border-top: 1px solid #e5e7eb;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <img src="cid:logo" alt="University Logo">
            <h1>📅 New Appraisal Cycle</h1>
            <p style="margin: 0; font-size: 14px;">${cycle.name}</p>
          </div>
          <div class="content">
            <p>Hello ${user.firstName || 'User'},</p>
            
            <p>A new appraisal cycle <strong>"${cycle.name}"</strong> has been created and is now active. Your participation is required.</p>
            
            <div class="timeline">
              <strong>📌 Important Dates:</strong><br>
              ✓ Start Date: ${startDate}<br>
              ✓ End Date: ${endDate}<br>
              ✓ Self-Review Deadline: ${selfReviewDeadline}<br>
              ✓ Manager Review Deadline: ${managerReviewDeadline}
            </div>
            
            ${roleContent}
            
            <a href="${actionLink}" class="button">Access Appraisal System</a>
            
            <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px;">
              <strong>Need Help?</strong> Contact your HR department or log in to the system for more information.
            </p>
          </div>
          <div class="footer">
            <p>&copy; 2025 University Appraisal System. All rights reserved.</p>
            <p>This is an automated email. Please do not reply directly to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate personalized email content based on user role
   */
  private generateCycleEmailContent(cycle: AppraisalCycle, user: User): string {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const baseContent = `
Dear ${user.firstName || 'User'},

A new appraisal cycle has been created and is now active:

Cycle Name: ${cycle.name}
Start Date: ${cycle.startDate || 'TBD'}
End Date: ${cycle.endDate || 'TBD'}
Self-Review Deadline: ${cycle.selfReviewDeadline || 'TBD'}
Manager Review Deadline: ${cycle.managerReviewDeadline || 'TBD'}

`;

    let roleSpecificContent = '';
    const userRole = user.role?.name || 'EMPLOYEE';

    switch (userRole) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      case Role.EMPLOYEE:
        roleSpecificContent = `
You are now part of the ${cycle.name} appraisal cycle. Your participation is required.

Your Goals & Objectives:
- Your HOD has set department objectives that apply to your role
- You can propose personal development goals aligned with departmental objectives
- Submit your personal goals for HOD approval before the deadline

Your Tasks:
1. Review department objectives set by your HOD
2. Propose your personal development goals (optional but recommended)
3. Submit your self-assessment/self-review detailing your achievements, challenges, and progress
4. Submit all reviews before the deadline: ${cycle.selfReviewDeadline || 'TBD'}

Timeline:
- Personal Goals Submission Deadline: ${cycle.selfReviewDeadline || 'TBD'}
- Self-Review Submission Deadline: ${cycle.selfReviewDeadline || 'TBD'}

To get started, log in here: ${frontendUrl}/employee/appraisals
`;
        break;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      case Role.HOD:
        roleSpecificContent = `
As Head of Department, you have critical responsibilities in the ${cycle.name} appraisal cycle.

Your Primary Tasks:

1. CREATE DEPARTMENT OBJECTIVES (For all employees in your department)
   - Set performance objectives that apply to all/specific employees
   - Examples: research targets, teaching improvements, service goals
   - Submit before the deadline: ${cycle.selfReviewDeadline || 'TBD'}

2. REVIEW EMPLOYEE PERSONAL GOALS
   - Employees will propose personal development goals aligned with department objectives
   - Review and approve/request revisions from each employee
   - Provide constructive feedback to help employees succeed

3. SUBMIT MANAGER REVIEWS (After employee self-reviews are submitted)
   - Review each employee's self-assessment
   - Provide ratings (1-5 scale)
   - Give detailed feedback on strengths and development areas
   - Make recommendations (promote/retain/train/PIP)
   - Submit reviews before the deadline: ${cycle.managerReviewDeadline || 'TBD'}

4. MONITOR YOUR DEPARTMENT'S PROGRESS
   - Track objective creation status
   - Monitor goal approval status
   - Track self-review and manager review submissions

Timeline:
- Department Objectives Deadline: ${cycle.selfReviewDeadline || 'TBD'}
- Employee Goals Submission Deadline: ${cycle.selfReviewDeadline || 'TBD'}
- Self-Review Deadline: ${cycle.selfReviewDeadline || 'TBD'}
- Manager Review Deadline: ${cycle.managerReviewDeadline || 'TBD'}

To begin, log in here: ${frontendUrl}/hod/dashboard
`;
        break;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      case Role.DEAN:
        roleSpecificContent = `
As Dean, you are responsible for ensuring the quality and consistency of evaluations across all departments in your faculty during the ${cycle.name} appraisal cycle.

Your Primary Tasks:

1. REVIEW HOD EVALUATIONS (Quality Assurance)
   - Review all manager reviews submitted by HODs
   - Ensure consistent application of rating standards
   - Flag any anomalies or concerns
   - Approve evaluations or request revisions from HODs

2. CONSISTENCY CHECKING
   - Monitor rating distributions across departments
   - Compare evaluation patterns between HODs
   - Identify departments with unusually high/low ratings
   - Ensure fairness and consistency in recommendations

3. HANDLE EMPLOYEE APPEALS
   - Review and decide on any employee appeals
   - Consider appeals against manager reviews
   - Approve or overturn recommendations as necessary
   - Provide written justification for all decisions

4. APPROVE MAJOR RECOMMENDATIONS
   - Approve all promotions recommended by HODs
   - Authorize Performance Improvement Plans (PIPs)
   - Approve any dismissals or major personnel actions
   - Notify HR of approved actions

5. GENERATE FINAL REPORTS
   - Generate consistency reports by department
   - Create final appraisal records for archival
   - Provide summary statistics to HR

Timeline:
- HOD Manager Reviews Deadline: ${cycle.managerReviewDeadline || 'TBD'}
- Dean Review Period: ${cycle.managerReviewDeadline || 'TBD'} to ${cycle.endDate || 'TBD'}
- Appeals Handling: Throughout review period
- Final Reports: After all reviews are completed

To access your dashboard, log in here: ${frontendUrl}/dean/dashboard

Important Notes:
- Your role is critical for maintaining the integrity of the appraisal process
- You have authority to override HOD recommendations if warranted
- All decisions should be documented with clear justification
`;
        break;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      case Role.HR:
        roleSpecificContent = `
As HR personnel, monitor this cycle's progress.

Your Responsibilities:
1. Track submission progress
2. Send reminders for pending reviews
3. Generate reports upon cycle completion

To monitor, log in here: ${frontendUrl}/hr
`;
        break;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      case Role.VICE_CHANCELLOR:
        roleSpecificContent = `
As Vice Chancellor, you have oversight of the entire appraisal system during the ${cycle.name} appraisal cycle.

Your Primary Responsibilities:

1. MONITOR OVERALL PROGRESS
   - Track completion rates across all departments and faculties
   - View system-wide statistics and metrics
   - Monitor submission deadlines and compliance

2. DEPARTMENT-WISE ANALYSIS
   - Review department performance and objectives
   - Compare productivity and goal achievement across units
   - Identify high and low performing departments

3. EMPLOYEE MONITORING
   - View individual employee profiles and appraisal data
   - Monitor manager ratings and feedback quality
   - Track employee development and performance trends

4. SYSTEM OVERSIGHT
   - Access real-time dashboard with completion rates
   - Generate comprehensive reports
   - Ensure system integrity and process compliance

5. ESCALATION AND DECISION MAKING
   - Address systemic issues or anomalies
   - Make strategic decisions based on system-wide data
   - Coordinate with Deans on major findings

Timeline:
- Monitoring Period: ${cycle.startDate ? new Date(cycle.startDate).toLocaleDateString() : 'TBD'} to ${cycle.endDate ? new Date(cycle.endDate).toLocaleDateString() : 'TBD'}
- Key Deadlines: 
  • Self-Review: ${cycle.selfReviewDeadline ? new Date(cycle.selfReviewDeadline).toLocaleDateString() : 'TBD'}
  • Manager Reviews: ${cycle.managerReviewDeadline ? new Date(cycle.managerReviewDeadline).toLocaleDateString() : 'TBD'}

To access your monitoring dashboard, log in here: ${frontendUrl}/vicechancellor/monitoring

Key Access Points:
- System Monitoring Dashboard: Real-time progress tracking
- Department Reports: Individual department performance
- Employee Profiles: Detailed employee appraisal information
- System Analytics: Statistical analysis and trends

Important Notes:
- Your role provides critical oversight for the entire appraisal process
- Use the monitoring dashboard to track progress and identify issues
- Contact HR or Department Heads for detailed information on specific areas
`;
        break;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
      case Role.ADMIN:
        roleSpecificContent = `
As Administrator, you have oversight of all appraisal activities.

Your Access:
1. View all submissions
2. Generate comprehensive reports
3. Manage cycle administration

To access, log in here: ${frontendUrl}/admin
`;
        break;
    }

    return `${baseContent}${roleSpecificContent}

If you have any questions, please contact the HR department.

Best regards,
Appraisal System
${frontendUrl}
`;
  }

  // ---------------------------------------------------------
  // SEND APPEAL SUBMITTED NOTIFICATION TO HOD
  // ---------------------------------------------------------
  async sendAppealSubmittedNotification(
    appeal: any, // Appeal entity
    employeeUser: any, // Employee who submitted appeal
  ) {
    try {
      // Get employee details
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (!appeal.managerReview?.selfReview?.employee?.department) {
        console.log(
          'Cannot send appeal notification - missing department info',
        );
        return;
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      const dept = appeal.managerReview.selfReview.employee.department;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      const hod = dept.hod;

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (!hod || !hod.email) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        console.log('HOD not found or has no email for department:', dept.id);
        return;
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      const employeeName = employeeUser.firstName || employeeUser.email;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      const hodName = hod.firstName || hod.email;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const subject = `New Appeal Submitted - ${employeeName} (${appeal.cycle?.name || 'Appraisal Cycle'})`;

      // Create appeal details summary
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const appealDetails = appeal.managerReview?.comments
        ? // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
          `Employee has appealed their manager review. ${appeal.managerReview.comments.substring(0, 200)}...`
        : 'Employee has submitted an appeal against their manager review.';

      // Generate professional HTML email
      const htmlContent = getAppealSubmittedTemplate(
        employeeName,
        hodName,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        dept.name,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        appeal.cycle?.name || 'Current Cycle',
        appealDetails,
        process.env.FRONTEND_URL || 'https://appraisal.university.edu',
      );

      // Send email to HOD with HTML template
      await sendEmail(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
        hod.email,
        subject,
        `An appeal has been submitted by ${employeeName}. Please log in to the system to review it.`,
        htmlContent,
      );

      // Create in-app notification for HOD
      await this.createNotification(
        hod,
        'appeal-submitted',
        `New Appeal: ${employeeName}`,
        `${employeeName} has submitted an appeal against their manager review.`,
        {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          appealId: appeal.id,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          employeeId: appeal.managerReview.selfReview.employee.id,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          cycleId: appeal.cycleId,
        },
      );

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      console.log(`✅ Appeal notification sent to HOD: ${hod.email}`);
    } catch (error) {
      console.error('Error sending appeal notification:', error);
      // Don't throw - notifications are secondary
    }
  }
}
