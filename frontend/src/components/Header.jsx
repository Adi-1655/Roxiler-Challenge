import React from "react";

export const Header = ({ username, role, onLogout }) => {
  return (
    <header id="main-header">
      <div className="header-container">
        <div className="logo">
          <h1>StoreRating</h1>
        </div>
        <div className="user-nav">
          <span id="header-user-info">
            Logged in as: <strong id="header-username">{username}</strong> (
            <span id="header-role">{role}</span>)
          </span>
          <button id="logout-btn" className="btn btn-secondary" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};
