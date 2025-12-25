import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Company Verification Service
 * 
 * IMPORTANT: This is NOT primary verification!
 * 
 * Purpose:
 * - Application-based verification for IMPORTANT CASES ONLY
 * - Used when user needs elevated privileges (Star authority)
 * - Requires existing community verification first
 * - Only for specific roles: Government officials, Corporate executives, Authority figures
 * 
 * Flow:
 * 1. User MUST already be community verified
 * 2. User applies for company verification (special cases only)
 * 3. Company email verification
 * 4. Company admin approval required
 * 5. Platform admin final approval
 * 6. Only executives/officials get Star authority
 * 
 * NOT for regular employees - they use community verification!
 */

@Injectable()
export class CompanyVerificationService {
  constructor(private prisma: PrismaService) {}

  async applyCompanyVerification(dto: {
    userId: string;
    companyEmail: string;
    companyName: string;
    position: string;
    department: string;
    employeeId?: string;
    justification: string; // Why they need company verification
  }) {
    // CRITICAL: Check if user is already community verified
    const user = await this.prisma.profile.findUnique({
      where: { id: dto.userId },
    });

    if (!user || user.verification_level === 'anonymous') {
      throw new Error('You must complete community verification first before applying for company verification.');
    }

    // Check if position qualifies for company verification
    const qualifyingPositions = [
      'ceo', 'cto', 'cfo', 'president', 'vice president', 'director',
      'government official', 'elected official', 'public servant',
      'department head', 'executive', 'commissioner'
    ];

    const positionLower = dto.position.toLowerCase();
    const qualifies = qualifyingPositions.some(p => positionLower.includes(p));

    if (!qualifies) {
      throw new Error(
        'Company verification is only for executives and officials. ' +
        'Regular employees should use community verification. ' +
        'Your position does not qualify for this special verification.'
      );
    }

    // Verify email domain
    const domain = dto.companyEmail.split('@')[1];
    
    // Check if company is registered and approved
    let company = await this.prisma.$queryRaw`
      SELECT * FROM company_registry 
      WHERE domain = ${domain}
        AND status = 'approved'
    `;

    if (!company || company.length === 0) {
      throw new Error(
        'Company not registered or not approved for verification. ' +
        'Please contact support to register your organization.'
      );
    }

    const companyData = company[0];

    // Create verification application (APPLICATION-BASED, NOT AUTOMATIC)
    const application = await this.prisma.$executeRaw`
      INSERT INTO council_verification_application (
        profile_id,
        company_id,
        company_email,
        position,
        department,
        employee_id,
        justification,
        status,
        applied_at
      ) VALUES (
        ${dto.userId},
        ${companyData.id},
        ${dto.companyEmail},
        ${dto.position},
        ${dto.department},
        ${dto.employeeId || null},
        ${dto.justification},
        'pending_email',
        NOW()
      )
      RETURNING *
    `;

    // Send verification email
    await this.sendVerificationEmail(dto.companyEmail, dto.userId);

    return {
      success: true,
      message: 'Application submitted. Verification email sent. This is a multi-step approval process.',
      note: 'Your application will be reviewed by: 1) Email verification, 2) Company admin, 3) Platform admin',
      application,
    };
  }

  async verifyCompanyEmail(userId: string, token: string) {
    // Verify token
    const application = await this.prisma.$queryRaw`
      SELECT * FROM council_verification_application
      WHERE profile_id = ${userId}
        AND verification_token = ${token}
        AND status = 'pending_email'
    `;

    if (!application || application.length === 0) {
      throw new Error('Invalid verification token');
    }

    // Update status
    await this.prisma.$executeRaw`
      UPDATE council_verification_application
      SET status = 'pending_admin_approval',
          email_verified_at = NOW()
      WHERE profile_id = ${userId}
    `;

    // Notify company admin
    await this.notifyCompanyAdmin(application[0].company_id, userId);

    return {
      success: true,
      message: 'Email verified. Waiting for company admin approval.',
    };
  }

  async approveByCompanyAdmin(dto: {
    applicationId: string;
    adminId: string;
    approvedPosition: string;
    authorityLevel: 'employee' | 'manager' | 'executive' | 'ceo';
  }) {
    // Verify admin has permission
    const admin = await this.prisma.$queryRaw`
      SELECT * FROM profile
      WHERE id = ${dto.adminId}
        AND verification_level IN ('council_verified', 'authority_verified')
    `;

    if (!admin || admin.length === 0) {
      throw new Error('Unauthorized: Admin verification required');
    }

    // Company admin approval (NOT FINAL - needs platform admin)
    await this.prisma.$executeRaw`
      UPDATE council_verification_application
      SET status = 'pending_platform_approval',
          company_approved_by = ${dto.adminId},
          approved_position = ${dto.approvedPosition},
          authority_level = ${dto.authorityLevel},
          company_approved_at = NOW()
      WHERE id = ${dto.applicationId}
    `;

    return {
      success: true,
      message: 'Company admin approved. Awaiting platform admin final approval.',
      note: 'This is an application-based process. Platform admin must review before granting Star authority.',
    };
  }

