import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { Public } from './public.decorator';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() authDto: AuthDto): Promise<AuthResponseDto> {
    return this.authService.login(authDto);
  }

  @Post('register')
  register(@Body() authDto: AuthDto): Promise<AuthResponseDto> {
    return this.authService.register(authDto);
  }
}
