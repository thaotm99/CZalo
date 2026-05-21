import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PushTokensController } from './push-tokens.controller';
import { PushTokensService } from './push-tokens.service';
import { PushToken } from '../../../system-db/entities/push-token.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PushToken])],
  controllers: [PushTokensController],
  providers: [PushTokensService],
})
export class PushTokensModule {}
