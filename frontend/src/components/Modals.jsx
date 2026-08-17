import React, { useState, useEffect } from "react";

// Modal Wrapper to reduce boilerplates
const ModalWrapper = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  // Handle clicking outside modal content
  const handleOverlayClick = (e) => {
    if (e.target.classList.contains("modal")) {
      onClose();
    }
  };

  return (
    <div className="modal" onClick={handleOverlayClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h3>{title}</h3>
          <span className="close-modal" onClick={onClose}>
            &times;
          </span>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

// 1. Admin: Add User Modal
export const AddUserModal = ({ isOpen, onClose, onSubmit, error, setError }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");

  useEffect(() => {
    if (isOpen) {
      setName("");
      setEmail("");
      setAddress("");
      setPassword("");
      setRole("user");
      setError("");
    }
  }, [isOpen, setError]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, email, address, password, role });
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Add New User">
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="m-user-name">Full Name (Min 20 characters)</label>
          <input
            type="text"
            id="m-user-name"
            required
            placeholder="Enter full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="m-user-email">Email Address</label>
          <input
            type="email"
            id="m-user-email"
            required
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="m-user-address">Address (Max 400 characters)</label>
          <textarea
            id="m-user-address"
            rows="3"
            required
            placeholder="Enter address..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          ></textarea>
        </div>
        <div className="form-group">
          <label htmlFor="m-user-password">Password (8-16 chars, 1 uppercase, 1 special char)</label>
          <input
            type="password"
            id="m-user-password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="m-user-role">Role</label>
          <select
            id="m-user-role"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="user">Normal User</option>
            <option value="admin">System Administrator</option>
            <option value="owner">Store Owner</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary btn-block">
          Add User
        </button>
      </form>
    </ModalWrapper>
  );
};

// 2. Admin: Add Store Modal
export const AddStoreModal = ({ isOpen, onClose, onSubmit, owners, error, setError }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [ownerId, setOwnerId] = useState("");

  useEffect(() => {
    if (isOpen) {
      setName("");
      setEmail("");
      setAddress("");
      setOwnerId("");
      setError("");
    }
  }, [isOpen, setError]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ name, email, address, owner_id: ownerId });
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Add New Store">
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="m-store-name">Store Name</label>
          <input
            type="text"
            id="m-store-name"
            required
            placeholder="Enter store name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="m-store-email">Store Email</label>
          <input
            type="email"
            id="m-store-email"
            required
            placeholder="store@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="m-store-address">Store Address (Max 400 characters)</label>
          <textarea
            id="m-store-address"
            rows="3"
            required
            placeholder="Enter store address..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          ></textarea>
        </div>
        <div className="form-group">
          <label htmlFor="m-store-owner">Store Owner (Select Owner User)</label>
          <select
            id="m-store-owner"
            required
            value={ownerId}
            onChange={(e) => setOwnerId(e.target.value)}
          >
            <option value="">-- Select Owner --</option>
            {owners.map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-success btn-block">
          Add Store
        </button>
      </form>
    </ModalWrapper>
  );
};

// 3. Admin: View User Details Modal
export const UserDetailsModal = ({ isOpen, onClose, user }) => {
  if (!user) return null;

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="User Details">
      <div className="details-list">
        <div className="details-item">
          <span className="details-label">ID:</span>
          <span id="det-id" className="details-value">
            {user.id}
          </span>
        </div>
        <div className="details-item">
          <span className="details-label">Name:</span>
          <span id="det-name" className="details-value">
            {user.name}
          </span>
        </div>
        <div className="details-item">
          <span className="details-label">Email:</span>
          <span id="det-email" className="details-value">
            {user.email}
          </span>
        </div>
        <div className="details-item">
          <span className="details-label">Address:</span>
          <span id="det-address" className="details-value">
            {user.address}
          </span>
        </div>
        <div className="details-item">
          <span className="details-label">Role:</span>
          <span id="det-role" className={`badge badge-${user.role}`}>
            {user.role}
          </span>
        </div>
        {user.role === "owner" && (
          <div id="det-owner-info" style={{ width: "100%" }}>
            <hr />
            <div className="details-item">
              <span className="details-label">Owned Store Name:</span>
              <span id="det-store-name" className="details-value">
                {user.store ? user.store.name : "None"}
              </span>
            </div>
            <div className="details-item">
              <span className="details-label">Store Overall Rating:</span>
              <span id="det-store-rating" className="details-value">
                {user.store ? `${parseFloat(user.store.rating).toFixed(1)} ⭐` : "0.0 ⭐"}
              </span>
            </div>
          </div>
        )}
      </div>
    </ModalWrapper>
  );
};

// 4. Normal User: Submit Rating Modal
export const RateStoreModal = ({ isOpen, onClose, storeId, storeName, onSubmit, error, setError }) => {
  const [rating, setRating] = useState("5");

  useEffect(() => {
    if (isOpen) {
      setRating("5");
      setError("");
    }
  }, [isOpen, setError]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ store_id: storeId, rating });
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Submit Rating">
      <h4 id="rate-modal-store-name" style={{ marginBottom: "1rem", color: "var(--text-secondary)" }}>
        {storeName}
      </h4>
      {error && <div className="alert alert-danger">{error}</div>}
      <form id="modal-rate-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="rate-select">Rating (1 to 5 Stars)</label>
          <select
            id="rate-select"
            required
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >
            <option value="5">⭐⭐⭐⭐⭐ (5 - Excellent)</option>
            <option value="4">⭐⭐⭐⭐ (4 - Good)</option>
            <option value="3">⭐⭐⭐ (3 - Average)</option>
            <option value="2">⭐⭐ (2 - Poor)</option>
            <option value="1">⭐ (1 - Terrible)</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary btn-block">
          Submit Rating
        </button>
      </form>
    </ModalWrapper>
  );
};
