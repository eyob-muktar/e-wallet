import { IsDate, IsOptional, IsString, MaxDate } from 'class-validator';
import { PaginationDto } from './pagination.dto';
import { Transform } from 'class-transformer';

export class GetQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;

  @MaxDate(new Date())
  @IsOptional()
  @Transform(({ value }) => transformDateString(value))
  @IsDate()
  periodStart?: Date;

  @MaxDate(new Date())
  @IsOptional()
  @Transform(({ value }) => transformDateString(value))
  @IsDate()
  periodEnd?: Date;

  @IsOptional()
  @IsString()
  orderBy?: string;

  @IsOptional()
  @IsString()
  order?: string;
}

const transformDateString = (dateStr: string | undefined) => {
  if (!dateStr) return undefined;
  return new Date(dateStr);
};
