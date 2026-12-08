import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {

  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();

  const handleLogout = () => {

    logout();

    navigate("/");

  };

  return (

    <nav className="navbar">

      <div className="navbar-logo">

        <Link to="/">
          MediSlot
        </Link>

      </div>

      <div className="navbar-links">

        {isAuthenticated ? (

          <>

            {user?.role === "patient" && (

              <>
                <Link to="/book">
                  Book Appointment
                </Link>

                <Link to="/my-appointments">
                  My Appointments
                </Link>
              </>

            )}

            {user?.role === "doctor" && (

              <Link to="/doctor">
                Doctor Dashboard
              </Link>

            )}

            <span className="welcome-user">
              Welcome, {user?.name}
            </span>

            <button onClick={handleLogout}>
              Logout
            </button>

          </>

        ) : (

          <Link to="/">
            Login
          </Link>

        )}

      </div>

    </nav>

  );

}

export default NavBar;