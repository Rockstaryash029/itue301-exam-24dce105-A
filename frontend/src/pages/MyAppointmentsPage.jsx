import React, { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

function MyAppointmentsPage() {

  const { token } = useAuth();

  const [appointments, setAppointments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  // Fetch patient appointments
  const fetchAppointments = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/v1/appointments/my`,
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

  // Load appointments when page opens
  useEffect(() => {

    fetchAppointments();

  }, [token]);

  // Cancel appointment
  const cancelAppointment = async (appointmentId) => {

    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {

      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/v1/appointments/${appointmentId}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Cancellation failed"
        );
      }

      setMessage("Appointment cancelled successfully!");

      // Refresh appointment list
      await fetchAppointments();

    } catch (err) {

      setError(err.message);

    }

  };

  if (loading) {

    return (
      <h2 className="page-loading">
        Loading appointments...
      </h2>
    );

  }

  return (

    <div className="appointments-container">

      <div className="appointments-header">

        <h1>My Appointments</h1>

        <p>
          View and manage your medical appointments.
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

      {appointments.length === 0 ? (

        <div className="empty-appointments">

          <h2>No Appointments Found</h2>

          <p>
            You haven't booked any appointments yet.
          </p>

        </div>

      ) : (

        <div className="appointments-list">

          {appointments.map((appointment) => (

            <div
              className="appointment-card"
              key={appointment._id}
            >

              <h2>
                Dr. {appointment.doctor?.name || "Doctor"}
              </h2>

              <p>
                <strong>Specialization:</strong>{" "}
                {appointment.doctor?.specialization || "N/A"}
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
                <span
                  className={`status ${appointment.status}`}
                >
                  {appointment.status || "Pending"}
                </span>
              </p>

              {appointment.status !== "cancelled" &&
                appointment.status !== "completed" && (

                  <button
                    className="cancel-button"
                    onClick={() =>
                      cancelAppointment(appointment._id)
                    }
                  >
                    Cancel Appointment
                  </button>

                )}

            </div>

          ))}

        </div>

      )}

    </div>

  );

}

export default MyAppointmentsPage;