import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../../system-db/entities/user.entity';
import { UserSettings } from '../../system-db/entities/user-settings.entity';
import { Keyword } from '../../system-db/entities/keyword.entity';
import { Message } from '../../system-db/entities/message.entity';
import { Subscription } from '../../system-db/entities/subscription.entity';
import { PushToken } from '../../system-db/entities/push-token.entity';

export const databaseConfig = (config: ConfigService): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: config.get('DB_HOST', 'localhost'),
  port: config.get<number>('DB_PORT', 5432),
  username: config.get('DB_USERNAME', 'postgres'),
  password: config.get('DB_PASSWORD', 'password'),
  database: config.get('DB_DATABASE', 'czalo_db'),
  entities: [User, UserSettings, Keyword, Message, Subscription, PushToken],
  // Only sync in development — use migration SQL in production
  synchronize: config.get('NODE_ENV') === 'development',
  logging: config.get('NODE_ENV') === 'development',
  ssl: config.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
});
