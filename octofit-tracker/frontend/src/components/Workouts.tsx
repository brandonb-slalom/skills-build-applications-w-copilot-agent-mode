import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
export default function Workouts() {
  const userEmail = 'mona@example.com';
  return <CapabilityCard
    title="Workout suggestions"
    description="Recommend workouts from activity patterns."
    path={`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`}
    getJson={getJson}
    dataKey="suggestions"
    emptyText="No workout suggestions yet."
    renderItem={(workout) => `${String(workout.title)}: ${String(workout.reason)}`}
  />;
}
