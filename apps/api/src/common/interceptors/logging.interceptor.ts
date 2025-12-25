import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.url;
    const now = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const response = context.switchToHttp().getResponse();
          const delay = Date.now() - now;
          console.log({
            timestamp: new Date().toISOString(),
            method,
            url,
            statusCode: response.statusCode,
            responseTime: `${delay}ms`,
          });
        },
        error: (error) => {
          const delay = Date.now() - now;
          console.error({
            timestamp: new Date().toISOString(),
            method,
            url,
            error: error.message,
            responseTime: `${delay}ms`,
          });
        },
      }),
    );
  }
}
