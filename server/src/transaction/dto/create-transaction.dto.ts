import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '@prisma/client';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateTransactionDto {
  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  amount: number;

  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  accountNumber?: string;

  @IsOptional()
  @IsString()
  referenceNumber?: string;

  @ApiProperty({
    enum: TransactionType,
  })
  @IsEnum(TransactionType, {
    message: `Invalid transaction type. Type must be one of the following values: ${TransactionType.DEPOSIT}, ${TransactionType.WITHDRAWAL}`,
  })
  @IsNotEmpty()
  type: TransactionType;
}
