import { isObjectIdOrHexString } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (
    !input || typeof input !== 'object' || Array.isArray(input) ||
    !('userId' in input) || typeof input.userId !== 'string' || !isObjectIdOrHexString(input.userId) ||
    !('teamId' in input) || typeof input.teamId !== 'string' || !isObjectIdOrHexString(input.teamId) ||
    !('type' in input) || typeof input.type !== 'string' || !input.type.trim() ||
    !('minutes' in input) || typeof input.minutes !== 'number' || !Number.isFinite(input.minutes) || input.minutes <= 0
  ) {
    throw Object.assign(new Error('A valid userId, teamId, type, and positive minutes are required'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: input.userId }),
    Team.exists({ _id: input.teamId }),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('User or team not found'), { status: 404 });
  }

  return Activity.create({
    user: input.userId,
    team: input.teamId,
    type: input.type,
    minutes: input.minutes,
    points: input.minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (
    !input || typeof input !== 'object' || Array.isArray(input) ||
    !('name' in input) || typeof input.name !== 'string' || !input.name.trim() ||
    !('mascot' in input) || typeof input.mascot !== 'string' || !input.mascot.trim() ||
    ('members' in input && (!Array.isArray(input.members) ||
      !input.members.every((member: unknown) => typeof member === 'string' && isObjectIdOrHexString(member))))
  ) {
    throw Object.assign(new Error('A valid name, mascot, and member IDs are required'), { status: 400 });
  }

  return Team.create({
    name: input.name,
    mascot: input.mascot,
    ...('members' in input ? { members: input.members } : {}),
  });
}

export async function getLeaderboard() {
  const teams = await Team.aggregate<{ teamName: string; totalPoints: number }>([
    { $lookup: { from: Activity.collection.name, localField: '_id', foreignField: 'team', as: 'activities' } },
    { $project: { teamName: '$name', totalPoints: { $sum: '$activities.points' } } },
    { $sort: { totalPoints: -1, teamName: 1, _id: 1 } },
  ]);
  return teams.map(({ teamName, totalPoints }, index) => ({ teamName, totalPoints, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const recentActivities = await Activity.find({ user: user._id }).sort({ occurredAt: -1, _id: -1 }).limit(10).lean();
  const focuses = [...new Set([user.fitnessGoal, ...recentActivities.map((activity) => activity.type)])];
  const workouts = await Workout.find({ focus: { $in: focuses } }).lean();
  return workouts
    .sort((a, b) => focuses.indexOf(a.focus) - focuses.indexOf(b.focus))
    .map((workout) => ({
      ...workout,
      reason: workout.focus === user.fitnessGoal
        ? `Matches your ${user.fitnessGoal} goal.`
        : `Matches your recent ${workout.focus} activity.`,
    }));
}

export { User };
