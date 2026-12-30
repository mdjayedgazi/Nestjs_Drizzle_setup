import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { NewUser, User, users } from '../db/userSchema.js';
import { relations } from '../db/relations.js';
import { eq } from 'drizzle-orm';
import { NewProfile, profile, Profile } from '../db/profileSchema.js';
import { isProfileUniqueViolation } from './profile-database-error.js';

const publicColumns = { id: users.id, name: users.name, email: users.email };
const profileColumns = { id: profile.id, userId: profile.userId, biography: profile.biography, age: profile.age };

@Injectable()
export class UsersService {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase<typeof relations>) {}

  async getUsers(): Promise<Omit<User, 'password'>[]> {
    // PRIVACY: Select only approved user fields so profiles, password data,
    // and other relations are not disclosed by the default user list.
    return this.db.select(publicColumns).from(users);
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

  async createProfile(newProfile: NewProfile): Promise<Profile> {

    await this.getUser(newProfile.userId)

    try {
      // INTEGRITY: The database unique constraint prevents duplicate profiles,
      // including duplicates attempted by concurrent requests.
      const [createdProfile] = await this.db
        .insert(profile)
        .values(newProfile)
        .returning(profileColumns);

      if (!createdProfile) {
        throw new InternalServerErrorException('Failed to create profile');
      }
      return createdProfile;
    } catch (error) {
      // INTEGRITY: Translate only this profile's unique violation to HTTP 409;
      // unrelated database failures must retain their original error handling.
      if (isProfileUniqueViolation(error)) {
        throw new ConflictException('Profile already exists');
      }
      throw error;
    }
  }

}
