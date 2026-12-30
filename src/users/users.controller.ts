import {
  Body,
  Controller,
  Get,
  ParseIntPipe,
  Post,
  Param,
} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { User } from '../db/userSchema.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async getUsers() {
    return this.usersService.getUsers();
  }

  @Post()
  async create(@Body() user: CreateUserDto): Promise<Omit<User, 'password'>> {
    return this.usersService.create(user);
  }

  // TODO: Re-enable profile creation only after authentication and authorization
  // exist. The profile owner must never come from a client-supplied userId.

  @Get(':id')
  async getUser(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.getUser(id);
  }
}
