import React, { Suspense, lazy } from "react";

import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import BookAppointmentPage from "./pages/BookAppointmentPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";

import ProtectedRoute from "./components/ProtectedRoute";

// Lazy loading Doctor Dashboard
const DoctorPanel = lazy(
  () => import("./pages/DoctorPanel")
);

function App() {

  return (

    <Routes>

      {/* Login Page */}
      <Route
        path="/"
        element={<LoginPage />}
      />

      {/* Appointment Booking */}
      <Route
        path="/book"
        element={
          <ProtectedRoute>
            <BookAppointmentPage />
          </ProtectedRoute>
        }
      />

      {/* My Appointments */}
      <Route
        path="/my-appointments"
        element={
          <ProtectedRoute>
            <MyAppointmentsPage />
          </ProtectedRoute>
        }
      />

      {/* Doctor Dashboard */}
      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRole="doctor">

            <Suspense
              fallback={<h2>Loading Doctor Dashboard...</h2>}
            >

              <DoctorPanel />

            </Suspense>

          </ProtectedRoute>
        }
      />

      {/* Unknown Routes */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>

  );

}

export default App;