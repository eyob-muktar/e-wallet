import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { UsersModule } from 'src/users/users.module';
import { AuthModule } from 'src/auth/auth.module';
import { PrismaService } from 'src/prisma.service';
import { TransactionModule } from 'src/transaction/transaction.module';

@Module({
  imports: [UsersModule, AuthModule, TransactionModule],
  controllers: [AdminController],
  providers: [AdminService, PrismaService],
})
export class AdminModule { }
