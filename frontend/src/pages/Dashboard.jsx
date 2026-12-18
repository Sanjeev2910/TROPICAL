import GroupCard from "../components/dashboard/GroupCard";
import ActivityFeed from "../components/dashboard/ActivityFeed";

export default function Dashboard({ groups = [], activities = [], onOpenGroup }) {
  return (
    <div className="split-grid">
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {groups.map((g) => (
          <GroupCard key={g.inviteCode} group={g} onOpen={onOpenGroup} />
        ))}
      </div>
      <ActivityFeed items={activities} />
    </div>
  );
}