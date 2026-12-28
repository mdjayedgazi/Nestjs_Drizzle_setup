import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { NewUser, User, users } from '../db/userSchema.js';
import { relations } from '../db/relations.js';
import { eq } from 'drizzle-orm';

const publicColumns = { id: users.id, name: users.name, email: users.email };

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase<typeof relations>) {}

  async getUsers(): Promise<Omit<User, 'password'>[]> {
    return this.db.query.users.findMany({ with: {posts: true} });
  }
  async create(user: NewUser): Promise<Omit<User, 'password'>> {
    const [createdUser] = await this.db.insert(users).values(user).returning(publicColumns);
    if (!createdUser) {
      throw new InternalServerErrorException('Failed to create user');
    }
    return createdUser;
  }
  async getUser(id: number): Promise<Omit<User, 'password'>> {
    const [user] = await this.db.select(publicColumns).from(users).where(eq(users.id, id))
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

}
