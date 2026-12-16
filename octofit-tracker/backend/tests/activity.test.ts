import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Activity, Team, User } from '../src/models/index.js';

const app = createApp();
let mongo: MongoMemoryServer;
let userId: string;
let teamId: string;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const team = await Team.create({ name: 'Octocats', mascot: 'Mona' });
  const user = await User.create({ name: 'Mona', email: 'mona@example.com', fitnessGoal: 'endurance' });
  userId = user._id.toString();
  teamId = team._id.toString();
}, 60_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

describe('activity creation validation', () => {
  it('rejects invalid activity values and individually missing references without creating records', async () => {
    const valid = { userId, teamId, type: 'run', minutes: 30 };
    const missingId = new mongoose.Types.ObjectId().toString();
    for (const input of [
      { ...valid, userId: missingId },
      { ...valid, teamId: missingId },
      { ...valid, type: '  ' },
      { ...valid, minutes: 0 },
      { ...valid, minutes: -1 },
      { ...valid, minutes: '30' },
    ]) {
      const response = await request(app).post('/api/activities').send(input);
      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.status).toBeLessThan(500);
    }
    expect(await Activity.countDocuments()).toBe(0);
  });
});
