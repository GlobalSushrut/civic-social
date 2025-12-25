import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { MarketplaceService } from './marketplace.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('marketplace')
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  /**
   * Task 53: POST /api/marketplace/listings/create
   */
  @Post('listings/create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createListing(
    @Req() req: any,
    @Body()
    body: {
      title: string;
      description: string;
      listingType: string;
      category: string;
      pricingType: string;
      price?: number;
      startingBid?: number;
      images?: any[];
      latitude?: number;
      longitude?: number;
      address?: string;
      survaCellId?: string;
    },
  ) {
    const listing = await this.marketplaceService.createListing({
      profileId: req.user.profileId,
      ...body,
    });

    return {
      success: true,
      listing: {
        id: listing.id,
        title: listing.title,
        pricingType: listing.pricingType,
        price: listing.price,
        status: listing.status,
        createdAt: listing.createdAt,
      },
    };
  }

  /**
   * Task 54: GET /api/marketplace/listings/:id
   */
  @Get('listings/:id')
  async getListing(@Param('id') id: string) {
    const listing = await this.marketplaceService.getListingById(id);

    if (!listing) {
      return {
        success: false,
        error: 'Listing not found',
      };
    }

    return {
      success: true,
      listing,
    };
  }

  /**
   * Task 55: GET /api/marketplace/search
   */
  @Get('search')
  async searchListings(
    @Query('q') query?: string,
    @Query('category') category?: string,
    @Query('listingType') listingType?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('lat') lat?: string,
    @Query('lon') lon?: string,
    @Query('radius') radius?: string,
    @Query('limit') limit?: string,
  ) {
    const listings = await this.marketplaceService.searchListings({
      query,
      category,
      listingType,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      lat: lat ? parseFloat(lat) : undefined,
      lon: lon ? parseFloat(lon) : undefined,
      radius: radius ? parseFloat(radius) : 10000,
      limit: parseInt(limit || '20'),
    });

    return {
      success: true,
      listings,
      count: listings.length,
    };
  }

  /**
   * Task 56: POST /api/marketplace/listings/:id/bid
   */
  @Post('listings/:id/bid')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async placeBid(
    @Param('id') listingId: string,
    @Req() req: any,
    @Body() body: { amount: number; message?: string },
  ) {
    const bid = await this.marketplaceService.placeBid({
      listingId,
      bidderId: req.user.profileId,
      amount: body.amount,
      message: body.message,
    });

    return {
      success: true,
      bid,
    };
  }

  /**
   * Task 57: POST /api/marketplace/buy
   */
  @Post('buy')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async buyListing(
    @Req() req: any,
    @Body()
    body: {
      listingId: string;
      deliveryAddress?: any;
      paymentMethodId?: string;
    },
  ) {
    const transaction = await this.marketplaceService.createTransaction({
      listingId: body.listingId,
      buyerId: req.user.profileId,
      deliveryAddress: body.deliveryAddress,
      paymentMethodId: body.paymentMethodId,
    });

    return {
      success: true,
      transaction: {
        id: transaction.id,
        amount: transaction.amount,
        status: transaction.status,
        createdAt: transaction.createdAt,
      },
    };
  }

  @Get('listings')
  async listListings(
    @Query('status') status?: string,
    @Query('survaCellId') survaCellId?: string,
    @Query('limit') limit?: string,
  ) {
    const listings = await this.marketplaceService.listListings({
      status,
      survaCellId,
      limit: parseInt(limit || '20'),
    });

    return {
      success: true,
      listings,
    };
  }
}
