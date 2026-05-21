import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { hmacSha256Equal } from '../../common/utils/encryption.util';

type Headers = Record<string, string | string[]>;

/** Verifies payment webhook signatures before processing activation. */
@Injectable()
export class WebhookVerifierService {
  private readonly logger = new Logger(WebhookVerifierService.name);

  constructor(private readonly config: ConfigService) {}

  verify(provider: string, headers: Headers, rawBody: Buffer): void {
    switch (provider.toLowerCase()) {
      case 'sepay':    return this.verifySepay(headers, rawBody);
      case 'momo':     return this.verifyMomo(headers, rawBody);
      case 'zalopay':  return this.verifyZalopay(headers, rawBody);
      default:
        this.logger.warn(`Unknown payment provider: ${provider} — skipping signature check`);
    }
  }

  /** SePay: X-Sepay-Signature = HMAC-SHA256(rawBody, SEPAY_WEBHOOK_SECRET) */
  private verifySepay(headers: Headers, rawBody: Buffer) {
    const secret = this.config.get<string>('SEPAY_WEBHOOK_SECRET');
    const sig = this.getHeader(headers, 'x-sepay-signature') ?? this.getHeader(headers, 'x-signature');
    this.assertSignature('SePay', secret, rawBody, sig);
  }

  /** MoMo: X-Momo-Signature = HMAC-SHA256(rawBody, MOMO_WEBHOOK_SECRET) */
  private verifyMomo(headers: Headers, rawBody: Buffer) {
    const secret = this.config.get<string>('MOMO_WEBHOOK_SECRET');
    const sig = this.getHeader(headers, 'x-momo-signature') ?? this.getHeader(headers, 'x-signature');
    this.assertSignature('MoMo', secret, rawBody, sig);
  }

  /** ZaloPay: X-Zalopay-Mac = HMAC-SHA256(rawBody, ZALOPAY_KEY2) */
  private verifyZalopay(headers: Headers, rawBody: Buffer) {
    const secret = this.config.get<string>('ZALOPAY_KEY2');
    const sig = this.getHeader(headers, 'x-zalopay-mac') ?? this.getHeader(headers, 'x-signature');
    this.assertSignature('ZaloPay', secret, rawBody, sig);
  }

  private assertSignature(
    provider: string,
    secret: string | undefined,
    rawBody: Buffer,
    candidate: string | undefined,
  ) {
    if (!secret) {
      this.logger.warn(`${provider} webhook secret not configured — rejecting`);
      throw new BadRequestException(`${provider} webhook secret not configured`);
    }
    if (!candidate) throw new BadRequestException(`Missing ${provider} signature header`);
    if (!hmacSha256Equal(secret, rawBody, candidate)) {
      throw new BadRequestException(`Invalid ${provider} signature`);
    }
  }

  private getHeader(headers: Headers, name: string): string | undefined {
    const val = headers[name];
    return Array.isArray(val) ? val[0] : val;
  }
}
