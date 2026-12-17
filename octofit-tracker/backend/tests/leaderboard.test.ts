import { afterAll, beforeAll, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Activity, Team, User } from '../src/models/index.js';

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 60_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

it('includes teams without activities after teams with points', async () => {
  const active = await Team.create({ name: 'Active', mascot: 'Mona' });
  await Team.create({ name: 'New', mascot: 'Hubot' });
  const user = await User.create({ name: 'Mona', email: 'mona@example.com', fitnessGoal: 'endurance' });
  await Activity.create({ user: user._id, team: active._id, type: 'run', minutes: 10, points: 10, occurredAt: new Date() });

  const response = await request(createApp()).get('/api/leaderboard');
  expect(response.status).toBe(200);
  expect(response.body.leaderboard).toEqual([
    { teamName: 'Active', totalPoints: 10, rank: 1 },
    { teamName: 'New', totalPoints: 0, rank: 2 },
  ]);
});
