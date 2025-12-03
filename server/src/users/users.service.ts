import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { PrismaService } from 'src/prisma.service';
import { Prisma, Role, User } from '@prisma/client';
import { PaginatedResult } from 'src/shared/types/paginated-result.dto';
import { GetQueryDto } from 'src/shared/types/get-query.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }
  async create(createUserDto: CreateUserDto) {
    const userWithEmail = await this.findByUsernameOrEmail(createUserDto.email);

    if (userWithEmail) throw new BadRequestException('Email already in use');

    return this.prisma.user.create({
      data: createUserDto,
    });
  }

  async findAll(
    { page, pageSize, skip, search }: GetQueryDto,
    userId?: number,
  ): Promise<PaginatedResult<User>> {
    const where: Prisma.UserWhereInput = {
      role: Role.USER,
    };

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip,
        take: pageSize,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users,
      total,
      page,
      pageSize,
      hasNextPage: skip + users.length < total,
    };
  }

  async findOne(id: number): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
        role: Role.USER,
      },
    });

    if (!user) throw new NotFoundException('User not found');

    return user;
  }

  async findMe(id: number): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
        role: Role.USER,
      },
      include: {
        transactions: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');

    return user;
  }

  findByUsernameOrEmail(usernameOrEmail: string) {
    return this.prisma.user.findFirst({
      where: {
        OR: [{ email: usernameOrEmail }],
      },
    });
  }
}
