import { ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { profile } from '../db/profileSchema.js';
import { users } from '../db/userSchema.js';
import { UsersService } from './users.service.js';

type Database = ConstructorParameters<typeof UsersService>[0];

function createDatabaseMock() {
  const findMany = vi.fn();
  const from = vi.fn();
  const select = vi.fn(() => ({ from }));
  const returning = vi.fn();
  const values = vi.fn(() => ({ returning }));
  const insert = vi.fn(() => ({ values }));

  const db = {
    query: { users: { findMany } },
    select,
    insert,
  } as unknown as Database;

  return { db, findMany, from, select, returning, values, insert };
}

describe('UsersService', () => {
  describe('getUsers', () => {
    it('returns only approved user fields without loading private relations', async () => {
      const { db, findMany, from, select } = createDatabaseMock();
      const publicUsers = [
        { id: 1, name: 'Alice', email: 'alice@example.com' },
      ];
      from.mockResolvedValue(publicUsers);
      const service = new UsersService(db);

      await expect(service.getUsers()).resolves.toEqual(publicUsers);

      expect(select).toHaveBeenCalledWith({
        id: users.id,
        name: users.name,
        email: users.email,
      });
      expect(from).toHaveBeenCalledWith(users);
      expect(findMany).not.toHaveBeenCalled();
      expect(publicUsers[0]).not.toHaveProperty('password');
      expect(publicUsers[0]).not.toHaveProperty('profile');
      expect(publicUsers[0]).not.toHaveProperty('age');
      expect(publicUsers[0]).not.toHaveProperty('biography');
    });
  });

  describe('createProfile', () => {
    it('returns the created profile', async () => {
      const { db, insert, values, returning } = createDatabaseMock();
      const service = new UsersService(db);
      vi.spyOn(service, 'getUser').mockResolvedValue({
        id: 10,
        name: 'Alice',
        email: 'alice@example.com',
      });
      const createdProfile = {
        id: 1,
        userId: 10,
        age: 30,
        biography: 'Hello',
      };
      returning.mockResolvedValue([createdProfile]);

      await expect(
        service.createProfile({ userId: 10, age: 30, biography: 'Hello' }),
      ).resolves.toEqual(createdProfile);

      expect(insert).toHaveBeenCalledWith(profile);
      expect(values).toHaveBeenCalledWith({
        userId: 10,
        age: 30,
        biography: 'Hello',
      });
    });

    it.each([
      ['a PostgreSQL driver error', {
        code: '23505',
        constraint: 'profile_userId_key',
      }],
      ['a Drizzle-wrapped PostgreSQL error', {
        cause: { code: '23505', constraint: 'profile_userId_key' },
      }],
    ])('returns a conflict for %s', async (_description, error) => {
      const { db, returning } = createDatabaseMock();
      const service = new UsersService(db);
      vi.spyOn(service, 'getUser').mockResolvedValue({
        id: 10,
        name: 'Alice',
        email: 'alice@example.com',
      });
      returning.mockRejectedValue(error);

      await expect(
        service.createProfile({ userId: 10, age: 30, biography: 'Hello' }),
      ).rejects.toEqual(new ConflictException('Profile already exists'));
    });

    it('does not convert unrelated database errors into conflicts', async () => {
      const { db, returning } = createDatabaseMock();
      const service = new UsersService(db);
      vi.spyOn(service, 'getUser').mockResolvedValue({
        id: 10,
        name: 'Alice',
        email: 'alice@example.com',
      });
      const databaseError = Object.assign(new Error('database unavailable'), {
        code: 'ECONNREFUSED',
      });
      returning.mockRejectedValue(databaseError);

      await expect(
        service.createProfile({ userId: 10, age: 30, biography: 'Hello' }),
      ).rejects.toBe(databaseError);
    });
  });
});
