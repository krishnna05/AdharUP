const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
    date: {
        type: String, // Format: YYYY-MM-DD
        required: true,
        unique: true,
    },
    limit: {
        type: Number,
        required: true,
        default: 50, // Default daily limit
    },
    booked: {
        type: Number,
        required: true,
        default: 0,
    },
}, { timestamps: true });

const Slot = mongoose.model('Slot', slotSchema);
module.exports = Slot;
