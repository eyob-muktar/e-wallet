import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  RequestPayload,
  Query,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { AuthService } from 'src/auth/auth.service';
import { AdminGuard } from 'src/auth/admin.guard';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GetQueryDto } from 'src/shared/types/get-query.dto';
import { plainToInstance } from 'class-transformer';
import { GetAdminResponseDto } from './dto/get-admin-response.dto';
import { AuthDto } from 'src/auth/dto/auth.dto';
import { ProcessTransactionDto } from 'src/transaction/dto/process-transaction.dto';
import { GetTransactionQueryDto } from 'src/transaction/dto/get-transaction-query.dto';

@ApiTags('Admin')
@UseGuards(AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) { }

  @ApiOperation({ summary: 'Get all users' })
  @Get('users')
  findAllUsers(@Query() getUserQueryDto: GetQueryDto) {
    return this.adminService.findAllUsers(getUserQueryDto);
  }

  @ApiOperation({ summary: 'Get User by id' })
  @Get('users/:id')
  findUserById(@Param('id') id: string) {
    return this.adminService.findUserById(+id);
  }

  @Get('transactions')
  async findAllTransactions(@Query() query: GetTransactionQueryDto) {
    const transactions = await this.adminService.findAllTransactions(query);
    const stats = await this.adminService.transactionStats();
    return { transactions, stats };
  }

  @Get('transactions/:id')
  findOneTransaction(@Param('id') id: string) {
    return this.adminService.findOneTransaction(+id);
  }

  @Patch('transactions/:id')
  process(
    @Param('id') id: string,
    @Body() processTransactionDto: ProcessTransactionDto,
  ) {
    return this.adminService.processTransaction(+id, processTransactionDto);
  }

  // admin related admin actions
  @ApiOperation({ summary: 'Create admin' })
  @Post()
  create(@Body() createAdminDto: AuthDto) {
    return this.adminService.create(createAdminDto);
  }

  @ApiOperation({ summary: 'Find all admins' })
  @Get()
  async findAll() {
    const admins = await this.adminService.findAll();
    return admins.map((admin) =>
      plainToInstance(GetAdminResponseDto, admin, {
        excludeExtraneousValues: true,
      }),
    );
  }

  @ApiOperation({ summary: 'Find current admin' })
  @Get('me')
  async findMe(@Request() { user }: RequestPayload) {
    const admin = await this.adminService.findOne(user.id);
    return plainToInstance(GetAdminResponseDto, admin, {
      excludeExtraneousValues: true,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const admin = await this.adminService.findOne(+id);
    return plainToInstance(GetAdminResponseDto, admin, {
      excludeExtraneousValues: true,
    });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAdminDto: UpdateAdminDto) {
    return this.adminService.update(+id, updateAdminDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.adminService.remove(+id);
  }
}
