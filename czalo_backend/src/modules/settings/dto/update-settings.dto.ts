import { IsBoolean, IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { NoticeStyle, VoiceIndicatorStyle } from '../../../../system-db/entities/user-settings.entity';

export class UpdateSettingsDto {
  @IsOptional() @IsBoolean()
  listening?: boolean;

  @IsOptional() @IsBoolean()
  autoAccept?: boolean;

  @IsOptional() @IsString()
  autoReplyTemplate?: string;

  @IsOptional() @IsBoolean()
  voiceOn?: boolean;

  @IsOptional() @IsNumber() @Min(0.5) @Max(2.0)
  voiceSpeed?: number;

  @IsOptional() @IsInt() @Min(5) @Max(60)
  noticeDuration?: number;

  @IsOptional() @IsInt() @Min(12) @Max(20)
  fontSize?: number;

  @IsOptional() @IsEnum(NoticeStyle)
  noticeStyle?: NoticeStyle;

  @IsOptional() @IsEnum(VoiceIndicatorStyle)
  voiceIndicatorStyle?: VoiceIndicatorStyle;

  @IsOptional() @IsString()
  accentColor?: string;
}
