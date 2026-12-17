import { CapabilityCard } from './CapabilityCard.js';
export default function Teams() {
  return <CapabilityCard
    title="Teams"
    description="Manage teams and members."
    path="/api/teams"
    dataKey="teams"
    emptyText="No teams yet."
    renderItem={(team) => `${String(team.name)}${team.members ? `: ${Array.isArray(team.members) ? team.members.length : 0} members` : ''}`}
  />;
}
