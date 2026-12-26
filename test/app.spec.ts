import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { validateEnv } from '../src/env';
import { configureApp } from '../src/setup';

const url = 'postgresql://user:pass@localhost:5432/test';

describe('health', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    const { AppModule } = await import('../src/app.module');
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  it('answers under /api/v1', () =>
    request(app.getHttpServer()).get('/api/v1/health').expect(200, { status: 'ok' }));

  it('is not exposed without the version prefix', () =>
    request(app.getHttpServer()).get('/health').expect(404));
});

describe('validateEnv', () => {
  it('rejects a missing database URL and a bad port', () => {
    expect(() => validateEnv({})).toThrow('DATABASE_URL');
    expect(() => validateEnv({ DATABASE_URL: url, PORT: 'abc' })).toThrow('PORT');
  });

  it('defaults the port', () => {
    expect(validateEnv({ DATABASE_URL: url }).PORT).toBe(3000);
  });
});
