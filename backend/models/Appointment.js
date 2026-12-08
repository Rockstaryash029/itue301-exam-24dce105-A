const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
        required: true
    },
    appointmentDate: {
        type: Date,
        required: true
    },
    appointmentTime: {
        type: String,
        required: true
    },
    reason: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ["pending", "confirmed", "cancelled", "completed"],
        default: "pending"
    }
}, {
    timestamps: true
});

appointmentSchema.index({
    doctor: 1,
    appointmentDate: 1,
    appointmentTime: 1
}, {
    unique: true,
    partialFilterExpression: {
        status: { $in: ["pending", "confirmed"] }
    }
});

module.exports = mongoose.model("Appointment", appointmentSchema);