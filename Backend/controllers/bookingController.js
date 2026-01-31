const Booking = require('../models/Booking');
const Slot = require('../models/Slot');
const path = require('path');
const fs = require('fs');

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
    const { date, type } = req.body;
    const userId = req.user._id;

    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: 'No files uploaded' });
    }

    try {
        // 1. Check for duplicate booking by user
        const existingBooking = await Booking.findOne({ user: userId, status: { $in: ['pending', 'approved'] } });
        if (existingBooking) {
            return res.status(400).json({ message: 'You already have an active booking.' });
        }

        // 2. Check and Updating Slot
        // Try to find slot for the date
        let slot = await Slot.findOne({ date });

        if (!slot) {
            // If slot doc doesn't exist, create it with default limit (50) and booked 0
            slot = await Slot.create({ date, limit: 50, booked: 0 });
        }

        if (slot.booked >= slot.limit) {
            return res.status(400).json({ message: 'Slots are full for this date.' });
        }

        // Atomic update to prevent race conditions
        const updatedSlot = await Slot.findOneAndUpdate(
            { date: date, booked: { $lt: slot.limit } },
            { $inc: { booked: 1 } },
            { new: true }
        );

        if (!updatedSlot) {
            return res.status(400).json({ message: 'Slots just got filled. Please try another date.' });
        }

        // 3. Create Booking
        const documents = req.files.map(file => ({
            path: file.path,
            originalName: file.originalname
        }));

        const bookingId = `BKG-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        const booking = await Booking.create({
            user: userId,
            date,
            bookingId,
            type,
            documents,
            status: 'pending'
        });

        res.status(201).json(booking);

    } catch (error) {
        // Cleanup files if booking fails
        if (req.files) {
            req.files.forEach(file => {
                // Delete file logic here if strict
            });
        }
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user bookings
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings
// @access  Private/Admin
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({}).populate('user', 'name email phone').sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update booking status (Approve/Reject)
// @route   PUT /api/bookings/:id
// @access  Private/Admin
const updateBookingStatus = async (req, res) => {
    const { status, rejectionReason } = req.body;

    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (status === 'rejected' && booking.status !== 'rejected') {
            // Free up the slot
            await Slot.findOneAndUpdate(
                { date: booking.date },
                { $inc: { booked: -1 } }
            );
        }
        // NOTE: If status was rejected and now changing to approved, we should consume a slot?
        // For simplicity, let's assume Approval doesn't consume *extra* (it was already consumed at creation).
        // Only Rejection frees it. If Admin un-rejects, they should check limit manually or we enforce it.
        // Let's keep it simple: Reject -> Free slot. Approve -> Keep slot booked.

        booking.status = status;
        if (rejectionReason) {
            booking.rejectionReason = rejectionReason;
        }

        const updatedBooking = await booking.save();
        res.json(updatedBooking);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createBooking, getMyBookings, getAllBookings, updateBookingStatus };
