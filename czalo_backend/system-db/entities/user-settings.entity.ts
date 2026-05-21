import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, OneToOne, JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

export enum NoticeStyle {
  TOP    = 'top',
  CENTER = 'center',
  BOTTOM = 'bottom',
}

export enum VoiceIndicatorStyle {
  WAVEFORM = 'waveform',
  PULSE    = 'pulse',
  SPEAKER  = 'speaker',
}

@Entity('user_settings')
export class UserSettings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId: string;

  @Column({ type: 'boolean', default: true })
  listening: boolean;

  @Column({ name: 'auto_accept', type: 'boolean', default: false })
  autoAccept: boolean;

  @Column({ name: 'auto_reply_template', type: 'text', default: 'Ok, em nhận' })
  autoReplyTemplate: string;

  @Column({ name: 'voice_on', type: 'boolean', default: true })
  voiceOn: boolean;

  /** TTS speed — range 0.5–2.0 */
  @Column({ name: 'voice_speed', type: 'decimal', precision: 3, scale: 1, default: 1.0 })
  voiceSpeed: number;

  /** Overlay display duration in seconds — range 5–60 */
  @Column({ name: 'notice_duration', type: 'integer', default: 10 })
  noticeDuration: number;

  /** UI font size in pt — range 12–20 */
  @Column({ name: 'font_size', type: 'integer', default: 14 })
  fontSize: number;

  @Column({ name: 'notice_style', type: 'enum', enum: NoticeStyle, default: NoticeStyle.TOP })
  noticeStyle: NoticeStyle;

  @Column({
    name: 'voice_indicator_style',
    type: 'enum',
    enum: VoiceIndicatorStyle,
    default: VoiceIndicatorStyle.WAVEFORM,
  })
  voiceIndicatorStyle: VoiceIndicatorStyle;

  /** Hex color — one of 5 brand swatches */
  @Column({ name: 'accent_color', type: 'varchar', length: 7, default: '#2F80FF' })
  accentColor: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  // Relation
  @OneToOne(() => User, (u) => u.settings)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