  async approveByPlatformAdmin(dto: {
    applicationId: string;
    platformAdminId: string;
    finalDecision: 'approve' | 'reject';
    notes?: string;
  }) {
    // Verify platform admin
    const admin = await this.prisma.$queryRaw`
      SELECT * FROM profile
      WHERE id = ${dto.platformAdminId}
        AND role = 'platform_admin'
    `;

    if (!admin || admin.length === 0) {
      throw new Error('Unauthorized: Platform admin access required');
    }

    if (dto.finalDecision === 'reject') {
      await this.prisma.$executeRaw`
        UPDATE council_verification_application
        SET status = 'rejected',
            platform_admin_notes = ${dto.notes || 'Application rejected'},
            reviewed_at = NOW()
        WHERE id = ${dto.applicationId}
      `;

      return {
        success: true,
        message: 'Application rejected by platform admin',
      };
    }

    // FINAL APPROVAL - Grant verification
    await this.prisma.$executeRaw`
      UPDATE council_verification_application
      SET status = 'approved',
          platform_approved_by = ${dto.platformAdminId},
          platform_admin_notes = ${dto.notes || 'Approved'},
          approved_at = NOW()
      WHERE id = ${dto.applicationId}
    `;

    // Get application details
    const app = await this.prisma.$queryRaw`
      SELECT * FROM council_verification_application WHERE id = ${dto.applicationId}
    `;

    const application = app[0];

    // Update user profile based on authority level (from application, not dto)
    let verificationLevel = 'council_verified';
    let canPostToVerified = false;

    // IMPORTANT: Only executives/CEOs get Star authority (application-based approval)
    if (application.authority_level === 'executive' || application.authority_level === 'ceo') {
      verificationLevel = 'authority_verified';
      canPostToVerified = true;
      
      // Create Star validator entry (ONLY after platform admin approval)
      await this.createStarValidator(application.profile_id, application.approved_position);
    }

    await this.prisma.$executeRaw`
      UPDATE profile
      SET verification_level = ${verificationLevel},
          verified_at = NOW()
      WHERE id = ${application.profile_id}
    `;

    // Create verified entity if can post to verified feed
    if (canPostToVerified) {
      await this.prisma.$executeRaw`
        INSERT INTO verified_entity (
          profile_id,
          entity_type,
          verification_type,
          verification_proof_hash,
          verified_at
        ) VALUES (
          ${application.profile_id},
          'individual',
          'company_verified',
          'company_${application.company_id}',
          NOW()
        )
        ON CONFLICT DO NOTHING
      `;
    }

    return {
      success: true,
      message: 'User verified successfully',
      verificationLevel,
      canPostToVerified,
    };
  }

  async getCompanyApplications(companyId: string) {
    const applications = await this.prisma.$queryRaw`
      SELECT 
        cva.*,
        p.display_name,
        p.email
      FROM council_verification_application cva
      JOIN profile p ON cva.profile_id = p.id
      WHERE cva.company_id = ${companyId}
        AND cva.status = 'pending_admin_approval'
      ORDER BY cva.applied_at DESC
    `;

    return applications;
  }

  async revokeCompanyVerification(userId: string, reason: string) {
    // Revoke verification
    await this.prisma.$executeRaw`
      UPDATE profile
      SET verification_level = 'verified',
          verified_at = NULL
      WHERE id = ${userId}
    `;

    // Remove from verified entities
    await this.prisma.$executeRaw`
      DELETE FROM verified_entity
      WHERE profile_id = ${userId}
        AND verification_type = 'company_verified'
    `;

    // Remove star validator status
    await this.prisma.$executeRaw`
      DELETE FROM star_validator
      WHERE profile_id = ${userId}
    `;

    // Log revocation
    await this.prisma.$executeRaw`
      INSERT INTO verification_revocation_log (
        profile_id,
        reason,
        revoked_at
      ) VALUES (${userId}, ${reason}, NOW())
    `;

    return {
      success: true,
      message: 'Company verification revoked',
    };
  }

  private async createStarValidator(userId: string, position: string) {
    await this.prisma.$executeRaw`
      INSERT INTO star_validator (
        profile_id,
        jurisdiction,
        authority_type,
        position,
        created_at
      ) VALUES (
        ${userId},
        'company_authority',
        'corporate',
        ${position},
        NOW()
      )
      ON CONFLICT DO NOTHING
    `;
  }

  private async sendVerificationEmail(email: string, userId: string) {
    // TODO: Implement email service
    const token = this.generateVerificationToken();
    
    await this.prisma.$executeRaw`
      UPDATE council_verification_application
      SET verification_token = ${token}
      WHERE profile_id = ${userId}
    `;

    // Send email with token
    console.log(`Verification email sent to ${email} with token: ${token}`);
  }

  private async notifyCompanyAdmin(companyId: string, userId: string) {
    // TODO: Implement notification service
    console.log(`Notifying company ${companyId} admin about user ${userId}`);
  }

  private generateVerificationToken(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }
}
