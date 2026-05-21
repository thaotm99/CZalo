import {
  ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx    = host.switchToHttp();
    const res    = ctx.getResponse<Response>();
    const req    = ctx.getRequest<Request>();
    const status = exception.getStatus?.() ?? HttpStatus.INTERNAL_SERVER_ERROR;
    const body   = exception.getResponse();

    const message =
      typeof body === 'object' && 'message' in (body as object)
        ? (body as any).message
        : exception.message;

    this.logger.error(`${req.method} ${req.url} → ${status}`);

    res.status(status).json({
      statusCode: status,
      message: Array.isArray(message) ? message[0] : message,
      error: exception.name,
      path: req.url,
      timestamp: new Date().toISOString(),
    });
  }
}
