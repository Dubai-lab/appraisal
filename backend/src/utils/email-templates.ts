/**
 * Professional Email Templates for Appraisal System
 */

const baseStyles = `
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  line-height: 1.6;
  color: #333;
`;

const headerStyles = `
  background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
  color: white;
  padding: 30px 20px;
  text-align: center;
  border-radius: 8px 8px 0 0;
`;

const buttonStyles = `
  display: inline-block;
  background-color: #3b82f6;
  color: white;
  padding: 12px 30px;
  text-decoration: none;
  border-radius: 5px;
  font-weight: 600;
  margin: 20px 0;
  transition: background-color 0.3s;
`;

const cardStyles = `
  background-color: #f8f9fa;
  border-left: 4px solid #3b82f6;
  padding: 15px;
  margin: 15px 0;
  border-radius: 4px;
`;

const footerStyles = `
  background-color: #f3f4f6;
  padding: 20px;
  text-align: center;
  font-size: 12px;
  color: #6b7280;
  border-top: 1px solid #e5e7eb;
`;

/**
 * Account Creation Email Template
 */
export function getAccountCreationTemplate(
  firstName: string,
  role: string,
  password: string,
  systemUrl: string = 'https://appraisal.university.edu',
): string {
  const roleLabel = role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          ${baseStyles}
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
          ${headerStyles}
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
          ${buttonStyles}
        }
        .button:hover {
          background-color: #2563eb;
        }
        .card {
          ${cardStyles}
        }
        .footer {
          ${footerStyles}
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="cid:logo" alt="University Logo">
          <h1>Welcome to the Appraisal System</h1>
        </div>
        <div class="content">
          <p>Hello ${firstName},</p>
          <p>Your ${roleLabel} account has been successfully created in the Appraisal System.</p>
          
          <div class="card">
            <strong>Account Details:</strong><br>
            <strong>Role:</strong> ${roleLabel}<br>
            <strong>Temporary Password:</strong> <code style="background: #e5e7eb; padding: 5px 10px; border-radius: 3px;">${password}</code>
          </div>

          <p><strong>⚠️ Important:</strong> You will be required to change your password on first login for security purposes.</p>

          <a href="${systemUrl}" class="button">Access Appraisal System</a>

          <h3>Next Steps:</h3>
          <ol>
            <li>Visit the Appraisal System portal</li>
            <li>Log in with your email and temporary password</li>
            <li>Change your password to a secure one</li>
            <li>Complete your profile setup</li>
          </ol>

          <p>If you have any questions or need assistance, please contact the HR department.</p>
          <p>Best regards,<br><strong>Appraisal System Team</strong></p>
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
 * Password Reset Email Template
 */
export function getPasswordResetTemplate(
  firstName: string,
  otp: string,
  expiryMinutes: number = 15,
  systemUrl: string = 'https://appraisal.university.edu',
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          ${baseStyles}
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
          ${headerStyles}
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
          ${buttonStyles}
        }
        .button:hover {
          background-color: #2563eb;
        }
        .otp-box {
          background-color: #eff6ff;
          border: 2px solid #3b82f6;
          padding: 20px;
          text-align: center;
          border-radius: 5px;
          margin: 20px 0;
        }
        .otp-code {
          font-size: 32px;
          font-weight: bold;
          color: #1e3a8a;
          letter-spacing: 5px;
          font-family: monospace;
        }
        .warning {
          background-color: #fef3c7;
          border-left: 4px solid #f59e0b;
          padding: 15px;
          margin: 15px 0;
          border-radius: 4px;
          font-size: 14px;
        }
        .footer {
          ${footerStyles}
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="cid:logo" alt="University Logo">
          <h1>Password Reset Request</h1>
        </div>
        <div class="content">
          <p>Hello ${firstName},</p>
          <p>We received a request to reset your password for the Appraisal System. Use the OTP code below to proceed:</p>
          
          <div class="otp-box">
            <p style="margin: 0 0 10px 0; color: #6b7280;">Your OTP Code:</p>
            <div class="otp-code">${otp}</div>
          </div>

          <p><strong>OTP Expiry:</strong> This code will expire in ${expiryMinutes} minutes.</p>

          <div class="warning">
            ⚠️ <strong>Security Notice:</strong> If you did not request a password reset, please ignore this email and your password will remain unchanged. Never share your OTP with anyone.
          </div>

          <a href="${systemUrl}/reset-password" class="button">Reset Password</a>

          <h3>How to Reset Your Password:</h3>
          <ol>
            <li>Click the button above or visit the password reset page</li>
            <li>Enter the OTP code shown above</li>
            <li>Create a new secure password</li>
            <li>Log in with your new password</li>
          </ol>

          <p>Best regards,<br><strong>Appraisal System Team</strong></p>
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
 * Appeal Submitted Notification Template
 */
export function getAppealSubmittedTemplate(
  employeeName: string,
  hodName: string,
  departmentName: string,
  cycleName: string,
  appealDetails: string,
  systemUrl: string = 'https://appraisal.university.edu',
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          ${baseStyles}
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
          ${headerStyles}
        }
        .header img {
          max-width: 150px;
          height: auto;
          margin-bottom: 15px;
        }
        .header.alert {
          background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
        }
        .content {
          padding: 30px;
        }
        .button {
          ${buttonStyles}
        }
        .button:hover {
          background-color: #2563eb;
        }
        .card {
          ${cardStyles}
        }
        .highlight {
          background-color: #eff6ff;
          border-left-color: #ef4444;
        }
        .footer {
          ${footerStyles}
        }
        .detail-row {
          display: flex;
          margin: 10px 0;
          align-items: baseline;
        }
        .detail-label {
          font-weight: 600;
          color: #1f2937;
          min-width: 120px;
        }
        .detail-value {
          color: #374151;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header alert">
          <img src="cid:logo" alt="University Logo">
          <h1>🔔 New Appeal Submitted</h1>
          <p style="margin: 0; font-size: 14px;">Action Required: Review and Provide Feedback</p>
        </div>
        <div class="content">
          <p>Hello ${hodName},</p>
          <p>An employee has submitted an appeal against their manager review. Your review and feedback are required.</p>
          
          <div class="card highlight">
            <strong>Appeal Details:</strong>
            <div class="detail-row">
              <span class="detail-label">Employee:</span>
              <span class="detail-value">${employeeName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Department:</span>
              <span class="detail-value">${departmentName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Cycle:</span>
              <span class="detail-value">${cycleName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Status:</span>
              <span class="detail-value" style="color: #dc2626; font-weight: 600;">Pending HOD Feedback</span>
            </div>
          </div>

          <div class="card">
            <strong>Appeal Summary:</strong><br>
            <p style="margin: 10px 0; color: #374151;">${appealDetails}</p>
          </div>

          <h3>What You Need to Do:</h3>
          <ol>
            <li>Log in to the Appraisal System</li>
            <li>Navigate to "Handle Appeals" section</li>
            <li>Review the appeal details and manager review</li>
            <li>Provide your feedback</li>
            <li>The appeal will then move to Dean for final decision</li>
          </ol>

          <a href="${systemUrl}/appeals" class="button">Review Appeal in System</a>

          <p><strong>Timeline:</strong> Please review and provide feedback within 2-3 business days to ensure timely processing.</p>
          <p>Best regards,<br><strong>Appraisal System Team</strong></p>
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
 * Appraisal Cycle Created/Updated Notification
 */
export function getCycleNotificationTemplate(
  userName: string,
  cycleName: string,
  startDate: string,
  endDate: string,
  appealDeadline: string,
  cycleStatus: string,
  systemUrl: string = 'https://appraisal.university.edu',
): string {
  const statusColor =
    cycleStatus === 'active'
      ? '#10b981'
      : cycleStatus === 'closed'
        ? '#ef4444'
        : '#f59e0b';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          ${baseStyles}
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
          ${headerStyles}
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
          ${buttonStyles}
        }
        .button:hover {
          background-color: #2563eb;
        }
        .card {
          ${cardStyles}
        }
        .status-badge {
          display: inline-block;
          background-color: ${statusColor};
          color: white;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 10px;
        }
        .timeline {
          margin: 20px 0;
        }
        .timeline-item {
          display: flex;
          margin-bottom: 15px;
        }
        .timeline-dot {
          background-color: #3b82f6;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          margin-right: 12px;
          margin-top: 5px;
          flex-shrink: 0;
        }
        .timeline-content {
          flex-grow: 1;
        }
        .timeline-label {
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 2px;
        }
        .timeline-date {
          color: #6b7280;
          font-size: 14px;
        }
        .footer {
          ${footerStyles}
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="cid:logo" alt="University Logo">
          <h1>📅 Appraisal Cycle Update</h1>
        </div>
        <div class="content">
          <p>Hello ${userName},</p>
          <p>An appraisal cycle has been activated. Here are the important dates and details:</p>
          
          <div class="card">
            <div class="status-badge">${cycleStatus.toUpperCase()}</div>
            <h3 style="margin: 10px 0; color: #1f2937;">${cycleName}</h3>
            
            <div class="timeline">
              <div class="timeline-item">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <div class="timeline-label">Cycle Start Date</div>
                  <div class="timeline-date">${startDate}</div>
                </div>
              </div>
              <div class="timeline-item">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <div class="timeline-label">Cycle End Date</div>
                  <div class="timeline-date">${endDate}</div>
                </div>
              </div>
              <div class="timeline-item">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <div class="timeline-label">Appeal Deadline</div>
                  <div class="timeline-date">${appealDeadline}</div>
                </div>
              </div>
            </div>
          </div>

          <h3>Your Action Items:</h3>
          <ul>
            <li>Complete your self-assessment by the cycle end date</li>
            <li>Wait for manager review</li>
            <li>If needed, submit an appeal by the deadline</li>
            <li>Participate in the appeals process if required</li>
          </ul>

          <a href="${systemUrl}/appraisal" class="button">View Cycle Details</a>

          <p><strong>📝 Note:</strong> Make sure to complete all required steps within the specified timelines. Mark these important dates in your calendar!</p>
          <p>Best regards,<br><strong>Appraisal System Team</strong></p>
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
