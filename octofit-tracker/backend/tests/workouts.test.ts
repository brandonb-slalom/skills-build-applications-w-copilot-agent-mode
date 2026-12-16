import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { Activity, Team, User, Workout } from '../src/models/index.js';

const app = createApp();
let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 60_000);

beforeEach(async () => {
  await Promise.all([Activity.deleteMany({}), Team.deleteMany({}), User.deleteMany({}), Workout.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

it('uses recent activity when there are no workouts for the user goal', async () => {
  const team = await Team.create({ name: 'Octocats', mascot: 'Mona' });
  const user = await User.create({ name: 'Mona', email: 'mona@example.com', fitnessGoal: 'flexibility' });
  await Activity.create([
    { user: user._id, team: team._id, type: 'walk', minutes: 10, points: 10, occurredAt: new Date('2026-01-01') },
    { user: user._id, team: team._id, type: 'strength', minutes: 20, points: 20, occurredAt: new Date('2026-01-02') },
  ]);
  await Workout.create([
    { title: 'Walk', focus: 'walk', minutes: 10, difficulty: 'easy' },
    { title: 'Strength', focus: 'strength', minutes: 20, difficulty: 'easy' },
    { title: 'Other', focus: 'mobility', minutes: 10, difficulty: 'easy' },
  ]);

  const response = await request(app).get('/api/workouts/suggestions/mona%40example.com');
  expect(response.status).toBe(200);
  expect(response.body.suggestions.map((workout: { focus: string }) => workout.focus)).toEqual(['strength', 'walk']);
  expect(response.body.suggestions[0].reason).toMatch(/strength.*activity/i);
});

it('uses the goal without activity, returns no unrelated suggestions, and rejects unknown users', async () => {
  await User.create({ name: 'Mona', email: 'mona@example.com', fitnessGoal: 'endurance' });
  await Workout.create({ title: 'Intervals', focus: 'endurance', minutes: 30, difficulty: 'moderate' });

  const response = await request(app).get('/api/workouts/suggestions/mona%40example.com');
  expect(response.status).toBe(200);
  expect(response.body.suggestions[0]).toMatchObject({ focus: 'endurance', reason: expect.stringMatching(/endurance.*goal/i) });
  await Workout.deleteMany({});
  const empty = await request(app).get('/api/workouts/suggestions/mona%40example.com');
  expect(empty.body.suggestions).toEqual([]);
  const unknown = await request(app).get('/api/workouts/suggestions/unknown%40example.com');
  expect(unknown.status).toBe(404);
});
