import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Subscription,
  SubscriptionPlanType,
  SubscriptionStatus,
  PLAN_AMOUNTS,
} from '../../../system-db/entities/subscription.entity';
import { User, PlanType } from '../../../system-db/entities/user.entity';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';

const PLAN_DAYS: Record<SubscriptionPlanType, number> = {
  [SubscriptionPlanType.MONTHLY]:   30,
  [SubscriptionPlanType.QUARTERLY]: 90,
  [SubscriptionPlanType.YEARLY]:    365,
};

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription) private readonly subRepo: Repository<Subscription>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  findByUser(userId: string): Promise<Subscription[]> {
    return this.subRepo.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  async create(userId: string, dto: CreateSubscriptionDto): Promise<Subscription> {
    const startedAt = new Date();
    const expiresAt = new Date(startedAt);
    expiresAt.setDate(expiresAt.getDate() + PLAN_DAYS[dto.planType]);

    return this.subRepo.save(this.subRepo.create({
      userId,
      planType: dto.planType,
      amount: PLAN_AMOUNTS[dto.planType],
      startedAt,
      expiresAt,
      paymentMethod: dto.paymentMethod,
      status: SubscriptionStatus.PENDING,
    }));
  }

  /** Called by payment webhook after successful payment */
  async activateFromWebhook(paymentReference: string): Promise<void> {
    const sub = await this.subRepo.findOne({ where: { paymentReference } });
    if (!sub || sub.status !== SubscriptionStatus.PENDING) return;

    await this.subRepo.update(sub.id, { status: SubscriptionStatus.ACTIVE });
    await this.userRepo.update(sub.userId, { plan: PlanType.PRO, planExpiresAt: sub.expiresAt });
  }
}
