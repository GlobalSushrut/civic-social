import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

/**
 * Real-time Delivery Tracking & Route Optimization
 * - Live GPS tracking
 * - ETA calculation with traffic
 * - Route optimization (TSP/VRP algorithms)
 * - Geofencing and notifications
 * - Proof of delivery
 */

export interface DeliveryRoute {
  id: string;
  courierId: string;
  stops: DeliveryStop[];
  optimizedOrder: number[];
  totalDistance: number;
  estimatedDuration: number;
  status: 'planned' | 'in_progress' | 'completed';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
}

export interface DeliveryStop {
  id: string;
  orderId: string;
  address: string;
  latitude: number;
  longitude: number;
  priority: number;
  timeWindow?: { start: Date; end: Date };
  estimatedArrival?: Date;
  actualArrival?: Date;
  status: 'pending' | 'en_route' | 'arrived' | 'delivered' | 'failed';
  proofOfDelivery?: ProofOfDelivery;
}

export interface ProofOfDelivery {
  photoUrl: string;
  signature?: string;
  recipientName?: string;
  notes?: string;
  timestamp: Date;
  location: { latitude: number; longitude: number };
}

export interface LiveLocation {
  courierId: string;
  latitude: number;
  longitude: number;
  heading: number;
  speed: number;
  accuracy: number;
  timestamp: Date;
}

export interface ETACalculation {
  stopId: string;
  estimatedArrival: Date;
  distance: number;
  duration: number;
  trafficDelay: number;
  confidence: number;
}

@Injectable()
export class DeliveryTrackingService {
  private routes: Map<string, DeliveryRoute> = new Map();
  private liveLocations: Map<string, LiveLocation> = new Map();
  private geofences: Map<string, Geofence> = new Map();

  constructor() {
    this.startLocationTracking();
  }

  /**
   * Create optimized delivery route
   */
  async createOptimizedRoute(data: {
    courierId: string;
    stops: Omit<DeliveryStop, 'id' | 'status'>[];
    startLocation: { latitude: number; longitude: number };
  }): Promise<DeliveryRoute> {
    const routeId = this.generateId();

    // Add IDs and status to stops
    const stops: DeliveryStop[] = data.stops.map(stop => ({
      ...stop,
      id: this.generateId(),
      status: 'pending',
    }));

    // Optimize route using nearest neighbor + 2-opt
    const optimizedOrder = await this.optimizeRoute(
      data.startLocation,
      stops,
    );

    // Calculate total distance and duration
    const { distance, duration } = await this.calculateRouteMetrics(
      data.startLocation,
      stops,
      optimizedOrder,
    );

    const route: DeliveryRoute = {
      id: routeId,
      courierId: data.courierId,
      stops,
      optimizedOrder,
      totalDistance: distance,
      estimatedDuration: duration,
      status: 'planned',
      createdAt: new Date(),
    };

    this.routes.set(routeId, route);

    // Create geofences for each stop
    stops.forEach(stop => {
      this.createGeofence(stop.id, stop.latitude, stop.longitude, 100);
    });

    return route;
  }

  /**
   * Optimize route using nearest neighbor + 2-opt algorithm
   */
  private async optimizeRoute(
    startLocation: { latitude: number; longitude: number },
    stops: DeliveryStop[],
  ): Promise<number[]> {
    if (stops.length === 0) return [];
    if (stops.length === 1) return [0];

    // Nearest neighbor initial solution
    const unvisited = new Set(stops.map((_, i) => i));
    const route: number[] = [];
    let current = startLocation;

    while (unvisited.size > 0) {
      let nearest = -1;
      let minDistance = Infinity;

      for (const idx of unvisited) {
        const stop = stops[idx];
        const dist = this.calculateDistance(
          current.latitude,
          current.longitude,
          stop.latitude,
          stop.longitude,
        );

        if (dist < minDistance) {
          minDistance = dist;
          nearest = idx;
        }
      }

      route.push(nearest);
      unvisited.delete(nearest);
      current = stops[nearest];
    }

    // Apply 2-opt optimization
    return this.twoOptOptimization(route, stops);
  }

