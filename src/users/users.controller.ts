import { Body, Controller, Get, ParseIntPipe, Post, Param } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { User } from '../db/userSchema.js';
import { CreateProfileDto } from './dto/create-profile.dto.js';
import { Profile } from '../db/profileSchema.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async getUsers() {
    return this.usersService.getUsers()
  }

  @Post()
  async create(@Body() user: CreateUserDto ): Promise<Omit<User, 'password'>> {
    return this.usersService.create(user)
  }

  @Post('profile')
  async createProfile(@Body() createProfileDto: CreateProfileDto): Promise<Profile> {
    return this.usersService.createProfile(createProfileDto)
  }

  @Get(':id')
  async getUser(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.getUser(id)
  }
}
