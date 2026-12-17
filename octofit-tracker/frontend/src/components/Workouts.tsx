import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

async function loadWorkouts() {
  const userEmail = 'mona@example.com';
  const data = await getJson<{ suggestions: Record<string, unknown>[] }>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`);
  return data.suggestions ?? [];
}

export default function Workouts() {
  return <CapabilityCard
    title="Workout suggestions"
    description="Recommend workouts from activity patterns."
    loadItems={loadWorkouts}
    emptyText="No workout suggestions yet."
    renderItem={(workout) => `${String(workout.title)}: ${String(workout.reason)}`}
  />;
}