  /**
   * 2-opt optimization to improve route
   */
  private twoOptOptimization(
    route: number[],
    stops: DeliveryStop[],
  ): number[] {
    let improved = true;
    let bestRoute = [...route];
    let bestDistance = this.calculateTotalDistance(bestRoute, stops);

    while (improved) {
      improved = false;

      for (let i = 0; i < route.length - 1; i++) {
        for (let j = i + 2; j < route.length; j++) {
          const newRoute = this.twoOptSwap(bestRoute, i, j);
          const newDistance = this.calculateTotalDistance(newRoute, stops);

          if (newDistance < bestDistance) {
            bestRoute = newRoute;
            bestDistance = newDistance;
            improved = true;
          }
        }
      }
    }

    return bestRoute;
  }

  /**
   * Perform 2-opt swap
   */
  private twoOptSwap(route: number[], i: number, j: number): number[] {
    const newRoute = [
      ...route.slice(0, i),
      ...route.slice(i, j + 1).reverse(),
      ...route.slice(j + 1),
    ];
    return newRoute;
  }

  /**
   * Calculate total route distance
   */
  private calculateTotalDistance(
    route: number[],
    stops: DeliveryStop[],
  ): number {
    let total = 0;
    for (let i = 0; i < route.length - 1; i++) {
      const from = stops[route[i]];
      const to = stops[route[i + 1]];
      total += this.calculateDistance(
        from.latitude,
        from.longitude,
        to.latitude,
        to.longitude,
      );
    }
    return total;
  }

  /**
   * Update courier live location
   */
  async updateLocation(data: {
    courierId: string;
    latitude: number;
    longitude: number;
    heading: number;
    speed: number;
    accuracy: number;
  }): Promise<void> {
    const location: LiveLocation = {
      ...data,
      timestamp: new Date(),
    };

    this.liveLocations.set(data.courierId, location);

    // Check geofences
    await this.checkGeofences(data.courierId, data.latitude, data.longitude);

    // Update ETAs for active routes
    await this.updateETAs(data.courierId);
  }

  /**
   * Calculate ETA with real-time traffic
   */
  async calculateETA(
    routeId: string,
    stopId: string,
  ): Promise<ETACalculation> {
    const route = this.routes.get(routeId);
    if (!route) {
      throw new Error('Route not found');
    }

    const courierLocation = this.liveLocations.get(route.courierId);
    if (!courierLocation) {
      throw new Error('Courier location not available');
    }

    const stop = route.stops.find(s => s.id === stopId);
    if (!stop) {
      throw new Error('Stop not found');
    }

    // Calculate distance
    const distance = this.calculateDistance(
      courierLocation.latitude,
      courierLocation.longitude,
      stop.latitude,
      stop.longitude,
    );

    // Base duration (assuming 40 km/h average speed)
    const baseDuration = (distance / 40) * 60; // minutes

    // Simulate traffic delay (in production, use real traffic API)
    const trafficDelay = this.estimateTrafficDelay(
      courierLocation,
      stop,
      new Date(),
    );

    const totalDuration = baseDuration + trafficDelay;
    const estimatedArrival = new Date(Date.now() + totalDuration * 60000);

    // Confidence based on distance and traffic
    const confidence = Math.max(0.5, 1 - (distance / 50) - (trafficDelay / baseDuration));

    return {
      stopId,
      estimatedArrival,
      distance,
      duration: totalDuration,
      trafficDelay,
      confidence,
    };
  }

  /**
   * Estimate traffic delay
   */
  private estimateTrafficDelay(
    from: { latitude: number; longitude: number },
    to: { latitude: number; longitude: number },
    time: Date,
  ): number {
    // Simplified traffic model
    const hour = time.getHours();
    
    // Rush hour multipliers
    let multiplier = 1.0;
    if ((hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19)) {
      multiplier = 1.5; // 50% slower during rush hour
    } else if (hour >= 22 || hour <= 6) {
      multiplier = 0.8; // 20% faster at night
    }

    const baseDelay = 5; // 5 minutes base delay
    return baseDelay * multiplier;
  }

  /**
   * Update all ETAs for a route
   */
  private async updateETAs(courierId: string): Promise<void> {
    for (const [routeId, route] of this.routes.entries()) {
      if (route.courierId === courierId && route.status === 'in_progress') {
        for (const stop of route.stops) {
          if (stop.status === 'pending' || stop.status === 'en_route') {
            const eta = await this.calculateETA(routeId, stop.id);
            stop.estimatedArrival = eta.estimatedArrival;
          }
        }
        this.routes.set(routeId, route);
      }
    }
  }

  /**
   * Create geofence for delivery stop
   */
  private createGeofence(
    stopId: string,
    latitude: number,
    longitude: number,
    radius: number,
  ): void {
    this.geofences.set(stopId, {
      id: stopId,
      latitude,
      longitude,
      radius,
      entered: false,
    });
  }

