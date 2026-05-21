import { IsBoolean, IsDateString, IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { MessageStatus } from '../../../../system-db/entities/message.entity';

export class ListMessagesDto {
  @IsOptional() @IsEnum(MessageStatus)
  status?: MessageStatus;

  @IsOptional() @Transform(({ value }) => value === 'true') @IsBoolean()
  matched?: boolean;

  @IsOptional() @IsDateString()
  fromDate?: string;

  @IsOptional() @IsDateString()
  toDate?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page?: number = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  limit?: number = 20;
}
