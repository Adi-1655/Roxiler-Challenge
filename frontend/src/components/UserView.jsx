import React, { useState, useEffect, useCallback } from "react";
import { RateStoreModal } from "./Modals";

const API_URL = "http://localhost:5000/api";

export const UserView = ({ token, onSessionExpired }) => {
  // Password Update
  const [newPassword, setNewPassword] = useState("");
  const [pwMessage, setPwMessage] = useState({ text: "", type: "" }); // type: 'success' | 'danger'

  // Stores List
  const [stores, setStores] = useState([]);
  const [searchVal, setSearchVal] = useState("");
  const [sortState, setSortState] = useState({ sortBy: "name", sortOrder: "ASC" });

  // Rate Modal State
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [activeStore, setActiveStore] = useState(null); // { id, name }
  const [rateModalError, setRateModalError] = useState("");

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

  // Load User Stores
  const loadUserStores = useCallback(async () => {
    const url = new URL(`${API_URL}/user/stores`);
    if (searchVal.trim()) url.searchParams.append("search", searchVal.trim());
    url.searchParams.append("sortBy", sortState.sortBy);
    url.searchParams.append("sortOrder", sortState.sortOrder);

    try {
      const res = await fetch(url, { headers: getHeaders() });
      const data = await handleResponse(res);
      setStores(data);
    } catch (err) {
      console.error("Load user stores error:", err);
    }
  }, [searchVal, sortState, getHeaders, handleResponse]);

  useEffect(() => {
    loadUserStores();
  }, [loadUserStores]);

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

  // Open Rate modal
  const openRateModal = (storeId, storeName) => {
    setActiveStore({ id: storeId, name: storeName });
    setIsRateModalOpen(true);
  };

  // Submit store rating
  const handleRateSubmit = async (formData) => {
    setRateModalError("");
    try {
      const res = await fetch(`${API_URL}/user/rate`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(formData),
      });
      await handleResponse(res);
      setIsRateModalOpen(false);
      loadUserStores();
    } catch (err) {
      setRateModalError(err.message);
    }
  };

  return (
    <section id="user-view" className="dashboard-view">
      <div className="user-dashboard-grid">
        {/* Left: Password Update Panel */}
        <div className="card password-card">
          <h3>Security Center</h3>
          <p className="subtitle font-sm">Change your password below. Requirements apply.</p>
          
          {pwMessage.text && (
            <div className={`alert alert-${pwMessage.type}`}>
              {pwMessage.text}
            </div>
          )}

          <form id="user-pw-form" onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label htmlFor="user-new-pw">New Password</label>
              <input
                type="password"
                id="user-new-pw"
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

        {/* Right: Stores List & Rating Panel */}
        <div className="card stores-rating-card">
          <div className="card-header">
            <h3>Registered Stores</h3>
            <div className="search-box">
              <input
                type="text"
                id="user-store-search"
                placeholder="Search stores by name or address..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") loadUserStores();
                }}
              />
              <button id="user-search-btn" className="btn btn-primary" onClick={loadUserStores}>
                Search
              </button>
            </div>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th className="sortable" onClick={() => handleSort("name")}>
                    Store Name <span className="sort-icon">{getSortIcon("name")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleSort("email")}>
                    Email <span className="sort-icon">{getSortIcon("email")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleSort("address")}>
                    Address <span className="sort-icon">{getSortIcon("address")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleSort("overall_rating")}>
                    Overall Rating <span className="sort-icon">{getSortIcon("overall_rating")}</span>
                  </th>
                  <th>My Rating</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((s) => {
                  const hasRated = s.user_rating !== null && s.user_rating !== undefined;
                  return (
                    <tr key={s.id}>
                      <td>{s.name}</td>
                      <td>{s.email}</td>
                      <td>{s.address}</td>
                      <td>
                        <strong>{parseFloat(s.overall_rating).toFixed(1)}</strong> ⭐
                      </td>
                      <td>
                        {hasRated ? (
                          <span>
                            ⭐ <strong>{s.user_rating}</strong> / 5
                          </span>
                        ) : (
                          "Not rated yet"
                        )}
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm ${hasRated ? "btn-secondary" : "btn-primary"}`}
                          onClick={() => openRateModal(s.id, s.name)}
                        >
                          {hasRated ? "Modify Rating" : "Submit Rating"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {stores.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center", color: "var(--text-secondary)" }}>
                      No stores found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {activeStore && (
        <RateStoreModal
          isOpen={isRateModalOpen}
          onClose={() => setIsRateModalOpen(false)}
          storeId={activeStore.id}
          storeName={activeStore.name}
          onSubmit={handleRateSubmit}
          error={rateModalError}
          setError={setRateModalError}
        />
      )}
    </section>
  );
};
