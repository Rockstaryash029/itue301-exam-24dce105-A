import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function readResponse(response) {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      "Invalid server response. Please check that your backend is running and the API URL is correct."
    );
  }
}

function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [consultationType, setConsultationType] = useState("in-person");

  const [loading, setLoading] = useState(false);
  const [fetchingDoctors, setFetchingDoctors] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const availableSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
  ];

  // Fetch doctors
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setError("");

        const response = await fetch(`${API_URL}/doctors`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await readResponse(response);

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch doctors.");
        }

        setDoctors(
          Array.isArray(data) ? data : data.doctors || []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setFetchingDoctors(false);
      }
    };

    fetchDoctors();
  }, [token]);

  // Selected doctor
  const selectedDoctor = doctors.find(
    (doctor) => doctor._id === doctorId
  );

  const baseFee = selectedDoctor?.consultationFee || 0;

  const consultationFee =
    consultationType === "video" ? baseFee + 100 : baseFee;

  // Book appointment
  const handleBooking = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!doctorId || !date || !time) {
      setError("Please complete all appointment details.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId,
          appointmentDate: date,
          appointmentTime: time,
          consultationType,
        }),
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Appointment booking failed."
        );
      }

      setMessage("Appointment booked successfully!");

      setDoctorId("");
      setDate("");
      setTime("");
      setConsultationType("in-person");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toLocaleDateString("en-CA");

  return (
    <div className="booking-container">
      <div className="booking-card">
        <h1>Book an Appointment</h1>

        <p>Schedule your consultation with our doctors.</p>

        {message && (
          <div className="success-message">{message}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        <form onSubmit={handleBooking}>
          <div className="form-group">
            <label>Select Doctor</label>

            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
            >
              <option value="">Choose a doctor</option>

              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  Dr. {doctor.user?.name || doctor.name || "Doctor"}
                  {" - "}
                  {doctor.specialization}
                </option>
              ))}
            </select>

            {fetchingDoctors && <p>Loading doctors...</p>}

            {!fetchingDoctors && doctors.length === 0 && (
              <p>No doctors are registered yet.</p>
            )}
          </div>

          <div className="form-group">
            <label>Appointment Date</label>

            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Select Time Slot</label>

            <select
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            >
              <option value="">Choose a time</option>

              {availableSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Consultation Type</label>

            <select
              value={consultationType}
              onChange={(e) => setConsultationType(e.target.value)}
            >
              <option value="in-person">
                In-person Consultation
              </option>

              <option value="video">
                Video Consultation
              </option>
            </select>
          </div>

          <div className="fee-display">
            <h3>Consultation Fee</h3>
            <h2>₹{consultationFee}</h2>

            {consultationType === "video" && (
              <p>Includes ₹100 video consultation charge.</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || fetchingDoctors}
          >
            {loading ? "Booking..." : "Confirm Appointment"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default BookAppointmentPage;