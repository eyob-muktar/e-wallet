import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { AuthService } from 'src/auth/auth.service';
import { UsersService } from 'src/users/users.service';
import { PrismaService } from 'src/prisma.service';
import { Role, TransactionStatus, TransactionType, User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { GetQueryDto } from 'src/shared/types/get-query.dto';
import { AuthDto } from 'src/auth/dto/auth.dto';
import { TransactionService } from 'src/transaction/transaction.service';
import { ProcessTransactionDto } from 'src/transaction/dto/process-transaction.dto';
import { GetTransactionQueryDto } from 'src/transaction/dto/get-transaction-query.dto';

@Injectable()
export class AdminService implements OnApplicationBootstrap {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
    private readonly transactionService: TransactionService,
    private readonly configService: ConfigService,
  ) { }
  async onApplicationBootstrap() {
    console.log('Bootstraping first admin ...');
    await this.creatFirstAdmin();
  }

  async creatFirstAdmin() {
    try {
      const adminOnDb = await this.prisma.user.findFirst({
        where: {
          role: Role.ADMIN,
        },
      });

      if (adminOnDb) return;

      const adminEmail = this.configService.get<string>('ADMIN_EMAIL');
      const adminPassword = this.configService.get<string>('ADMIN_PASSWORD');

      if (!adminEmail || !adminPassword) return;
      const hashedPassword = await this.authService.hashPassword(adminPassword);

      const admin = await this.usersService.create({
        email: adminEmail,
        password: hashedPassword,
        role: Role.ADMIN,
      });

      return admin;
    } catch (error) {
      console.log(error);
    }
  }

  // dashboard related admin actions
  async transactionStats() {
    const pendingDeposits = await this.prisma.transaction.count({
      where: {
        status: TransactionStatus.PENDING,
        type: TransactionType.DEPOSIT,
      },
    });
    const pendingWithdrawals = await this.prisma.transaction.count({
      where: {
        status: TransactionStatus.PENDING,
        type: TransactionType.WITHDRAWAL,
      },
    });

    return { pendingDeposits, pendingWithdrawals };
  }

  // admin related
  async create(createAdminDto: AuthDto) {
    await this.authService.register(createAdminDto, Role.ADMIN);
    return 'success';
  }

  findAll() {
    return this.prisma.user.findMany({
      where: {
        role: Role.ADMIN,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.user.findUnique({
      where: {
        id,
        role: Role.ADMIN,
      },
    });
  }

  update(id: number, updateAdminDto: UpdateAdminDto) {
    return `This action updates a #${id} admin`;
  }

  remove(id: number) {
    return `This action removes a #${id} admin`;
  }

  findUserById(id: number) {
    return this.usersService.findOne(id);
  }

  findAllUsers(getUserQuery: GetQueryDto) {
    return this.usersService.findAll({
      ...getUserQuery,
      skip: getUserQuery.skip,
    });
  }

  findAllTransactions(query: GetTransactionQueryDto) {
    return this.transactionService.findAll(query);
  }

  findOneTransaction(id: number) {
    return this.transactionService.findOne(+id);
  }

  processTransaction(id: number, processTransactionDto: ProcessTransactionDto) {
    return this.transactionService.processTransaction(
      +id,
      processTransactionDto,
    );
  }
}
