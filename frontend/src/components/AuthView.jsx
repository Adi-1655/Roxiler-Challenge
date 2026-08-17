import React, { useState } from "react";

const API_URL = "http://localhost:5000/api";

export const AuthView = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupAddress, setSignupAddress] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupError, setSignupError] = useState("");
  const [signupSuccess, setSignupSuccess] = useState("");

  // Form Validators
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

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

  const validateName = (name) => {
    return name.trim().length >= 20 && name.trim().length <= 60;
  };

  const validateAddress = (address) => {
    return address.trim().length <= 400;
  };

  // Login handler
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Login failed.");
      }

      const username = loginEmail.trim().split("@")[0];
      onLoginSuccess({
        token: data.token,
        role: data.role,
        username: username,
      });
    } catch (err) {
      setLoginError(err.message);
    }
  };

  // Signup handler
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setSignupError("");
    setSignupSuccess("");

    const nameVal = signupName.trim();
    const emailVal = signupEmail.trim();
    const addressVal = signupAddress.trim();

    // Frontend Validations
    if (!validateName(nameVal)) {
      setSignupError("Name must be between 20 and 60 characters long.");
      return;
    }
    if (!validateEmail(emailVal)) {
      setSignupError("Invalid email address format.");
      return;
    }
    if (!validateAddress(addressVal)) {
      setSignupError("Address cannot exceed 400 characters.");
      return;
    }
    const pwCheck = validatePassword(signupPassword);
    if (!pwCheck.isValid) {
      setSignupError(pwCheck.message);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameVal,
          email: emailVal,
          address: addressVal,
          password: signupPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setSignupSuccess("Account created successfully! Redirecting to login...");
      setSignupName("");
      setSignupEmail("");
      setSignupAddress("");
      setSignupPassword("");

      setTimeout(() => {
        setIsLogin(true);
        setSignupSuccess("");
      }, 2000);
    } catch (err) {
      setSignupError(err.message);
    }
  };

  return (
    <section className="auth-card">
      {isLogin ? (
        /* Login Container */
        <div id="login-container">
          <h2>Welcome Back</h2>
          <p className="subtitle">Log in to manage ratings, view stores, and more.</p>
          {loginError && <div className="alert alert-danger">{loginError}</div>}
          <form id="login-form" onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <input
                type="email"
                id="login-email"
                required
                placeholder="name@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                type="password"
                id="login-password"
                required
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              Log In
            </button>
          </form>
          <p className="auth-footer">
            Don't have an account?{" "}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setIsLogin(false);
                setLoginError("");
              }}
            >
              Sign up here
            </a>
          </p>
        </div>
      ) : (
        /* Signup Container */
        <div id="signup-container">
          <h2>Create Account</h2>
          <p className="subtitle">Join our platform to rate and review stores.</p>
          {signupError && <div className="alert alert-danger">{signupError}</div>}
          {signupSuccess && <div className="alert alert-success">{signupSuccess}</div>}
          <form id="signup-form" onSubmit={handleSignupSubmit}>
            <div className="form-group">
              <label htmlFor="signup-name">Full Name (Min 20 characters)</label>
              <input
                type="text"
                id="signup-name"
                required
                placeholder="Enter your full name"
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="signup-email">Email Address</label>
              <input
                type="email"
                id="signup-email"
                required
                placeholder="name@example.com"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="signup-address">Address (Max 400 characters)</label>
              <textarea
                id="signup-address"
                rows="3"
                required
                placeholder="Enter your address..."
                value={signupAddress}
                onChange={(e) => setSignupAddress(e.target.value)}
              ></textarea>
            </div>
            <div className="form-group">
              <label htmlFor="signup-password">
                Password (8-16 chars, 1 uppercase, 1 special char)
              </label>
              <input
                type="password"
                id="signup-password"
                required
                placeholder="••••••••"
                value={signupPassword}
                onChange={(e) => setSignupPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              Sign Up
            </button>
          </form>
          <p className="auth-footer">
            Already have an account?{" "}
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setIsLogin(true);
                setSignupError("");
                setSignupSuccess("");
              }}
            >
              Log in here
            </a>
          </p>
        </div>
      )}
    </section>
  );
};
