import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { helmetConfig } from './security/helmet.config';
import { corsConfig } from './security/cors.config';

/**
 * Bootstrap Application
 * Phase 1: Foundation - Tasks 31-35 Security Implementation
 */
async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ 
      logger: true,
      trustProxy: true, // For rate limiting behind proxy
    }),
  );

  app.setGlobalPrefix('api');

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global logging interceptor
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Task 34: Global validation pipe with sanitization
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
      disableErrorMessages: process.env.NODE_ENV === 'production',
    }),
  );

  // Task 33: Helmet.js security headers
  app.use(helmet(helmetConfig));

  // Task 32: CORS configuration
  app.enableCors(corsConfig as any);

  // Task 31: Rate limiting is configured in AppModule with ThrottlerModule

  // Root route
  const http = app.getHttpAdapter().getInstance();
  http.get('/', async (_req: any, reply: any) => {
    reply.send({
      status: 'OK',
      service: 'Civic Social API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  });

  // Health check endpoint
  http.get('/health', async (_req: any, reply: any) => {
    reply.send({
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  const port = process.env.PORT
    ? Number(process.env.PORT)
    : process.env.API_PORT
      ? Number(process.env.API_PORT)
      : 3002;
  await app.listen({ port, host: '0.0.0.0' });
  
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Civic Social API - Phase 1: Foundation Complete     ║
║                                                           ║
║   📡 Server:     http://localhost:${port}                    ║
║   🔐 Security:   Helmet + CORS + Rate Limiting            ║
║   🔑 Auth:       BIP39 + Ed25519 + JWT                    ║
║   💾 Database:   PostgreSQL + PostGIS                     ║
║                                                           ║
║   ✅ Tasks 1-35 Complete                                  ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
}

bootstrap().catch((error) => {
  console.error('❌ Failed to start application:', error);
  process.exit(1);
});
