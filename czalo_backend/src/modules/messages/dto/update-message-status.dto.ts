import { IsEnum } from 'class-validator';
import { MessageStatus } from '../../../../system-db/entities/message.entity';

export class UpdateMessageStatusDto {
  @IsEnum(MessageStatus)
  status: MessageStatus;
}
