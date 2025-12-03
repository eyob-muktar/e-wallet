import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  RequestPayload,
  Request,
  UseGuards,
  Query,
} from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { AdminGuard } from 'src/auth/admin.guard';
import { ProcessTransactionDto } from './dto/process-transaction.dto';
import { GetTransactionQueryDto } from './dto/get-transaction-query.dto';

@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) { }

  @Post()
  create(
    @Request() { user }: RequestPayload,
    @Body() createTransactionDto: CreateTransactionDto,
  ) {
    return this.transactionService.create(user.id, createTransactionDto);
  }

  @Get()
  findMyTransactions(
    @Request() { user }: RequestPayload,
    @Query() query: GetTransactionQueryDto,
  ) {
    return this.transactionService.findByUser(user.id, query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.transactionService.findOne(+id);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  process(
    @Param('id') id: string,
    @Body() processTransactionDto: ProcessTransactionDto,
  ) {
    return this.transactionService.processTransaction(
      +id,
      processTransactionDto,
    );
  }
}
