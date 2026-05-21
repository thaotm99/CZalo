import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { User } from './user.entity';

export enum MessageStatus {
  UNREAD   = 'unread',
  READ     = 'read',
  ACCEPTED = 'accepted',
  MISSED   = 'missed',
  DECLINED = 'declined',
}

@Entity('messages')
@Index(['userId', 'receivedAt'])
@Index(['userId', 'matched', 'receivedAt'])
@Index(['userId', 'status'])
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'zalo_group_id', type: 'varchar', length: 100, nullable: true })
  zaloGroupId: string | null;

  @Column({ name: 'group_name', type: 'varchar', length: 200, nullable: true })
  groupName: string | null;

  @Column({ name: 'sender_id', type: 'varchar', length: 100, nullable: true })
  senderId: string | null;

  @Column({ name: 'sender_name', type: 'varchar', length: 100, nullable: true })
  senderName: string | null;

  /** Hex color for avatar circle fallback */
  @Column({ name: 'sender_avatar', type: 'varchar', length: 20, nullable: true })
  senderAvatar: string | null;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'boolean', default: false })
  matched: boolean;

  /** Keywords that triggered the match — PostgreSQL text array */
  @Column({ name: 'matched_keywords', type: 'text', array: true, nullable: true })
  matchedKeywords: string[] | null;

  @Column({ type: 'enum', enum: MessageStatus, default: MessageStatus.UNREAD })
  status: MessageStatus;

  @Column({ name: 'reply_text', type: 'text', nullable: true })
  replyText: string | null;

  @Column({ name: 'replied_at', type: 'timestamptz', nullable: true })
  repliedAt: Date | null;

  @Column({ name: 'received_at', type: 'timestamptz' })
  receivedAt: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  // Relation
  @ManyToOne(() => User, (u) => u.messages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
