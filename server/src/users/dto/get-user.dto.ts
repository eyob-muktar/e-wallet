import { Expose, Transform } from 'class-transformer';

export class GetUserDto {
  @Expose()
  id: number;

  @Expose()
  name?: string;

  @Expose()
  email: string;

  @Expose()
  role: string;

  @Expose()
  balance: number;
}
