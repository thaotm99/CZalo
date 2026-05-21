import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsService } from './subscriptions.service';
import { WebhookVerifierService } from './webhook-verifier.service';
import { Subscription } from '../../../system-db/entities/subscription.entity';
import { User } from '../../../system-db/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Subscription, User])],
  controllers: [SubscriptionsController],
  providers: [SubscriptionsService, WebhookVerifierService],
})
export class SubscriptionsModule {}
