import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum SubscriptionPlanType {
  MONTHLY   = 'monthly',    // 99,000 VND
  QUARTERLY = 'quarterly',  // 249,000 VND
  YEARLY    = 'yearly',     // 799,000 VND
}

export enum SubscriptionStatus {
  PENDING   = 'pending',
  ACTIVE    = 'active',
  EXPIRED   = 'expired',
  CANCELLED = 'cancelled',
}

/** Amount in VND by plan type */
export const PLAN_AMOUNTS: Record<SubscriptionPlanType, number> = {
  [SubscriptionPlanType.MONTHLY]:   99_000,
  [SubscriptionPlanType.QUARTERLY]: 249_000,
  [SubscriptionPlanType.YEARLY]:    799_000,
};

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'plan_type', type: 'enum', enum: SubscriptionPlanType })
  planType: SubscriptionPlanType;

  /** Amount in VND */
  @Column({ type: 'integer' })
  amount: number;

  @Column({ name: 'started_at', type: 'timestamptz' })
  startedAt: Date;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt: Date;

  /** e.g. 'sepay', 'momo', 'zalopay', 'cash' */
  @Column({ name: 'payment_method', type: 'varchar', length: 50, nullable: true })
  paymentMethod: string | null;

  @Column({ name: 'payment_reference', type: 'varchar', length: 200, nullable: true })
  paymentReference: string | null;

  @Column({ type: 'enum', enum: SubscriptionStatus, default: SubscriptionStatus.PENDING })
  status: SubscriptionStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  // Relation
  @ManyToOne(() => User, (u) => u.subscriptions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
