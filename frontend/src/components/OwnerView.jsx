import React, { useState, useEffect, useCallback } from "react";

const API_URL = "http://localhost:5000/api";

export const OwnerView = ({ token, onSessionExpired }) => {
  // Store Details & Reviews
  const [storeName, setStoreName] = useState("Store Dashboard");
  const [storeSubtitle, setStoreSubtitle] = useState("Managing ratings and feedback.");
  const [avgRating, setAvgRating] = useState("0.0");
  const [reviews, setReviews] = useState([]);
  const [sortState, setSortState] = useState({ sortBy: "name", sortOrder: "ASC" });

  // Password Update State
  const [newPassword, setNewPassword] = useState("");
  const [pwMessage, setPwMessage] = useState({ text: "", type: "" }); // type: 'success' | 'danger'

  // Headers Helper
  const getHeaders = useCallback(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  }), [token]);

  // Handle Response
  const handleResponse = useCallback(async (res) => {
    if (res.status === 401 || res.status === 403) {
      onSessionExpired();
      throw new Error("Session expired. Please log in again.");
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Request failed.");
    }
    return data;
  }, [onSessionExpired]);

  // Load Owner Dashboard
  const loadOwnerDashboard = useCallback(async () => {
    const url = new URL(`${API_URL}/owner/dashboard`);
    url.searchParams.append("sortBy", sortState.sortBy);
    url.searchParams.append("sortOrder", sortState.sortOrder);

    try {
      const res = await fetch(url, { headers: getHeaders() });
      const data = await handleResponse(res);

      if (data.storeName) {
        setStoreName(data.storeName);
        setStoreSubtitle("Average rating and ratings logs from users.");
        setAvgRating(parseFloat(data.averageRating).toFixed(1));
        setReviews(data.ratings || []);
      }
    } catch (err) {
      console.error("Owner Dashboard Error:", err);
    }
  }, [sortState, getHeaders, handleResponse]);

  useEffect(() => {
    loadOwnerDashboard();
  }, [loadOwnerDashboard]);

  // Sort Handler
  const handleSort = (column) => {
    setSortState((prev) => {
      const isAsc = prev.sortBy === column && prev.sortOrder === "ASC";
      return { sortBy: column, sortOrder: isAsc ? "DESC" : "ASC" };
    });
  };

  const getSortIcon = (column) => {
    if (sortState.sortBy !== column) return "⇅";
    return sortState.sortOrder === "ASC" ? "▲" : "▼";
  };

  // Password Update Form Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwMessage({ text: "", type: "" });

    // Password validations (matching validation.js)
    if (newPassword.length < 8 || newPassword.length > 16) {
      setPwMessage({ text: "Password must be between 8 and 16 characters long.", type: "danger" });
      return;
    }
    if (!/[A-Z]/.test(newPassword)) {
      setPwMessage({ text: "Password must include at least one uppercase letter.", type: "danger" });
      return;
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
      setPwMessage({ text: "Password must include at least one special character.", type: "danger" });
      return;
    }

    try {
      const res = await fetch(`${API_URL}/user/update-password`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ password: newPassword }),
      });
      await handleResponse(res);
      setPwMessage({ text: "Password updated successfully.", type: "success" });
      setNewPassword("");
    } catch (err) {
      setPwMessage({ text: err.message, type: "danger" });
    }
  };

  return (
    <section id="owner-view" className="dashboard-view">
      <div className="dashboard-header">
        <div>
          <h2 id="owner-store-title">{storeName}</h2>
          <p className="subtitle" id="owner-store-subtitle">
            {storeSubtitle}
          </p>
        </div>
        <div className="store-avg-rating-badge">
          Average Rating: <strong id="owner-avg-rating">{avgRating}</strong> ⭐
        </div>
      </div>

      <div className="user-dashboard-grid">
        {/* Left: Password Update Panel (Store Owner) */}
        <div className="card password-card">
          <h3>Security Center</h3>
          <p className="subtitle font-sm">Change your password below. Requirements apply.</p>
          
          {pwMessage.text && (
            <div className={`alert alert-${pwMessage.type}`}>
              {pwMessage.text}
            </div>
          )}

          <form id="owner-pw-form" onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label htmlFor="owner-new-pw">New Password</label>
              <input
                type="password"
                id="owner-new-pw"
                required
                placeholder="8-16 chars, 1 uppercase, 1 special"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              Update Password
            </button>
          </form>
        </div>

        {/* Right: Ratings List */}
        <div className="card stores-rating-card">
          <div className="card-header">
            <h3>Recent User Reviews</h3>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th className="sortable" onClick={() => handleSort("name")}>
                    User Name <span className="sort-icon">{getSortIcon("name")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleSort("email")}>
                    Email <span className="sort-icon">{getSortIcon("email")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleSort("address")}>
                    Address <span className="sort-icon">{getSortIcon("address")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleSort("rating")}>
                    Rating <span className="sort-icon">{getSortIcon("rating")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r, index) => (
                  <tr key={index}>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{r.address}</td>
                    <td>
                      ⭐ <strong>{r.rating}</strong> / 5
                    </td>
                  </tr>
                ))}
                {reviews.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", color: "var(--text-secondary)" }}>
                      No reviews found for this store yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
