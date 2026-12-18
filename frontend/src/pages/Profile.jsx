export default function Profile({ user }) {
  return (
    <div className="panel" style={{ maxWidth: "500px", margin: "20px auto" }}>
      <h2>🎅 Profile</h2>
      <p className="panel-sub">Name: {user?.name || "Guest"}</p>
      <p className="panel-sub">Email: {user?.email || "Not signed in"}</p>
    </div>
  );
}