import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';
import * as bcrypt from 'bcryptjs';
import { Role, User } from '@prisma/client';
import { AuthDto } from './dto/auth.dto';
import { JWTPayload } from './jwt-payload';
import { ConfigService } from '@nestjs/config';
import { AuthResponseDto } from './dto/auth-response.dto';
import { GetUserDto } from 'src/users/dto/get-user.dto';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class AuthService {
  constructor(
    private userService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) { }

  async validateUser(
    usernameOrEmail: string,
    password: string,
  ): Promise<User | null> {
    const user = await this.userService.findByUsernameOrEmail(usernameOrEmail);
    if (!!user && (await bcrypt.compare(password, user.password))) {
      // const { password, ...result } = user;
      return user;
    }

    return null;
  }

  async login({ email, password }: AuthDto): Promise<AuthResponseDto> {
    const user = await this.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const { accessToken } = await this.createToken(
      user.id,
      user.role || Role.USER,
    );
    const userToReturn = plainToInstance(
      GetUserDto,
      {
        ...user,
        balance: Number(user.balance),
      },
      {
        excludeExtraneousValues: true,
      },
    );

    return { accessToken, user: userToReturn };
  }

  async register(
    { email, password, name }: AuthDto,
    role?: Role,
  ): Promise<AuthResponseDto> {
    const hashedPassword = await this.hashPassword(password);
    const newUser = await this.userService.create({
      email,
      name,
      password: hashedPassword,
      role,
    });

    const { accessToken } = await this.createToken(newUser.id, role);
    const userToReturn = plainToInstance(
      GetUserDto,
      {
        ...newUser,
        balance: Number(newUser.balance),
      },
      {
        excludeExtraneousValues: true,
      },
    );
    return { accessToken, user: plainToInstance(GetUserDto, userToReturn) };
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async createToken(userId: number, role?: Role) {
    const payload: JWTPayload = { id: userId, type: 'organizer', role };
    const accessToken = await this.jwtService.signAsync(payload);
    return { accessToken };
  }
}
