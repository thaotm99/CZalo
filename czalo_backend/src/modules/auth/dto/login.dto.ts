import { IsString, IsNotEmpty, Matches } from 'class-validator';

export class LoginDto {
  @IsString()
  @Matches(/^(0|\+84)[0-9]{9}$/, { message: 'Invalid Vietnamese phone number' })
  phone: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
