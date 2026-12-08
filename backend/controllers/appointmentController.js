const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const bookAppointment = async (req, res) => {
    try {
        const {
            doctorId,
            appointmentDate,
            appointmentTime,
            reason
        } = req.body;

        if (!doctorId || !appointmentDate || !appointmentTime) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        if (!/^(0[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)$/.test(appointmentTime)) {
            return res.status(400).json({
                message: "Invalid appointment time format. Use HH:MM AM/PM"
            });
        }

        const date = new Date(appointmentDate);

        if (Number.isNaN(date.getTime())) {
            return res.status(400).json({
                message: "Invalid appointment date"
            });
        }

        if (date <= new Date()) {
            return res.status(400).json({
                message: "Appointment date must be in the future"
            });
        }

        const doctor = await Doctor.findOne({
            _id: doctorId,
            isAvailable: true
        });

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found or unavailable"
            });
        }

        const day = date.toLocaleDateString("en-US", {
            weekday: "long",
            timeZone: "UTC"
        });

        if (!doctor.availableDays.includes(day)) {
            return res.status(400).json({
                message: `Doctor is not available on ${day}`
            });
        }

        const appointment = await Appointment.create({
            patient: req.user.userId,
            doctor: doctorId,
            appointmentDate: date,
            appointmentTime,
            reason
        });

        res.status(201).json({
            message: "Appointment booked successfully",
            appointment
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This appointment slot is already booked"
            });
        }

        res.status(500).json({
            message: "Unable to book appointment"
        });
    }
};


const getMyAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({
            patient: req.user.userId
        })
            .populate({
                path: "doctor",
                populate: {
                    path: "user",
                    select: "name email"
                }
            })
            .sort({ appointmentDate: 1 });

        res.status(200).json({
            count: appointments.length,
            appointments
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch appointments"
        });
    }
};


const getDoctorAppointments = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({
            user: req.user.userId
        });

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor profile not found"
            });
        }

        const appointments = await Appointment.find({
            doctor: doctor._id
        })
            .populate("patient", "name email")
            .sort({ appointmentDate: 1 });

        res.status(200).json({
            count: appointments.length,
            appointments
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch doctor appointments"
        });
    }
};


const cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            patient: req.user.userId,
            status: { $in: ["pending", "confirmed"] }
        });

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found or cannot be cancelled"
            });
        }

        appointment.status = "cancelled";

        await appointment.save();

        res.status(200).json({
            message: "Appointment cancelled successfully",
            appointment
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to cancel appointment"
        });
    }
};

const updateAppointmentStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "confirmed",
            "cancelled",
            "completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid appointment status"
            });
        }

        const doctor = await Doctor.findOne({
            user: req.user.userId
        });

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor profile not found"
            });
        }

        const appointment = await Appointment.findOne({
            _id: req.params.id,
            doctor: doctor._id
        });

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        if (appointment.status !== "pending" &&
            !(status === "completed" && appointment.status === "confirmed")) {
            return res.status(400).json({
                message: "This status change is not allowed"
            });
        }

        appointment.status = status;

        await appointment.save();

        res.status(200).json({
            message: "Appointment status updated successfully",
            appointment
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to update appointment status"
        });
    }
};

module.exports = {
    bookAppointment,
    getMyAppointments,
    getDoctorAppointments,
    cancelAppointment,
    updateAppointmentStatus
};