import { JwtService, JwtSignOptions } from "@nestjs/jwt";
import { PrismaService } from "prisma/prisma.service";
import { ConfigService } from "src/config/config.service";
import { AuthResponseDTO, LoginDTO, RefreshTokenDto, RegisterDTO } from "../dto/auth.dto";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { compare, hash } from 'bcryptjs';
import { User } from "@prisma/client";
import { addMilliseconds } from 'date-fns';
import parseDuration  from "parse-duration";

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async validatePassword(password: string, hashedPassword: string) {
    return await compare(password, hashedPassword);
  }

  private async getLoginResponse(user: User): Promise<AuthResponseDTO> {
    const accessTokenOptions = { expiresIn: this.configService.values.auth.accessTokenExpiresIn } as JwtSignOptions;
    const refreshTokenOptions = { expiresIn: this.configService.values.auth.refreshTokenExpiresIn } as JwtSignOptions;

    const accessToken = await this.jwtService.signAsync(
      { id: user.id, type: 'access_token' },
      accessTokenOptions,
    );
    const refreshToken = await this.jwtService.signAsync(
      { id: user.id, type: 'refresh_token' },
      refreshTokenOptions,
    );

    await this.prisma.jWTTokenEntity.createMany({
      data: [
        {
          userId: user.id,
          token: accessToken,
          type: 'ACCESS',
          expiresAt: this.configService.values.auth.accessTokenExpiresIn
            ? addMilliseconds(new Date(), parseDuration(this.configService.values.auth.accessTokenExpiresIn)!)
            : null,
        },
        {
          userId: user.id,
          token: refreshToken,
          type: 'REFRESH',
          expiresAt: this.configService.values.auth.accessTokenExpiresIn
            ? addMilliseconds(new Date(), parseDuration(this.configService.values.auth.refreshTokenExpiresIn)!)
            : null,
        },
      ],
    });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }

  public async refreshJwtToken(dto: RefreshTokenDto) {
    if (!dto.refreshToken) throw new BadRequestException('Refresh token is required');

    const refreshTokenData = await this.jwtService.verifyAsync(dto.refreshToken).catch(() => {
      throw new BadRequestException('Invalid refresh token');
    });
    if (refreshTokenData.type !== 'refresh_token') throw new BadRequestException('Invalid refresh token');

    const user = await this.prisma.user.findUnique({ where: { id: refreshTokenData.id } });
    if (!user) throw new NotFoundException('User not found');

    return this.getLoginResponse(user);
  }

  async register(body: RegisterDTO) {
    body.email = body.email.toLowerCase();  

    const userExists = await this.prisma.user.findUnique({
      where: {
        email: body.email,
      },
    });
    if (userExists) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await hash(body.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: body.email,
        name: body.name,
        password: hashedPassword,
      },
    });

    return this.getLoginResponse(user);
  }

  async login(body: LoginDTO) {
    body.email = body.email.toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email: body.email } });
    if (!user) throw new NotFoundException('User not found');

    const isPasswordValid = await this.validatePassword(body.password, user.password);
    if (!isPasswordValid) throw new BadRequestException('Invalid password');

    return this.getLoginResponse(user);
  }
}