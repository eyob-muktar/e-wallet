import { Controller, Get, Request, RequestPayload } from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiOperation } from '@nestjs/swagger';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @ApiOperation({ summary: 'Get me' })
  @Get('/me')
  async findMe(@Request() { user }: RequestPayload) {
    return this.usersService.findMe(user.id);
  }
}
