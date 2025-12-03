import { Expose } from 'class-transformer';

export class GetAdminResponseDto {
  @Expose()
  id: number;

  @Expose()
  username: string;

  @Expose()
  email: string;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;

  @Expose()
  picture: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
