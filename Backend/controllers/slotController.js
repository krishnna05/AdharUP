const Slot = require('../models/Slot');

// @desc    Get slots for a specific date or all valid future dates
// @route   GET /api/slots?date=YYYY-MM-DD
// @access  Public
const getSlots = async (req, res) => {
    const { date } = req.query;

    try {
        if (date) {
            const slot = await Slot.findOne({ date });
            if (slot) {
                res.json(slot);
            } else {
                // If no specific slot config exists, return default info (50 available, 0 booked) 
                // effectively treating it as a fresh day. 
                // OR return null to imply "not configured". 
                // Let's return a default object structure for UI consistency.
                res.json({ date, limit: 50, booked: 0, isNew: true });
            }
        } else {
            // For admin mostly, or seeing calendar availability
            const slots = await Slot.find({}).sort({ date: 1 });
            res.json(slots);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Set or Update slot limit for a day
// @route   POST /api/slots
// @access  Admin
const setSlotLimit = async (req, res) => {
    const { date, limit } = req.body;

    try {
        let slot = await Slot.findOne({ date });

        if (slot) {
            slot.limit = limit;
            await slot.save();
            res.json(slot);
        } else {
            slot = await Slot.create({
                date,
                limit,
                booked: 0
            });
            res.status(201).json(slot);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getSlots, setSlotLimit };
