import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';
export default function Leaderboard() {
  return <CapabilityCard
    title="Leaderboard"
    description="Compare team point totals."
    path="/api/leaderboard"
    getJson={getJson}
    dataKey="leaderboard"
    emptyText="No leaderboard scores yet."
    renderItem={(entry) => `${entry.rank}. ${String(entry.teamName)} - ${String(entry.totalPoints)} points`}
  />;
}
