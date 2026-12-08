const Doctor = require("../models/Doctor");

const getDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find({
            isAvailable: true
        }).populate("user", "name email");

        res.status(200).json({
            message: "Doctors fetched successfully",
            count: doctors.length,
            doctors
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch doctors"
        });
    }
};


const getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(
            req.params.id
        ).populate("user", "name email");

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        res.status(200).json({
            message: "Doctor details fetched successfully",
            doctor
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch doctor"
        });
    }
};


const createDoctorProfile = async (req, res) => {
    try {
        const {
            specialization,
            qualification,
            experience,
            consultationFee,
            availableDays
        } = req.body;

        if (
            !specialization ||
            !qualification ||
            experience == null ||
            consultationFee == null
        ) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        if (experience < 0 || consultationFee < 0) {
            return res.status(400).json({
                message: "Experience and fee cannot be negative"
            });
        }

        const existingDoctor = await Doctor.findOne({
            user: req.user.userId
        });

        if (existingDoctor) {
            return res.status(409).json({
                message: "Doctor profile already exists"
            });
        }

        const doctor = await Doctor.create({
            user: req.user.userId,
            specialization,
            qualification,
            experience,
            consultationFee,
            availableDays
        });

        res.status(201).json({
            message: "Doctor profile created successfully",
            doctor
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to create doctor profile"
        });
    }
};


module.exports = {
    getDoctors,
    getDoctorById,
    createDoctorProfile
};