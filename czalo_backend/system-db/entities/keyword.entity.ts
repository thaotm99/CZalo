import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  ManyToOne, JoinColumn, Unique,
} from 'typeorm';
import { User } from './user.entity';

export enum KeywordType {
  FILTER = 'filter', // từ khoá lọc cuốc
  HIDE   = 'hide',   // từ khoá bỏ qua
}

@Entity('keywords')
@Unique(['userId', 'keyword', 'type'])
export class Keyword {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 100 })
  keyword: string;

  @Column({ type: 'enum', enum: KeywordType })
  type: KeywordType;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  // Relation
  @ManyToOne(() => User, (u) => u.keywords, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
