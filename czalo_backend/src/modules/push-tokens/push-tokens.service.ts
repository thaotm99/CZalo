import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PushToken } from '../../../system-db/entities/push-token.entity';
import { UpsertPushTokenDto } from './dto/upsert-push-token.dto';

@Injectable()
export class PushTokensService {
  constructor(@InjectRepository(PushToken) private readonly repo: Repository<PushToken>) {}

  async upsert(userId: string, dto: UpsertPushTokenDto): Promise<PushToken> {
    const existing = await this.repo.findOne({ where: { userId, platform: dto.platform } });
    if (existing) {
      await this.repo.update(existing.id, { token: dto.token });
      return { ...existing, token: dto.token };
    }
    return this.repo.save(this.repo.create({ userId, ...dto }));
  }
}
