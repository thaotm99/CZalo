import { IsString, IsNotEmpty, MinLength, Matches, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @Matches(/^(0|\+84)[0-9]{9}$/, { message: 'Invalid Vietnamese phone number' })
  phone: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(64)
  password: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  displayName: string;
}
