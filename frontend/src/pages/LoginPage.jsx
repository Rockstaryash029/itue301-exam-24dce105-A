import React, { useState } from "react";

import {
  useNavigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function LoginPage() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, isAuthenticated, user } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  // Redirect already logged-in users
  React.useEffect(() => {

    if (isAuthenticated) {

      if (user?.role === "doctor") {
        navigate("/doctor", { replace: true });
      } else {
        navigate("/book", { replace: true });
      }

    }

  }, [isAuthenticated, user, navigate]);

  // Handle login
  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    if (!email || !password) {

      setError("Please enter email and password.");

      return;

    }

    try {

      setLoading(true);

      const data = await login(email, password);

      const loggedInUser = data.user;

      // Redirect according to user role
      if (loggedInUser.role === "doctor") {

        navigate("/doctor", { replace: true });

      } else {

        const destination =
          location.state?.from?.pathname || "/book";

        navigate(destination, { replace: true });

      }

    } catch (err) {

      setError(err.message || "Login failed. Please try again.");

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="login-container">

      <div className="login-card">

        <h1>MediSlot</h1>

        <h2>Welcome Back!</h2>

        <p>
          Login to manage your medical appointments.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">

            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

          </div>

          <div className="form-group">

            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

          </div>

          {error && (

            <p className="error-message">
              {error}
            </p>

          )}

          <button
            type="submit"
            disabled={loading}
          >

            {loading ? "Logging in..." : "Login"}

          </button>

        </form>

        <p className="login-footer">
          Don't have an account? Registration will be available here.
        </p>

      </div>

    </div>

  );

}

export default LoginPage;