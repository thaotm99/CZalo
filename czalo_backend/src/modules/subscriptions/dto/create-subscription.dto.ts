import { IsEnum, IsOptional, IsString } from 'class-validator';
import { SubscriptionPlanType } from '../../../../system-db/entities/subscription.entity';

export class CreateSubscriptionDto {
  @IsEnum(SubscriptionPlanType)
  planType: SubscriptionPlanType;

  @IsOptional() @IsString()
  paymentMethod?: string;
}
