import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Keyword, KeywordType } from '../../../system-db/entities/keyword.entity';
import { CreateKeywordDto } from './dto/create-keyword.dto';
import { BulkKeywordsDto } from './dto/bulk-keywords.dto';

@Injectable()
export class KeywordsService {
  constructor(@InjectRepository(Keyword) private readonly repo: Repository<Keyword>) {}

  findAll(userId: string, type?: KeywordType): Promise<Keyword[]> {
    return this.repo.find({
      where: type ? { userId, type } : { userId },
      order: { createdAt: 'ASC' },
    });
  }

  create(userId: string, dto: CreateKeywordDto): Promise<Keyword> {
    return this.repo.save(this.repo.create({ ...dto, userId }));
  }

  async bulkReplace(userId: string, dto: BulkKeywordsDto): Promise<Keyword[]> {
    await this.repo.delete({ userId, type: dto.type });
    const entities = dto.keywords.map((k) =>
      this.repo.create({ userId, keyword: k, type: dto.type }),
    );
    return this.repo.save(entities);
  }

  async remove(userId: string, id: string): Promise<void> {
    const kw = await this.repo.findOne({ where: { id, userId } });
    if (!kw) throw new NotFoundException('Keyword not found');
    await this.repo.remove(kw);
  }
}
