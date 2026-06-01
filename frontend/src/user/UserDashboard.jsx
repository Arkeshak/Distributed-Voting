import ElectionList from "./ElectionList";

export default function UserDashboard() {
  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.reload();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>Vote</h1>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <ElectionList />
    </div>
  );
}
