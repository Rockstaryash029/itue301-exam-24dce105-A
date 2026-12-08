const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const {
    bookAppointment,
    getMyAppointments,
    getDoctorAppointments,
    cancelAppointment,
    updateAppointmentStatus
} = require("../controllers/appointmentController");

router.post("/", protect, authorize("patient"), bookAppointment);

router.get("/my", protect, authorize("patient"), getMyAppointments);

router.get("/doctor", protect, authorize("doctor"), getDoctorAppointments);

router.patch("/:id/cancel", protect, authorize("patient"), cancelAppointment);

router.patch("/:id/status", protect, authorize("doctor"), updateAppointmentStatus);

module.exports = router;