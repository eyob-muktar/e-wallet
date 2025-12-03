import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { UsersService } from 'src/users/users.service';
import { PrismaService } from 'src/prisma.service';
import { ProcessTransactionDto } from './dto/process-transaction.dto';
import { Prisma, TransactionStatus, TransactionType } from '@prisma/client';
import { GetTransactionQueryDto } from './dto/get-transaction-query.dto';

@Injectable()
export class TransactionService {
  constructor(
    private userService: UsersService,
    private prisma: PrismaService,
  ) { }

  async create(userId: number, createTransactionDto: CreateTransactionDto) {
    // check if that user exists
    await this.userService.findOne(userId);

    return this.prisma.transaction.create({
      data: {
        ...createTransactionDto,
        userId,
      },
    });
  }

  findByUser(userId: number, { type, status }: GetTransactionQueryDto) {
    const where: Prisma.TransactionWhereInput = {
      userId,
    };
    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }
    return this.prisma.transaction.findMany({ where });
  }

  findAll({ type, status }: GetTransactionQueryDto) {
    const where: Prisma.TransactionWhereInput = {};
    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    return this.prisma.transaction.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            balance: true,
          },
        },
      },
    });
  }

  async findOne(id: number) {
    const transaction = await this.prisma.transaction.findUnique({
      where: {
        id,
      },
    });

    if (!transaction) throw new NotFoundException('Transaction not found');
    return transaction;
  }

  processTransaction(id: number, processTransactionDto: ProcessTransactionDto) {
    if (processTransactionDto.action === 'APPROVE') {
      return this.approveTransaction(id, processTransactionDto.adminRemark);
    } else {
      return this.rejectTransaction(id, processTransactionDto.adminRemark);
    }
  }

  private async approveTransaction(id: number, adminRemark?: string) {
    return this.prisma.$transaction(async (tx) => {
      const transactionRequest = await tx.transaction.findUnique({
        where: {
          id,
        },
      });
      if (!transactionRequest)
        throw new NotFoundException('Transaction not found');
      if (transactionRequest.status !== TransactionStatus.PENDING)
        throw new BadRequestException('Already processed');

      const user = await tx.user.findUnique({
        where: {
          id: transactionRequest.userId,
        },
        select: { balance: true },
      });
      if (!user) throw new NotFoundException('User not found');

      if (transactionRequest.type === TransactionType.WITHDRAWAL) {
        if (user.balance < transactionRequest.amount)
          throw new BadRequestException('Insufficient balance');

        await tx.user.update({
          where: { id: transactionRequest.userId },
          data: {
            balance: {
              decrement: transactionRequest.amount,
            },
          },
        });
      } else {
        await tx.user.update({
          where: { id: transactionRequest.userId },
          data: {
            balance: {
              increment: transactionRequest.amount,
            },
          },
        });
      }

      return tx.transaction.update({
        where: { id },
        data: {
          status: TransactionStatus.APPROVED,
          adminRemark,
        },
      });
    });
  }

  private async rejectTransaction(id: number, adminRemark?: string) {
    const transactionRequest = await this.prisma.transaction.findUnique({
      where: {
        id,
      },
    });
    if (!transactionRequest)
      throw new NotFoundException('Transaction not found');
    if (transactionRequest.status !== TransactionStatus.PENDING)
      throw new BadRequestException('Already processed');

    return this.prisma.transaction.update({
      where: { id },
      data: {
        status: TransactionStatus.REJECTED,
        adminRemark,
      },
    });
  }

  update(id: number, updateTransactionDto: UpdateTransactionDto) {
    return `This action updates a #${id} transaction`;
  }

  remove(id: number) {
    return `This action removes a #${id} transaction`;
  }
}
