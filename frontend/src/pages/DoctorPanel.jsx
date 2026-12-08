import React, { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

function DoctorPanel() {

  const { token } = useAuth();

  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  // Fetch doctor's appointments
  const fetchAppointments = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/v1/appointments/doctor`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          data.message || "Unable to fetch appointments"
        );

      }

      setAppointments(
        Array.isArray(data)
          ? data
          : data.appointments || []
      );

    } catch (err) {

      setError(err.message);

    } finally {

      setLoading(false);

    }

  };

  // Load appointments when dashboard opens
  useEffect(() => {

    fetchAppointments();

  }, [token]);

  // Update appointment status
  const updateStatus = async (appointmentId, status) => {

    try {

      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/v1/appointments/${appointmentId}`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            status,
          }),

        }
      );

      const data = await response.json();

      if (!response.ok) {

        throw new Error(
          data.message || "Unable to update appointment"
        );

      }

      setMessage(
        `Appointment ${status} successfully!`
      );

      // Refresh dashboard
      await fetchAppointments();

    } catch (err) {

      setError(err.message);

    }

  };

  if (loading) {

    return (
      <h2 className="page-loading">
        Loading Doctor Dashboard...
      </h2>
    );

  }

  return (

    <div className="doctor-dashboard">

      <div className="doctor-header">

        <h1>Doctor Dashboard</h1>

        <p>
          Manage your patient appointments.
        </p>

      </div>

      {message && (

        <div className="success-message">
          {message}
        </div>

      )}

      {error && (

        <div className="error-message">
          {error}
        </div>

      )}

      <div className="dashboard-summary">

        <div className="summary-card">

          <h3>Total Appointments</h3>

          <h2>{appointments.length}</h2>

        </div>

        <div className="summary-card">

          <h3>Pending Appointments</h3>

          <h2>
            {
              appointments.filter(
                (item) => item.status === "pending"
              ).length
            }
          </h2>

        </div>

        <div className="summary-card">

          <h3>Confirmed Appointments</h3>

          <h2>
            {
              appointments.filter(
                (item) => item.status === "confirmed"
              ).length
            }
          </h2>

        </div>

      </div>

      <h2 className="appointments-title">
        Patient Appointments
      </h2>

      {appointments.length === 0 ? (

        <div className="empty-appointments">

          <h3>No appointments found.</h3>

          <p>
            New patient appointments will appear here.
          </p>

        </div>

      ) : (

        <div className="doctor-appointments">

          {appointments.map((appointment) => (

            <div
              className="doctor-appointment-card"
              key={appointment._id}
            >

              <h3>
                Patient: {appointment.patient?.name || "Patient"}
              </h3>

              <p>
                <strong>Email:</strong>{" "}
                {appointment.patient?.email || "N/A"}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {appointment.appointmentDate
                  ? new Date(
                      appointment.appointmentDate
                    ).toLocaleDateString()
                  : "N/A"}
              </p>

              <p>
                <strong>Time:</strong>{" "}
                {appointment.appointmentTime || "N/A"}
              </p>

              <p>
                <strong>Consultation:</strong>{" "}
                {appointment.consultationType || "N/A"}
              </p>

              <p>
                <strong>Fee:</strong>{" "}
                ₹{appointment.consultationFee ?? "N/A"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span className="status">
                  {appointment.status}
                </span>
              </p>

              {appointment.status === "pending" && (

                <div className="appointment-actions">

                  <button
                    className="accept-button"
                    onClick={() =>
                      updateStatus(
                        appointment._id,
                        "confirmed"
                      )
                    }
                  >
                    Accept
                  </button>

                  <button
                    className="reject-button"
                    onClick={() =>
                      updateStatus(
                        appointment._id,
                        "rejected"
                      )
                    }
                  >
                    Reject
                  </button>

                </div>

              )}

            </div>

          ))}

        </div>

      )}

    </div>

  );

}

export default DoctorPanel;