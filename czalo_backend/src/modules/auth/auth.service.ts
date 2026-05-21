import {
  ConflictException, Injectable, NotFoundException, UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { User } from '../../../system-db/entities/user.entity';
import { UserSettings } from '../../../system-db/entities/user-settings.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ZaloLinkDto } from './dto/zalo-link.dto';
import { encrypt, decrypt } from '../../common/utils/encryption.util';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(UserSettings) private readonly settingsRepo: Repository<UserSettings>,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.userRepo.findOne({ where: { phone: dto.phone } });
    if (exists) throw new ConflictException('Phone number already registered');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.userRepo.save(
      this.userRepo.create({ phone: dto.phone, displayName: dto.displayName, passwordHash }),
    );
    await this.settingsRepo.save(this.settingsRepo.create({ userId: user.id }));
    return this.issueTokens(user);
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({
      where: { phone: dto.phone, isActive: true },
      select: { id: true, phone: true, plan: true, displayName: true, isActive: true, passwordHash: true },
    });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    await this.userRepo.update(user.id, { lastLoginAt: new Date() });
    return this.issueTokens(user);
  }

  async refresh(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId, isActive: true } });
    if (!user) throw new UnauthorizedException();
    return this.issueTokens(user);
  }

  async linkZalo(userId: string, dto: ZaloLinkDto): Promise<{ linked: boolean }> {
    const encKey = this.config.get<string>('ENCRYPTION_KEY');
    await this.userRepo.update(userId, {
      zaloUserId: dto.zaloUserId,
      zaloAccessToken: encrypt(dto.accessToken, encKey),
      zaloRefreshToken: dto.refreshToken ? encrypt(dto.refreshToken, encKey) : null,
      zaloLinkedAt: new Date(),
    });
    return { linked: true };
  }

  async unlinkZalo(userId: string): Promise<{ linked: boolean }> {
    await this.userRepo.update(userId, {
      zaloUserId: null,
      zaloAccessToken: null,
      zaloRefreshToken: null,
      zaloLinkedAt: null,
    });
    return { linked: false };
  }

  /** Decrypt and return stored Zalo tokens for internal use (e.g. auto-reply). */
  async getZaloTokens(userId: string): Promise<{ accessToken: string; refreshToken: string | null }> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      select: { id: true, zaloAccessToken: true, zaloRefreshToken: true },
    });
    if (!user?.zaloAccessToken) throw new NotFoundException('No Zalo account linked');

    const encKey = this.config.get<string>('ENCRYPTION_KEY');
    return {
      accessToken: decrypt(user.zaloAccessToken, encKey),
      refreshToken: user.zaloRefreshToken ? decrypt(user.zaloRefreshToken, encKey) : null,
    };
  }

  private issueTokens(user: User) {
    const payload = { sub: user.id, phone: user.phone, plan: user.plan };
    const accessToken = this.jwtService.sign(payload, {
      secret: this.config.get('JWT_SECRET'),
      expiresIn: this.config.get('JWT_EXPIRES_IN', '15m'),
    });
    const refreshToken = this.jwtService.sign({ sub: user.id }, {
      secret: this.config.get('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', '7d'),
    });
    return { accessToken, refreshToken, userId: user.id };
  }
}
