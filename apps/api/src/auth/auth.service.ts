import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfileEntity } from '../entities/profile.entity';
import { CryptoService } from './crypto.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(ProfileEntity)
    private profileRepository: Repository<ProfileEntity>,
    private cryptoService: CryptoService,
  ) {}

  /**
   * Create new profile
   */
  async createProfile(data: {
    profileAddress: string;
    publicKey: string;
    displayName?: string;
    jurisdiction?: string;
  }): Promise<ProfileEntity> {
    // Generate commitments
    const rootPublicKeyCommitment = this.cryptoService.generateCommitment(
      data.publicKey,
    );
    const recoveryCommitment = this.cryptoService.generateCommitment(
      `recovery_${data.publicKey}`,
    );
    const jurisdictionCommitment = this.cryptoService.generateCommitment(
      data.jurisdiction || 'default',
    );
    const initialProofRoot = this.cryptoService.generateCommitment(
      `proof_${data.profileAddress}_${Date.now()}`,
    );

    const profile = this.profileRepository.create({
      profileAddress: data.profileAddress,
      rootPublicKeyCommitment,
      recoveryCommitment,
      jurisdictionCommitment,
      initialProofRoot,
      displayName: data.displayName,
      location: data.jurisdiction,
    });

    return await this.profileRepository.save(profile);
  }

  /**
   * Get profile by address
   */
  async getProfileByAddress(address: string): Promise<ProfileEntity | null> {
    return await this.profileRepository.findOne({
      where: { profileAddress: address },
    });
  }

  /**
   * Get profile by ID
   */
  async getProfileById(id: string): Promise<ProfileEntity | null> {
    return await this.profileRepository.findOne({
      where: { id },
    });
  }

  /**
   * Update last active timestamp
   */
  async updateLastActive(profileId: string): Promise<void> {
    await this.profileRepository.update(profileId, {
      lastActiveAt: new Date(),
    });
  }

  /**
   * Update profile
   */
  async updateProfile(
    profileId: string,
    data: Partial<ProfileEntity>,
  ): Promise<ProfileEntity> {
    await this.profileRepository.update(profileId, data);
    return await this.getProfileById(profileId);
  }
}
