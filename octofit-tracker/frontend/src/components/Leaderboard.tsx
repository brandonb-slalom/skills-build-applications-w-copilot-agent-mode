import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

async function loadLeaderboard() {
  const data = await getJson<{ leaderboard: Record<string, unknown>[] }>('/api/leaderboard');
  return data.leaderboard ?? [];
}

export default function Leaderboard() {
  return <CapabilityCard
    title="Leaderboard"
    description="Compare team point totals."
    loadItems={loadLeaderboard}
    emptyText="No leaderboard scores yet."
    renderItem={(entry) => `${entry.rank}. ${String(entry.teamName)} - ${String(entry.totalPoints)} points`}
  />;
}
