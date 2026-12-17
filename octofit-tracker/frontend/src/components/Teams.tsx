import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

async function loadTeams() {
  const data = await getJson<{ teams: Record<string, unknown>[] }>('/api/teams');
  return data.teams ?? [];
}

export default function Teams() {
  return <CapabilityCard
    title="Teams"
    description="Manage teams and members."
    loadItems={loadTeams}
    emptyText="No teams yet."
    renderItem={(team) => `${String(team.name)}${team.members ? `: ${Array.isArray(team.members) ? team.members.length : 0} members` : ''}`}
  />;
}
