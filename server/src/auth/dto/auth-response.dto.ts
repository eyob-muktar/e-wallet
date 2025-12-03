import { GetUserDto } from 'src/users/dto/get-user.dto';

export class AuthResponseDto {
  accessToken: string;
  user: GetUserDto;
}
