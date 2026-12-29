import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('UsersController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('/api/users (GET) returns only approved user fields', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/users')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    for (const user of response.body as Array<Record<string, unknown>>) {
      expect(Object.keys(user).sort()).toEqual(['email', 'id', 'name']);
      expect(user).not.toHaveProperty('password');
      expect(user).not.toHaveProperty('profile');
      expect(user).not.toHaveProperty('age');
      expect(user).not.toHaveProperty('biography');
    }
  });

  afterEach(async () => {
    await app.close();
  });
});
