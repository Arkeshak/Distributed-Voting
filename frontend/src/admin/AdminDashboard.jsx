import CreateElection from "./CreateElection";
import AddCandidates from "./AddCandidates";

export default function AdminDashboard() {
  const handleLogout = () => {
    localStorage.removeItem("token");   // 🔥 remove JWT
    window.location.reload();           // 🔁 reset app state
  };

  return (
    <div style={{ padding: 20 }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1>Admin Panel</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <CreateElection />
      <AddCandidates />
    </div>
  );
}
