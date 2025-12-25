import { FastifyCorsOptions } from '@fastify/cors';

/**
 * Task 32: CORS Configuration
 * Controls which origins can access the API
 */
export const corsConfig: FastifyCorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) {
      callback(null, true);
      return;
    }

    // Allowed origins
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'https://app.civic.local',
      'https://civic.app',
      // Add production domains here
    ];

    // Check if origin is allowed
    if (allowedOrigins.includes(origin) || origin.endsWith('.civic.app')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'), false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'X-Device-Id',
    'X-Signature',
  ],
  exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
  maxAge: 86400, // 24 hours
};
