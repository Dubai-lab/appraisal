import * as nodemailer from 'nodemailer';
import * as path from 'path';
import * as fs from 'fs';

export async function sendEmail(
  to: string,
  subject: string,
  text: string,
  html?: string,
) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  const mailOptions: any = {
    from: `"Appraisal System" <${process.env.MAIL_USER}>`,
    to,
    subject,
    text,
  };

  if (html) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    mailOptions.html = html;
    
    // Try multiple paths for the logo
    const logoPaths = [
      path.join(__dirname, '../../images/logo.png'),
      path.join(__dirname, '../../../images/logo.png'),
      path.join(process.cwd(), 'images/logo.png'),
    ];

    let logoPath: string | null = null;
    for (const logoFilePath of logoPaths) {
      if (fs.existsSync(logoFilePath)) {
        logoPath = logoFilePath;
        break;
      }
    }

    if (logoPath) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      mailOptions.attachments = [
        {
          filename: 'logo.png',
          path: logoPath,
          cid: 'logo', // Content ID for embedding in HTML
        },
      ];
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  await transporter.sendMail(mailOptions);
}
