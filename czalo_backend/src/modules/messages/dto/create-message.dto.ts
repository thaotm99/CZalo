import { IsArray, IsBoolean, IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateMessageDto {
  @IsOptional() @IsString() zaloGroupId?: string;
  @IsOptional() @IsString() groupName?: string;
  @IsOptional() @IsString() senderId?: string;
  @IsOptional() @IsString() senderName?: string;
  @IsOptional() @IsString() senderAvatar?: string;

  @IsString() @IsNotEmpty()
  content: string;

  @IsBoolean()
  matched: boolean;

  @IsOptional() @IsArray() @IsString({ each: true })
  matchedKeywords?: string[];

  @IsDateString()
  receivedAt: string;
}
