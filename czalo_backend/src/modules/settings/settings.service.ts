import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserSettings } from '../../../system-db/entities/user-settings.entity';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(UserSettings) private readonly settingsRepo: Repository<UserSettings>,
  ) {}

  async findByUserId(userId: string): Promise<UserSettings> {
    const settings = await this.settingsRepo.findOne({ where: { userId } });
    if (!settings) throw new NotFoundException('Settings not found');
    return settings;
  }

  async update(userId: string, dto: UpdateSettingsDto): Promise<UserSettings> {
    await this.settingsRepo.update({ userId }, dto);
    return this.findByUserId(userId);
  }
}
