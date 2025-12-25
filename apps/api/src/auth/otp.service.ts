import { Injectable, BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { OtpEntity } from '../entities/otp.entity';
import { createHash } from 'crypto';

@Injectable()
export class OtpService {
  constructor(@InjectRepository(OtpEntity) private otpRepo: Repository<OtpEntity>) {}

  /**
   * Send OTP via email or SMS
   */
  async sendOtp(identifier: string, type: 'email' | 'sms', ipAddress?: string) {
    // Check rate limiting (max 3 OTPs per hour per identifier)
    const oneHourAgo = new Date(Date.now() - 3600000);
    const recentOtps = await this.otpRepo.count({
      where: {
        identifier,
        createdAt: LessThan(oneHourAgo),
      },
    });

    if (recentOtps >= 3) {
      throw new HttpException('Too many OTP requests. Try again in 1 hour.', HttpStatus.TOO_MANY_REQUESTS);
    }

    // Check cooldown (30 seconds between requests)
    const thirtySecondsAgo = new Date(Date.now() - 30000);
    const recentOtp = await this.otpRepo.findOne({
      where: {
        identifier,
        createdAt: LessThan(thirtySecondsAgo),
      },
      order: { createdAt: 'DESC' },
    });

    if (recentOtp) {
      throw new BadRequestException('Please wait 30 seconds before requesting another OTP');
    }

    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedCode = this.hashCode(code);

    // Create OTP record
    const otp = this.otpRepo.create({
      id: `otp_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      identifier,
      type,
      code: hashedCode,
      expiresAt: new Date(Date.now() + 300000), // 5 minutes
      ipAddress,
    });

    await this.otpRepo.save(otp);

    // Send OTP (integrate with email/SMS service)
    if (type === 'email') {
      await this.sendEmail(identifier, code);
    } else {
      await this.sendSms(identifier, code);
    }

    return {
      otpId: otp.id,
      expiresAt: otp.expiresAt,
      message: `OTP sent to ${this.maskIdentifier(identifier, type)}`,
    };
  }

  /**
   * Verify OTP
   */
  async verifyOtp(identifier: string, code: string, ipAddress?: string) {
    // Find latest OTP for identifier
    const otp = await this.otpRepo.findOne({
      where: { identifier, verified: false },
      order: { createdAt: 'DESC' },
    });

    if (!otp) {
      throw new BadRequestException('No OTP found for this identifier');
    }

    // Check expiry
    if (new Date() > otp.expiresAt) {
      throw new BadRequestException('OTP has expired');
    }

    // Check attempts (max 3)
    if (otp.attempts >= 3) {
      throw new BadRequestException('Too many failed attempts. Request a new OTP.');
    }

    // Verify code
    const hashedCode = this.hashCode(code);
    if (hashedCode !== otp.code) {
      await this.otpRepo.increment({ id: otp.id }, 'attempts', 1);
      throw new BadRequestException(`Invalid OTP. ${3 - otp.attempts - 1} attempts remaining.`);
    }

    // Mark as verified
    await this.otpRepo.update(otp.id, {
      verified: true,
      verifiedAt: new Date(),
    });

    return {
      verified: true,
      identifier,
      type: otp.type,
    };
  }

  /**
   * Resend OTP
   */
  async resendOtp(identifier: string, type: 'email' | 'sms', ipAddress?: string) {
    // Invalidate previous OTPs
    await this.otpRepo.update(
      { identifier, verified: false },
      { verified: true }, // Mark as used
    );

    // Send new OTP
    return this.sendOtp(identifier, type, ipAddress);
  }

  /**
   * Hash OTP code
   */
  private hashCode(code: string): string {
    return createHash('sha256').update(code).digest('hex');
  }

  /**
   * Mask identifier for privacy
   */
  private maskIdentifier(identifier: string, type: string): string {
    if (type === 'email') {
      const [local, domain] = identifier.split('@');
      return `${local[0]}***@${domain}`;
    } else {
      // Phone
      return `***${identifier.slice(-4)}`;
    }
  }

  /**
   * Send email (mock - integrate with SendGrid/AWS SES)
   */
  private async sendEmail(email: string, code: string) {
    // TODO: Integrate with email service
    console.log(`[EMAIL] Sending OTP ${code} to ${email}`);
    
    // Example with SendGrid:
    // await this.sendgrid.send({
    //   to: email,
    //   from: 'noreply@civic.app',
    //   subject: 'Your OTP Code',
    //   text: `Your OTP code is: ${code}. Valid for 5 minutes.`,
    // });
  }

  /**
   * Send SMS (mock - integrate with Twilio/AWS SNS)
   */
  private async sendSms(phone: string, code: string) {
    // TODO: Integrate with SMS service
    console.log(`[SMS] Sending OTP ${code} to ${phone}`);
    
    // Example with Twilio:
    // await this.twilio.messages.create({
    //   to: phone,
    //   from: '+1234567890',
    //   body: `Your OTP code is: ${code}. Valid for 5 minutes.`,
    // });
  }

  /**
   * Cleanup expired OTPs (run as cron job)
   */
  async cleanupExpired() {
    const result = await this.otpRepo.delete({
      expiresAt: LessThan(new Date()),
    });
    return { deleted: result.affected || 0 };
  }
}
