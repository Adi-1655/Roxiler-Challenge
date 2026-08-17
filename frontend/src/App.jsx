import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { AuthView } from "./components/AuthView";
import { AdminView } from "./components/AdminView";
import { UserView } from "./components/UserView";
import { OwnerView } from "./components/OwnerView";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
  const [role, setRole] = useState(() => localStorage.getItem("role") || null);
  const [username, setUsername] = useState(() => localStorage.getItem("username") || null);

  const handleLoginSuccess = ({ token, role, username }) => {
    setToken(token);
    setRole(role);
    setUsername(username);
    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    localStorage.setItem("username", username);
  };

  const handleLogout = () => {
    setToken(null);
    setRole(null);
    setUsername(null);
    localStorage.clear();
  };

  // If token is invalid or role isn't recognized, force logout
  useEffect(() => {
    if (token && role) {
      const validRoles = ["admin", "user", "owner"];
      if (!validRoles.includes(role)) {
        handleLogout();
      }
    }
  }, [token, role]);

  return (
    <div className="app-root">
      {/* Header (shown only when logged in) */}
      {token && username && role && (
        <Header username={username} role={role} onLogout={handleLogout} />
      )}

      {/* Main dashboard container */}
      <main className="container">
        {!token ? (
          <AuthView onLoginSuccess={handleLoginSuccess} />
        ) : role === "admin" ? (
          <AdminView token={token} onSessionExpired={handleLogout} />
        ) : role === "user" ? (
          <UserView token={token} onSessionExpired={handleLogout} />
        ) : role === "owner" ? (
          <OwnerView token={token} onSessionExpired={handleLogout} />
        ) : (
          <AuthView onLoginSuccess={handleLoginSuccess} />
        )}
      </main>
    </div>
  );
}

export default App;
