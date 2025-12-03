import { ApiProperty } from '@nestjs/swagger';
import { TransactionStatus, TransactionType } from '@prisma/client';
import { IsEnum, IsOptional } from 'class-validator';
import { GetQueryDto } from 'src/shared/types/get-query.dto';

export class GetTransactionQueryDto extends GetQueryDto {
  @ApiProperty({
    enum: TransactionStatus,
  })
  @IsEnum(TransactionStatus)
  @IsOptional()
  status?: TransactionStatus;

  @ApiProperty({
    enum: TransactionType,
  })
  @IsEnum(TransactionType)
  @IsOptional()
  type?: TransactionType;
}
