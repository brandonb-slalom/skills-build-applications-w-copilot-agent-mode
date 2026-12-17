import { afterAll, beforeAll, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Team } from '../src/models/index.js';

const app = createApp();
let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 60_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

it('rejects invalid team details and defaults omitted members to an empty array', async () => {
  for (const input of [
    { name: ' ', mascot: 'Mona' },
    { name: 'Octocats', mascot: '' },
    { name: 'Octocats', mascot: 'Mona', members: ['not-an-id'] },
    { name: 'Octocats', mascot: 'Mona', members: 'not-an-array' },
  ]) {
    const response = await request(app).post('/api/teams').send(input);
    expect(response.status).toBe(400);
  }
  expect(await Team.countDocuments()).toBe(0);

  const created = await request(app).post('/api/teams').send({ name: 'Octocats', mascot: 'Mona' });
  expect(created.status).toBe(201);
  expect(created.body.team.members).toEqual([]);
});
