import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToOne, OneToMany,
} from 'typeorm';
import { UserSettings } from './user-settings.entity';
import { Keyword } from './keyword.entity';
import { Message } from './message.entity';
import { Subscription } from './subscription.entity';
import { PushToken } from './push-token.entity';

export enum PlanType {
  FREE = 'free',
  PRO  = 'pro',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 15, unique: true })
  phone: string;

  @Column({ name: 'display_name', type: 'varchar', length: 100, nullable: true })
  displayName: string | null;

  @Column({ name: 'password_hash', type: 'varchar', length: 255, nullable: true, select: false })
  passwordHash: string | null;

  @Column({ type: 'enum', enum: PlanType, default: PlanType.FREE })
  plan: PlanType;

  @Column({ name: 'plan_expires_at', type: 'timestamptz', nullable: true })
  planExpiresAt: Date | null;

  @Column({ name: 'zalo_user_id', type: 'varchar', length: 100, nullable: true, unique: true })
  zaloUserId: string | null;

  /** AES-256 encrypted — never expose in API response */
  @Column({ name: 'zalo_access_token', type: 'text', nullable: true, select: false })
  zaloAccessToken: string | null;

  /** AES-256 encrypted — never expose in API response */
  @Column({ name: 'zalo_refresh_token', type: 'text', nullable: true, select: false })
  zaloRefreshToken: string | null;

  @Column({ name: 'zalo_linked_at', type: 'timestamptz', nullable: true })
  zaloLinkedAt: Date | null;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
  lastLoginAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  // Relations
  @OneToOne(() => UserSettings, (s) => s.user, { cascade: true, eager: false })
  settings: UserSettings;

  @OneToMany(() => Keyword, (k) => k.user, { cascade: true })
  keywords: Keyword[];

  @OneToMany(() => Message, (m) => m.user)
  messages: Message[];

  @OneToMany(() => Subscription, (s) => s.user)
  subscriptions: Subscription[];

  @OneToMany(() => PushToken, (t) => t.user, { cascade: true })
  pushTokens: PushToken[];
}
