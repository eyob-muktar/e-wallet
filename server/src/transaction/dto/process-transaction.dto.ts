import { ApiProperty } from '@nestjs/swagger';
import { TransactionStatus } from '@prisma/client';
import {
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export type PROCESS_ACTIONS = 'APPROVE' | 'REJECT';

export class ProcessTransactionDto {
  @IsNotEmpty()
  @IsIn(['APPROVE', 'REJECT'], { message: 'Action must be APPROVE or REJECT' })
  action: PROCESS_ACTIONS;

  @IsString()
  @IsOptional()
  adminRemark?: string;
}
