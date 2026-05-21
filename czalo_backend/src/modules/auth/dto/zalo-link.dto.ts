import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class ZaloLinkDto {
  @IsString() @IsNotEmpty()
  zaloUserId: string;

  @IsString() @IsNotEmpty()
  accessToken: string;

  @IsOptional() @IsString()
  refreshToken?: string;
}
