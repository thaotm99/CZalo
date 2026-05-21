import { Body, Controller, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PushTokensService } from './push-tokens.service';
import { UpsertPushTokenDto } from './dto/upsert-push-token.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../../system-db/entities/user.entity';

@ApiTags('Push Tokens')
@ApiBearerAuth('JWT')
@Controller('push-tokens')
export class PushTokensController {
  constructor(private readonly pushTokensService: PushTokensService) {}

  @Put()
  @ApiOperation({ summary: 'Register or update FCM push token (upsert per platform)' })
  upsert(@CurrentUser() user: User, @Body() dto: UpsertPushTokenDto) {
    return this.pushTokensService.upsert(user.id, dto);
  }
}
