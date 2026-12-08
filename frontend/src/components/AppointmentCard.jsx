import React from "react";

function AppointmentCard({ appointment, onCancel }) {
  const {
    _id,
    doctor,
    appointmentDate,
    appointmentTime,
    consultationType,
    fee,
    status,
  } = appointment;

  const formattedDate = appointmentDate
    ? new Date(appointmentDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Date not available";

  const canCancel = !["cancelled", "completed", "rejected"].includes(
    status?.toLowerCase()
  );

  return (
    <div className="appointment-card">
      <div className="appointment-card-header">
        <h3>
          {doctor?.name || doctor?.user?.name || "Doctor"}
        </h3>

        <span className={`status-badge ${status?.toLowerCase()}`}>
          {status || "Pending"}
        </span>
      </div>

      <div className="appointment-details">
        <p>
          <strong>Date:</strong> {formattedDate}
        </p>

        <p>
          <strong>Time:</strong> {appointmentTime}
        </p>

        <p>
          <strong>Consultation:</strong> {consultationType}
        </p>

        <p>
          <strong>Fee:</strong> ₹{fee ?? 0}
        </p>
      </div>

      {canCancel && (
        <button
          type="button"
          className="cancel-button"
          onClick={() => onCancel(_id)}
        >
          Cancel Appointment
        </button>
      )}
    </div>
  );
}

export default AppointmentCard;