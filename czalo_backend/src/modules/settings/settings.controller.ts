import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../../system-db/entities/user.entity';

@ApiTags('Settings')
@ApiBearerAuth('JWT')
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get user app settings' })
  get(@CurrentUser() user: User) {
    return this.settingsService.findByUserId(user.id);
  }

  @Patch()
  @ApiOperation({ summary: 'Update app settings (partial)' })
  update(@CurrentUser() user: User, @Body() dto: UpdateSettingsDto) {
    return this.settingsService.update(user.id, dto);
  }
}
