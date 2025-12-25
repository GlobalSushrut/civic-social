import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  MarketplaceListingEntity,
  ListingStatus,
} from '../entities/marketplace-listing.entity';
import { GroupMemberEntity } from '../entities/group-member.entity';

@Injectable()
export class MarketplaceService {
  constructor(
    @InjectRepository(MarketplaceListingEntity)
    private listingRepository: Repository<MarketplaceListingEntity>,
    @InjectRepository(GroupMemberEntity)
    private groupMemberRepository: Repository<GroupMemberEntity>,
  ) {}

  async createListing(data: any) {
    if (!data.survaCellId) {
      throw new BadRequestException('survaCellId is required');
    }

    const member = await this.groupMemberRepository.findOne({
      where: {
        groupId: data.survaCellId,
        userId: data.profileId,
        status: 'active',
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this group');
    }

    if (!member.permissions.includes('create_listing') && !member.permissions.includes('all')) {
      throw new ForbiddenException('No permission to create listings');
    }

    const listing = this.listingRepository.create({
      profileId: data.profileId,
      survaCellId: data.survaCellId,
      title: data.title,
      description: data.description,
      listingType: data.listingType,
      category: data.category,
      pricingType: data.pricingType,
      price: data.price,
      startingBid: data.startingBid,
      images: data.images,
      address: data.address,
      status: ListingStatus.DRAFT,
    });

    return await this.listingRepository.save(listing);
  }

  async getListingById(id: string) {
    return await this.listingRepository.findOne({ where: { id } });
  }

  async searchListings(filters: {
    query?: string;
    category?: string;
    listingType?: string;
    minPrice?: number;
    maxPrice?: number;
    lat?: number;
    lon?: number;
    radius?: number;
    limit: number;
  }) {
    const query = this.listingRepository
      .createQueryBuilder('listing')
      .where('listing.status = :status', { status: 'active' });

    if (filters.query) {
      query.andWhere(
        '(listing.title ILIKE :query OR listing.description ILIKE :query)',
        { query: `%${filters.query}%` },
      );
    }

    if (filters.category) {
      query.andWhere('listing.category = :category', {
        category: filters.category,
      });
    }

    if (filters.listingType) {
      query.andWhere('listing.listingType = :listingType', {
        listingType: filters.listingType,
      });
    }

    if (filters.minPrice !== undefined) {
      query.andWhere('listing.price >= :minPrice', {
        minPrice: filters.minPrice,
      });
    }

    if (filters.maxPrice !== undefined) {
      query.andWhere('listing.price <= :maxPrice', {
        maxPrice: filters.maxPrice,
      });
    }

    if (filters.lat && filters.lon) {
      query.andWhere(
        `ST_DWithin(
          listing.location::geography,
          ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography,
          :radius
        )`,
        { lat: filters.lat, lon: filters.lon, radius: filters.radius },
      );
    }

    return await query
      .orderBy('listing.createdAt', 'DESC')
      .limit(filters.limit)
      .getMany();
  }

  async placeBid(data: {
    listingId: string;
    bidderId: string;
    amount: number;
    message?: string;
  }) {
    // Implementation would use marketplace_bid table
    return {
      id: Math.random().toString(36),
      listingId: data.listingId,
      bidderId: data.bidderId,
      amount: data.amount,
      message: data.message,
      status: 'pending',
      createdAt: new Date(),
    };
  }

  async createTransaction(data: {
    listingId: string;
    buyerId: string;
    deliveryAddress?: any;
    paymentMethodId?: string;
  }) {
    const listing = await this.getListingById(data.listingId);

    if (!listing) {
      throw new Error('Listing not found');
    }

    // Implementation would use marketplace_transaction table
    return {
      id: Math.random().toString(36),
      listingId: data.listingId,
      sellerId: listing.profileId,
      buyerId: data.buyerId,
      amount: listing.price || 0,
      currency: listing.currency,
      status: 'pending',
      deliveryAddress: data.deliveryAddress,
      createdAt: new Date(),
    };
  }

  async listListings(filters: {
    status?: string;
    survaCellId?: string;
    limit: number;
  }) {
    const query = this.listingRepository.createQueryBuilder('listing');

    if (filters.status) {
      query.andWhere('listing.status = :status', { status: filters.status });
    }

    if (filters.survaCellId) {
      query.andWhere('listing.survaCellId = :survaCellId', {
        survaCellId: filters.survaCellId,
      });
    }

    return await query
      .orderBy('listing.createdAt', 'DESC')
      .limit(filters.limit)
      .getMany();
  }
}
