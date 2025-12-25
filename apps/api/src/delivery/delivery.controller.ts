import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { DeliveryTrackingService } from './delivery-tracking.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('delivery')
export class DeliveryController {
  constructor(
    private readonly deliveryService: DeliveryTrackingService,
  ) {}

  /**
   * Create optimized delivery route
   */
  @Post('routes/create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createRoute(
    @Req() req: any,
    @Body()
    body: {
      courierId: string;
      stops: Array<{
        orderId: string;
        address: string;
        latitude: number;
        longitude: number;
        priority: number;
        timeWindow?: { start: Date; end: Date };
      }>;
      startLocation: { latitude: number; longitude: number };
    },
  ) {
    const route = await this.deliveryService.createOptimizedRoute(body);

    return {
      success: true,
      route: {
        id: route.id,
        totalDistance: route.totalDistance,
        estimatedDuration: route.estimatedDuration,
        optimizedOrder: route.optimizedOrder,
        stops: route.stops.length,
      },
      message: 'Route optimized',
    };
  }

  /**
   * Update courier location
   */
  @Post('location/update')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateLocation(
    @Req() req: any,
    @Body()
    body: {
      latitude: number;
      longitude: number;
      heading: number;
      speed: number;
      accuracy: number;
    },
  ) {
    await this.deliveryService.updateLocation({
      courierId: req.user.profileId,
      ...body,
    });

    return {
      success: true,
      message: 'Location updated',
    };
  }

  /**
   * Get live tracking
   */
  @Get('routes/:id/track')
  async getLiveTracking(@Param('id') routeId: string) {
    const tracking = await this.deliveryService.getLiveTracking(routeId);

    return {
      success: true,
      tracking: {
        route: {
          id: tracking.route.id,
          status: tracking.route.status,
          totalDistance: tracking.route.totalDistance,
          estimatedDuration: tracking.route.estimatedDuration,
        },
        courierLocation: tracking.courierLocation,
        nextStop: tracking.nextStop,
        eta: tracking.eta,
      },
    };
  }

  /**
   * Calculate ETA for stop
   */
  @Get('routes/:routeId/stops/:stopId/eta')
  async calculateETA(
    @Param('routeId') routeId: string,
    @Param('stopId') stopId: string,
  ) {
    const eta = await this.deliveryService.calculateETA(routeId, stopId);

    return {
      success: true,
      eta,
    };
  }

  /**
   * Complete delivery
   */
  @Post('routes/:routeId/stops/:stopId/complete')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async completeDelivery(
    @Param('routeId') routeId: string,
    @Param('stopId') stopId: string,
    @Body()
    body: {
      photoUrl: string;
      signature?: string;
      recipientName?: string;
      notes?: string;
      latitude: number;
      longitude: number;
    },
  ) {
    const stop = await this.deliveryService.completeDelivery({
      routeId,
      stopId,
      proof: {
        photoUrl: body.photoUrl,
        signature: body.signature,
        recipientName: body.recipientName,
        notes: body.notes,
        timestamp: new Date(),
        location: {
          latitude: body.latitude,
          longitude: body.longitude,
        },
      },
    });

    return {
      success: true,
      stop,
      message: 'Delivery completed',
    };
  }
}
