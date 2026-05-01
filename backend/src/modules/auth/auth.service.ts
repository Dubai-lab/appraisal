import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { addMinutes, isBefore } from 'date-fns';

import { User } from '../users/entities/user.entity';
import { OtpCode } from './entities/otp.entity';

import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

import { sendEmail } from 'src/utils/mailer.utils';
import { getPasswordResetTemplate } from 'src/utils/email-templates';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(OtpCode) private otpRepo: Repository<OtpCode>,
    private jwtService: JwtService,
  ) {}

  // -----------------------------------------------------
  // LOGIN
  // -----------------------------------------------------
  async login(payload: LoginDto) {
    const user = await this.usersRepo.findOne({
      where: { email: payload.email },
      relations: ['role', 'employee', 'employee.department'],
    });

    if (!user) throw new UnauthorizedException('Invalid email or password');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const match = await bcrypt.compare(payload.password, user.passwordHash);
    if (!match) throw new UnauthorizedException('Invalid email or password');

    // Update lastLoginAt timestamp
    user.lastLoginAt = new Date();
    await this.usersRepo.save(user);

    // JWT signing triggers unsafe-call warning → safe to disable
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const token = await this.jwtService.signAsync({
      sub: user.id,
      role: user.role?.name,
    });

    return {
      message: 'Login successful',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      token,
      user,
    };
  }

  // -----------------------------------------------------
  // CHANGE PASSWORD (User must be logged in)
  // -----------------------------------------------------
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
    const match = await bcrypt.compare(dto.oldPassword, user.passwordHash);
    if (!match) throw new UnauthorizedException('Old password is incorrect');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    user.mustChangePassword = false;

    await this.usersRepo.save(user);

    return { message: 'Password changed successfully' };
  }

  // -----------------------------------------------------
  // SEND PASSWORD RESET OTP
  // -----------------------------------------------------
  async sendResetOtp(email: string) {
    const user = await this.usersRepo.findOne({ where: { email } });
    if (!user) throw new NotFoundException('User not found');

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const expiresAt = addMinutes(new Date(), 10);

    const otp = this.otpRepo.create({
      code,
      user,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      expiresAt,
    });

    await this.otpRepo.save(otp);

    const htmlContent = getPasswordResetTemplate(
      user.firstName || 'User',
      code,
      10,
      process.env.FRONTEND_URL || 'https://appraisal.university.edu',
    );

    const emailContent = `
Hello ${user.firstName || 'User'},

You have requested to reset your password. Please use the following One-Time Password (OTP) to complete the reset:

OTP Code: ${code}

This code will expire in 10 minutes.

If you did not request this reset, please ignore this email.

Best regards,
Appraisal System
    `;

    await sendEmail(
      user.email,
      'Password Reset Request - Appraisal System',
      emailContent,
      htmlContent,
    );

    return { message: 'OTP sent to email' };
  }

  // -----------------------------------------------------
  // RESET PASSWORD USING OTP
  // -----------------------------------------------------
  async resetPassword(dto: ResetPasswordDto) {
    const otp = await this.otpRepo.findOne({
      where: { code: dto.code },
      relations: ['user'],
    });

    if (!otp) throw new BadRequestException('Invalid OTP code');
    if (otp.used) throw new BadRequestException('OTP already used');

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    if (isBefore(otp.expiresAt, new Date())) {
      throw new BadRequestException('OTP expired');
    }

    otp.used = true;
    await this.otpRepo.save(otp);

    const user = otp.user;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);

    await this.usersRepo.save(user);

    return { message: 'Password reset successful' };
  }
}
