import React, { useState, useEffect, useCallback } from "react";
import { AddUserModal, AddStoreModal, UserDetailsModal } from "./Modals";

const API_URL = "http://localhost:5000/api";

export const AdminView = ({ token, onSessionExpired }) => {
  // Stats
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });

  // Users Table State
  const [users, setUsers] = useState([]);
  const [userFilters, setUserFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [userSort, setUserSort] = useState({ sortBy: "name", sortOrder: "ASC" });

  // Stores Table State
  const [stores, setStores] = useState([]);
  const [storeFilters, setStoreFilters] = useState({ name: "", email: "", address: "" });
  const [storeSort, setStoreSort] = useState({ sortBy: "name", sortOrder: "ASC" });

  // Modal States
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userModalError, setUserModalError] = useState("");

  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);
  const [storeModalError, setStoreModalError] = useState("");
  const [owners, setOwners] = useState([]);

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Headers helper
  const getHeaders = useCallback(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  }), [token]);

  // Validation helpers (matching backend)
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validatePassword = (password) => {
    if (password.length < 8 || password.length > 16) {
      return { isValid: false, message: "Password must be 8-16 characters long." };
    }
    if (!/[A-Z]/.test(password)) {
      return { isValid: false, message: "Password must contain at least one uppercase letter." };
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return { isValid: false, message: "Password must contain at least one special character." };
    }
    return { isValid: true };
  };

  const validateName = (name) => name.trim().length >= 20 && name.trim().length <= 60;
  const validateAddress = (address) => address.trim().length <= 400;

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

  // Load Dashboard Stats
  const loadStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/admin/dashboard`, { headers: getHeaders() });
      const data = await handleResponse(res);
      setStats({
        totalUsers: data.totalUsers,
        totalStores: data.totalStores,
        totalRatings: data.totalRatings,
      });
    } catch (err) {
      console.error("Stats loading error:", err);
    }
  }, [getHeaders, handleResponse]);

  // Load Users List
  const loadUsers = useCallback(async () => {
    const url = new URL(`${API_URL}/admin/users`);
    if (userFilters.name) url.searchParams.append("name", userFilters.name.trim());
    if (userFilters.email) url.searchParams.append("email", userFilters.email.trim());
    if (userFilters.address) url.searchParams.append("address", userFilters.address.trim());
    if (userFilters.role) url.searchParams.append("role", userFilters.role);
    url.searchParams.append("sortBy", userSort.sortBy);
    url.searchParams.append("sortOrder", userSort.sortOrder);

    try {
      const res = await fetch(url, { headers: getHeaders() });
      const data = await handleResponse(res);
      setUsers(data);
    } catch (err) {
      console.error("Users loading error:", err);
    }
  }, [userFilters, userSort, getHeaders, handleResponse]);

  // Load Stores List
  const loadStores = useCallback(async () => {
    const url = new URL(`${API_URL}/admin/stores`);
    if (storeFilters.name) url.searchParams.append("name", storeFilters.name.trim());
    if (storeFilters.email) url.searchParams.append("email", storeFilters.email.trim());
    if (storeFilters.address) url.searchParams.append("address", storeFilters.address.trim());
    url.searchParams.append("sortBy", storeSort.sortBy);
    url.searchParams.append("sortOrder", storeSort.sortOrder);

    try {
      const res = await fetch(url, { headers: getHeaders() });
      const data = await handleResponse(res);
      setStores(data);
    } catch (err) {
      console.error("Stores loading error:", err);
    }
  }, [storeFilters, storeSort, getHeaders, handleResponse]);

  // Initial Load
  useEffect(() => {
    loadStats();
    loadUsers();
    loadStores();
  }, [loadStats, loadUsers, loadStores]);

  // Handle Sort triggers
  const handleUserSort = (column) => {
    setUserSort((prev) => {
      const isAsc = prev.sortBy === column && prev.sortOrder === "ASC";
      return { sortBy: column, sortOrder: isAsc ? "DESC" : "ASC" };
    });
  };

  const handleStoreSort = (column) => {
    setStoreSort((prev) => {
      const isAsc = prev.sortBy === column && prev.sortOrder === "ASC";
      return { sortBy: column, sortOrder: isAsc ? "DESC" : "ASC" };
    });
  };

  // Get sort icons
  const getSortIcon = (sortState, column) => {
    if (sortState.sortBy !== column) return "⇅";
    return sortState.sortOrder === "ASC" ? "▲" : "▼";
  };

  // View Details Detail Action
  const handleViewDetails = async (userId) => {
    try {
      const res = await fetch(`${API_URL}/admin/users/${userId}`, { headers: getHeaders() });
      const user = await handleResponse(res);
      setSelectedUser(user);
      setIsDetailsModalOpen(true);
    } catch (err) {
      alert("Error fetching user details: " + err.message);
    }
  };

  // Open Store Modal with owners list loaded
  const handleOpenStoreModal = async () => {
    setStoreModalError("");
    try {
      const res = await fetch(`${API_URL}/admin/users?role=owner`, { headers: getHeaders() });
      const ownersList = await handleResponse(res);
      setOwners(ownersList);
      setIsStoreModalOpen(true);
    } catch (err) {
      alert("Error loading store owners: " + err.message);
    }
  };

  // Submit new user
  const handleAddUserSubmit = async (formData) => {
    setUserModalError("");
    
    // Validations
    if (!validateName(formData.name)) {
      setUserModalError("Name must be between 20 and 60 characters long.");
      return;
    }
    if (!validateEmail(formData.email)) {
      setUserModalError("Invalid email address format.");
      return;
    }
    if (!validateAddress(formData.address)) {
      setUserModalError("Address cannot exceed 400 characters.");
      return;
    }
    const pwCheck = validatePassword(formData.password);
    if (!pwCheck.isValid) {
      setUserModalError(pwCheck.message);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/admin/add-user`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(formData),
      });
      await handleResponse(res);
      setIsUserModalOpen(false);
      loadStats();
      loadUsers();
    } catch (err) {
      setUserModalError(err.message);
    }
  };

  // Submit new store
  const handleAddStoreSubmit = async (formData) => {
    setStoreModalError("");

    if (!formData.owner_id) {
      setStoreModalError("Please select a store owner.");
      return;
    }
    if (!validateEmail(formData.email)) {
      setStoreModalError("Invalid email address format.");
      return;
    }
    if (!validateAddress(formData.address)) {
      setStoreModalError("Address cannot exceed 400 characters.");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/admin/add-store`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(formData),
      });
      await handleResponse(res);
      setIsStoreModalOpen(false);
      loadStats();
      loadStores();
    } catch (err) {
      setStoreModalError(err.message);
    }
  };

  return (
    <section id="admin-view" className="dashboard-view">
      <div className="dashboard-header">
        <h2>Admin Dashboard</h2>
        <div className="dashboard-actions">
          <button className="btn btn-primary" onClick={() => setIsUserModalOpen(true)}>
            ➕ Add New User
          </button>
          <button className="btn btn-success" onClick={handleOpenStoreModal}>
            ➕ Add New Store
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>{stats.totalUsers}</h3>
            <p>Total Users</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏪</div>
          <div className="stat-info">
            <h3>{stats.totalStores}</h3>
            <p>Total Stores</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-info">
            <h3>{stats.totalRatings}</h3>
            <p>Submitted Ratings</p>
          </div>
        </div>
      </div>

      {/* Main listings row */}
      <div className="admin-listings">
        {/* Users List Card */}
        <div className="card listing-card">
          <div className="card-header">
            <h3>Registered Users</h3>
            <div className="filters">
              <input
                type="text"
                placeholder="Filter by Name..."
                value={userFilters.name}
                onChange={(e) => setUserFilters({ ...userFilters, name: e.target.value })}
              />
              <input
                type="text"
                placeholder="Filter by Email..."
                value={userFilters.email}
                onChange={(e) => setUserFilters({ ...userFilters, email: e.target.value })}
              />
              <input
                type="text"
                placeholder="Filter by Address..."
                value={userFilters.address}
                onChange={(e) => setUserFilters({ ...userFilters, address: e.target.value })}
              />
              <select
                value={userFilters.role}
                onChange={(e) => setUserFilters({ ...userFilters, role: e.target.value })}
              >
                <option value="">All Roles</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="owner">Owner</option>
              </select>
              <button className="btn btn-sm btn-secondary" onClick={loadUsers}>
                Apply
              </button>
            </div>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th className="sortable" onClick={() => handleUserSort("name")}>
                    Name <span className="sort-icon">{getSortIcon(userSort, "name")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleUserSort("email")}>
                    Email <span className="sort-icon">{getSortIcon(userSort, "email")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleUserSort("address")}>
                    Address <span className="sort-icon">{getSortIcon(userSort, "address")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleUserSort("role")}>
                    Role <span className="sort-icon">{getSortIcon(userSort, "role")}</span>
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.address}</td>
                    <td>
                      <span className={`badge badge-${u.role}`}>{u.role}</span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleViewDetails(u.id)}>
                        🔍 View
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", color: "var(--text-secondary)" }}>
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stores List Card */}
        <div className="card listing-card">
          <div className="card-header">
            <h3>Registered Stores</h3>
            <div className="filters">
              <input
                type="text"
                placeholder="Filter by Name..."
                value={storeFilters.name}
                onChange={(e) => setStoreFilters({ ...storeFilters, name: e.target.value })}
              />
              <input
                type="text"
                placeholder="Filter by Email..."
                value={storeFilters.email}
                onChange={(e) => setStoreFilters({ ...storeFilters, email: e.target.value })}
              />
              <input
                type="text"
                placeholder="Filter by Address..."
                value={storeFilters.address}
                onChange={(e) => setStoreFilters({ ...storeFilters, address: e.target.value })}
              />
              <button className="btn btn-sm btn-secondary" onClick={loadStores}>
                Apply
              </button>
            </div>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th className="sortable" onClick={() => handleStoreSort("name")}>
                    Name <span className="sort-icon">{getSortIcon(storeSort, "name")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleStoreSort("email")}>
                    Email <span className="sort-icon">{getSortIcon(storeSort, "email")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleStoreSort("address")}>
                    Address <span className="sort-icon">{getSortIcon(storeSort, "address")}</span>
                  </th>
                  <th className="sortable" onClick={() => handleStoreSort("rating")}>
                    Overall Rating <span className="sort-icon">{getSortIcon(storeSort, "rating")}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {stores.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>{s.address}</td>
                    <td>
                      <strong>{parseFloat(s.rating).toFixed(1)}</strong> ⭐
                    </td>
                  </tr>
                ))}
                {stores.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", color: "var(--text-secondary)" }}>
                      No stores found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Admin Modals */}
      <AddUserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        onSubmit={handleAddUserSubmit}
        error={userModalError}
        setError={setUserModalError}
      />

      <AddStoreModal
        isOpen={isStoreModalOpen}
        onClose={() => setIsStoreModalOpen(false)}
        onSubmit={handleAddStoreSubmit}
        owners={owners}
        error={storeModalError}
        setError={setStoreModalError}
      />

      <UserDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        user={selectedUser}
      />
    </section>
  );
};
