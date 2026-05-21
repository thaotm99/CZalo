import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message, MessageStatus } from '../../../system-db/entities/message.entity';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageStatusDto } from './dto/update-message-status.dto';
import { ListMessagesDto } from './dto/list-messages.dto';

@Injectable()
export class MessagesService {
  constructor(@InjectRepository(Message) private readonly repo: Repository<Message>) {}

  create(userId: string, dto: CreateMessageDto): Promise<Message> {
    return this.repo.save(this.repo.create({ ...dto, userId }));
  }

  async findAll(userId: string, query: ListMessagesDto) {
    const { page = 1, limit = 20, status, matched, fromDate, toDate } = query;

    const qb = this.repo.createQueryBuilder('m')
      .where('m.userId = :userId', { userId })
      .orderBy('m.receivedAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (status !== undefined)  qb.andWhere('m.status = :status', { status });
    if (matched !== undefined) qb.andWhere('m.matched = :matched', { matched });
    if (fromDate)              qb.andWhere('m.receivedAt >= :fromDate', { fromDate });
    if (toDate)                qb.andWhere('m.receivedAt <= :toDate', { toDate });

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async updateStatus(userId: string, id: string, dto: UpdateMessageStatusDto): Promise<Message> {
    const message = await this.repo.findOne({ where: { id, userId } });
    if (!message) throw new NotFoundException('Message not found');

    const updates: Partial<Message> = { status: dto.status };
    const terminal = [MessageStatus.ACCEPTED, MessageStatus.DECLINED];
    if (terminal.includes(dto.status)) updates.repliedAt = new Date();

    await this.repo.update(id, updates);
    return Object.assign(message, updates);
  }
}
