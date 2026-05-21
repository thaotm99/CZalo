import { Body, Controller, Delete, Post, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ZaloLinkDto } from './dto/zalo-link.dto';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '../../../system-db/entities/user.entity';

@ApiTags('Auth')
@Throttle({ default: { ttl: 60_000, limit: 5 } }) // 5 req/min — brute-force protection
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register new driver account' })
  @ApiResponse({ status: 201, description: 'Returns JWT tokens' })
  @ApiResponse({ status: 409, description: 'Phone already registered' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login with phone + password' })
  @ApiResponse({ status: 200, description: 'Returns JWT tokens' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  async refresh(@Body() dto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify(dto.refreshToken, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
      });
      return this.authService.refresh(payload.sub);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  @Post('zalo-link')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Save encrypted Zalo tokens after QR scan' })
  linkZalo(@CurrentUser() user: User, @Body() dto: ZaloLinkDto) {
    return this.authService.linkZalo(user.id, dto);
  }

  @Delete('zalo-link')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Unlink Zalo account' })
  unlinkZalo(@CurrentUser() user: User) {
    return this.authService.unlinkZalo(user.id);
  }
}
