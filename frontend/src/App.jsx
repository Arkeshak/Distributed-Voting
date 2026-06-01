import { useState } from "react";
import Login from "./Login";
import Signup from "./Signup";
import { useMe } from "./useMe";
import AdminDashboard from "./admin/AdminDashboard";
import UserDashboard from "./user/UserDashboard";

export default function App() {
  const [mode, setMode] = useState("login"); // login | signup
  const token = localStorage.getItem("token");
  const user = useMe();

  if (!token) {
    return mode === "login" ? (
      <Login
        onLogin={() => window.location.reload()}
        onSwitchToSignup={() => setMode("signup")}
      />
    ) : (
      <Signup onSwitchToLogin={() => setMode("login")} />
    );
  }

  if (!user) return <p>Loading...</p>;

  return user.role === "ADMIN"
    ? <AdminDashboard />
    : <UserDashboard />;
}
