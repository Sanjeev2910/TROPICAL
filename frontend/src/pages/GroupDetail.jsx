import InviteCode from "../components/group/InviteCode";
import MemberList from "../components/group/MemberList";
import ExclusionManager from "../components/group/ExclusionManager";

export default function GroupDetail({ group, members = [], onRunDraw, onCopy }) {
  return (
    <div className="split-grid">
      <div className="panel">
        <h2>{group?.name || "Secret Santa Group"}</h2>
        <div className="meta-row">
          <InviteCode code={group?.inviteCode || "SNOW26"} onCopy={onCopy} />
          <span className="gold-pill">Budget: ₹{group?.budget || 500}</span>
        </div>
        <MemberList members={members} />
        <button className="btn btn-red btn-full" style={{ marginTop: "12px" }} onClick={onRunDraw}>
          🪄 Run Secret Santa Draw
        </button>
      </div>
      <div className="panel">
        <h2>Pairing Rules</h2>
        <ExclusionManager members={members} />
      </div>
    </div>
  );
}