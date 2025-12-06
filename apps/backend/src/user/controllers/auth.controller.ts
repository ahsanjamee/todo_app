import { TypedBody, TypedRoute } from '@nestia/core';
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { AuthService } from "../services/auth.service";
import { RegisterDTO, LoginDTO, RefreshTokenDto, AuthResponseDTO } from "../dto/auth.dto";

@ApiTags('Auth')
@Controller({path: 'auth'})
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @TypedRoute.Post('register')
    async register(@TypedBody() body: RegisterDTO): Promise<AuthResponseDTO> {
        return await this.authService.register(body);
    }

    @TypedRoute.Post('login')
    async login(@TypedBody() body: LoginDTO): Promise<AuthResponseDTO> {
        return await this.authService.login(body);
    }

    @TypedRoute.Post('refresh/jwt-token')
    async refreshJwtToken(@TypedBody() dto: RefreshTokenDto): Promise<AuthResponseDTO> {
        return await this.authService.refreshJwtToken(dto);
    }
}