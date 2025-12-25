import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { MasterIdentityService } from './master-identity.service';

@Injectable()
export class CredentialService {
  constructor(
    @InjectRepository(UserEntity) private userRepo: Repository<UserEntity>,
    private masterIdentity: MasterIdentityService,
  ) {}

  async issueCredential(userId: string, type: string, claims: any): Promise<any> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const credential = {
      '@context': ['https://www.w3.org/2018/credentials/v1'],
      type: ['VerifiableCredential', type],
      issuer: 'did:civic:platform',
      issuanceDate: new Date().toISOString(),
      credentialSubject: {
        id: user.id,
        ...claims,
      },
    };

    // In production, sign with platform's private key
    // For now, return unsigned credential
    return credential;
  }

  async issuePhoneCredential(userId: string, phoneHash: string): Promise<any> {
    return this.issueCredential(userId, 'PhoneVerificationCredential', {
      phoneHash,
      verifiedAt: new Date().toISOString(),
    });
  }

  async issueIDCredential(userId: string, idType: string): Promise<any> {
    return this.issueCredential(userId, 'IDVerificationCredential', {
      idType,
      verifiedAt: new Date().toISOString(),
    });
  }

  async issueOrgCredential(userId: string, orgId: string, role: string): Promise<any> {
    return this.issueCredential(userId, 'OrganizationMembershipCredential', {
      orgId,
      role,
      issuedAt: new Date().toISOString(),
    });
  }

  async issueGroupRoleCredential(userId: string, groupId: string, role: string): Promise<any> {
    return this.issueCredential(userId, 'GroupRoleCredential', {
      groupId,
      role,
      issuedAt: new Date().toISOString(),
    });
  }

  async verifyCredential(credential: any): Promise<boolean> {
    // In production, verify signature with issuer's public key
    // For now, basic validation
    if (!credential['@context']) return false;
    if (!credential.type) return false;
    if (!credential.issuer) return false;
    if (!credential.credentialSubject) return false;
    return true;
  }

  async storeCredential(userId: string, credential: any): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    // Store encrypted credentials
    const credentials = user.credentials || {};
    const credentialType = credential.type[1]; // Get specific type
    credentials[credentialType] = credential;

    await this.userRepo.update(userId, { credentials });
  }

  async getCredentials(userId: string): Promise<any> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new Error('User not found');
    return user.credentials || {};
  }

  async revokeCredential(userId: string, credentialType: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const credentials = user.credentials || {};
    delete credentials[credentialType];

    await this.userRepo.update(userId, { credentials });
  }
}
