const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    date: {
        type: String,
        required: true,
    },
    bookingId: {
        type: String,
        required: true,
        unique: true,
    },
    type: {
        type: String,
        enum: ['address', 'name', 'mobile', 'dob'],
        required: true,
    },
    documents: [{
        path: { type: String, required: true },
        originalName: { type: String },
    }],
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
    },
    rejectionReason: {
        type: String,
    },
}, { timestamps: true });

const Booking = mongoose.model('Booking', bookingSchema);
module.exports = Booking;
