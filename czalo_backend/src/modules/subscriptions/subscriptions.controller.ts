import { Body, Controller, Get, Param, Post, RawBodyRequest, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { Request } from 'express';
import { SubscriptionsService } from './subscriptions.service';
import { WebhookVerifierService } from './webhook-verifier.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../../system-db/entities/user.entity';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly subscriptionsService: SubscriptionsService,
    private readonly webhookVerifier: WebhookVerifierService,
  ) {}

  @Get()
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'List subscription history for current user' })
  getAll(@CurrentUser() user: User) {
    return this.subscriptionsService.findByUser(user.id);
  }

  @Post()
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Initiate a Pro subscription (returns pending record)' })
  create(@CurrentUser() user: User, @Body() dto: CreateSubscriptionDto) {
    return this.subscriptionsService.create(user.id, dto);
  }

  /**
   * Payment gateway webhook — SePay / MoMo / ZaloPay.
   * HMAC-SHA256 signature verified before activating subscription.
   */
  @Public()
  @Post('webhook/:provider')
  @ApiOperation({ summary: 'Payment webhook (called by payment gateway, not app)' })
  @ApiParam({ name: 'provider', enum: ['sepay', 'momo', 'zalopay'] })
  webhook(
    @Param('provider') provider: string,
    @Req() req: RawBodyRequest<Request>,
    @Body() body: any,
  ) {
    this.webhookVerifier.verify(provider, req.headers as Record<string, string>, req.rawBody);
    const reference: string = body?.reference || (body?.partnerCode + body?.orderId) || '';
    return this.subscriptionsService.activateFromWebhook(reference);
  }
}