  /**
   * Check if courier entered any geofences
   */
  private async checkGeofences(
    courierId: string,
    latitude: number,
    longitude: number,
  ): Promise<void> {
    for (const [stopId, geofence] of this.geofences.entries()) {
      const distance = this.calculateDistance(
        latitude,
        longitude,
        geofence.latitude,
        geofence.longitude,
      );

      if (distance <= geofence.radius / 1000 && !geofence.entered) {
        geofence.entered = true;
        await this.handleGeofenceEntry(courierId, stopId);
      }
    }
  }

  /**
   * Handle geofence entry
   */
  private async handleGeofenceEntry(
    courierId: string,
    stopId: string,
  ): Promise<void> {
    // Find route and update stop status
    for (const [routeId, route] of this.routes.entries()) {
      if (route.courierId === courierId) {
        const stop = route.stops.find(s => s.id === stopId);
        if (stop && stop.status === 'en_route') {
          stop.status = 'arrived';
          stop.actualArrival = new Date();
          this.routes.set(routeId, route);
          
          // Send notification to customer
          console.log(`Courier arrived at stop ${stopId}`);
        }
      }
    }
  }

  /**
   * Mark delivery as complete with proof
   */
  async completeDelivery(data: {
    routeId: string;
    stopId: string;
    proof: ProofOfDelivery;
  }): Promise<DeliveryStop> {
    const route = this.routes.get(data.routeId);
    if (!route) {
      throw new Error('Route not found');
    }

    const stop = route.stops.find(s => s.id === data.stopId);
    if (!stop) {
      throw new Error('Stop not found');
    }

    stop.status = 'delivered';
    stop.proofOfDelivery = data.proof;
    
    this.routes.set(data.routeId, route);

    // Check if all stops completed
    const allCompleted = route.stops.every(s => 
      s.status === 'delivered' || s.status === 'failed'
    );

    if (allCompleted) {
      route.status = 'completed';
      route.completedAt = new Date();
      this.routes.set(data.routeId, route);
    }

    return stop;
  }

  /**
   * Get live tracking data
   */
  async getLiveTracking(routeId: string): Promise<{
    route: DeliveryRoute;
    courierLocation: LiveLocation | null;
    nextStop: DeliveryStop | null;
    eta: ETACalculation | null;
  }> {
    const route = this.routes.get(routeId);
    if (!route) {
      throw new Error('Route not found');
    }

    const courierLocation = this.liveLocations.get(route.courierId) || null;
    
    const nextStop = route.stops.find(
      s => s.status === 'pending' || s.status === 'en_route'
    ) || null;

    let eta: ETACalculation | null = null;
    if (nextStop) {
      eta = await this.calculateETA(routeId, nextStop.id);
    }

    return {
      route,
      courierLocation,
      nextStop,
      eta,
    };
  }

  /**
   * Calculate route metrics
   */
  private async calculateRouteMetrics(
    startLocation: { latitude: number; longitude: number },
    stops: DeliveryStop[],
    order: number[],
  ): Promise<{ distance: number; duration: number }> {
    let totalDistance = 0;
    let current = startLocation;

    for (const idx of order) {
      const stop = stops[idx];
      const dist = this.calculateDistance(
        current.latitude,
        current.longitude,
        stop.latitude,
        stop.longitude,
      );
      totalDistance += dist;
      current = stop;
    }

    // Estimate duration (40 km/h average + 5 min per stop)
    const duration = (totalDistance / 40) * 60 + stops.length * 5;

    return { distance: totalDistance, duration };
  }

  /**
   * Calculate distance between two points (Haversine formula)
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Start background location tracking
   */
  private startLocationTracking(): void {
    setInterval(() => {
      this.processLocationUpdates();
    }, 10000); // Every 10 seconds
  }

  /**
   * Process location updates
   */
  private async processLocationUpdates(): Promise<void> {
    for (const [courierId, location] of this.liveLocations.entries()) {
      // Check if location is stale (> 5 minutes)
      if (Date.now() - location.timestamp.getTime() > 300000) {
        console.log(`Stale location for courier ${courierId}`);
      }
    }
  }

  private generateId(): string {
    return crypto.randomBytes(16).toString('hex');
  }
}

interface Geofence {
  id: string;
  latitude: number;
  longitude: number;
  radius: number;
  entered: boolean;
}
