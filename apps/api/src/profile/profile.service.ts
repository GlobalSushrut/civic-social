import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProfileEntity } from '../entities/profile.entity';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(ProfileEntity)
    private profileRepository: Repository<ProfileEntity>,
  ) {}

  async getProfileById(id: string): Promise<ProfileEntity | null> {
    return await this.profileRepository.findOne({ where: { id } });
  }

  async getProfileByAddress(address: string): Promise<ProfileEntity | null> {
    return await this.profileRepository.findOne({
      where: { profileAddress: address },
    });
  }

  async updateProfile(
    id: string,
    data: Partial<ProfileEntity>,
  ): Promise<ProfileEntity> {
    await this.profileRepository.update(id, data);
    return await this.getProfileById(id);
  }

  async searchProfiles(query: string, limit: number = 20): Promise<ProfileEntity[]> {
    return await this.profileRepository
      .createQueryBuilder('profile')
      .where('profile.displayName ILIKE :query', { query: `%${query}%` })
      .orWhere('profile.bio ILIKE :query', { query: `%${query}%` })
      .andWhere('profile.isPublic = true')
      .limit(limit)
      .getMany();
  }
}
