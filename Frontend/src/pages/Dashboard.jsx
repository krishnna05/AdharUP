import React, { useState, useEffect } from 'react';
import api from '../api';

const Dashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [slots, setSlots] = useState([]); // Available slot info for selected date
    const [selectedDate, setSelectedDate] = useState('');
    const [files, setFiles] = useState([]);
    const [updateType, setUpdateType] = useState('address');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchMyBookings();
    }, []);

    useEffect(() => {
        if (selectedDate) {
            checkSlotAvailability(selectedDate);
        }
    }, [selectedDate]);

    const fetchMyBookings = async () => {
        try {
            const { data } = await api.get('/bookings/my');
            setBookings(data);
        } catch (error) {
            console.error(error);
        }
    };

    const checkSlotAvailability = async (date) => {
        try {
            const { data } = await api.get(`/slots?date=${date}`);
            setSlots(data); // { date, limit, booked, isNew }
        } catch (error) {
            console.error(error);
        }
    };

    const handleFileChange = (e) => {
        setFiles(e.target.files);
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData();
        formData.append('date', selectedDate);
        formData.append('type', updateType);
        for (let i = 0; i < files.length; i++) {
            formData.append('documents', files[i]);
        }

        try {
            await api.post('/bookings', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            alert('Booking Successful!');
            fetchMyBookings();
            setSelectedDate('');
            setFiles([]);
        } catch (error) {
            alert('Booking Failed: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    // Calculate availability
    const isSlotAvailable = slots && (slots.isNew ? slots.limit > 0 : slots.limit > slots.booked);
    const availabilityText = slots ? (slots.isNew ? `50 / 50 Available` : `${slots.limit - slots.booked} / ${slots.limit} Available`) : 'Loading...';

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>My Dashboard</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {/* Booking Form */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>Book a New Slot</h3>
                    <form onSubmit={handleBooking}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label>Select Date</label>
                            <input
                                type="date"
                                min={new Date().toISOString().split('T')[0]}
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                required
                            />
                            {selectedDate && (
                                <div style={{ fontSize: '0.9rem', color: isSlotAvailable ? 'var(--success)' : 'var(--error)', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                                    {isSlotAvailable ? `Slots Open: ${availabilityText}` : 'Slots Full for this Date'}
                                </div>
                            )}
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label>Update Type</label>
                            <select value={updateType} onChange={(e) => setUpdateType(e.target.value)}>
                                <option value="address">Address Update</option>
                                <option value="name">Name Correction</option>
                                <option value="mobile">Mobile Number Update</option>
                                <option value="dob">Date of Birth Correction</option>
                            </select>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label>Upload Documents (Proof)</label>
                            <input type="file" multiple onChange={handleFileChange} required accept=".pdf, .jpg, .jpeg, .png" />
                            <small style={{ color: 'var(--text-muted)' }}>Accepted: PDF, JPG, PNG (Max 5)</small>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            disabled={!selectedDate || !isSlotAvailable || loading}
                        >
                            {loading ? 'Processing...' : 'Confirm Booking'}
                        </button>
                    </form>
                </div>

                {/* Booking History */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>Your Bookings</h3>
                    {bookings.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)' }}>No bookings found.</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
                            {bookings.map(booking => (
                                <div key={booking._id} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', borderLeft: `4px solid ${booking.status === 'approved' ? 'var(--success)' : booking.status === 'rejected' ? 'var(--error)' : '#fbbf24'}` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ fontWeight: 'bold' }}>{booking.bookingId}</span>
                                        <span style={{
                                            padding: '0.2rem 0.5rem',
                                            borderRadius: '4px',
                                            fontSize: '0.8rem',
                                            background: booking.status === 'approved' ? 'rgba(16, 185, 129, 0.2)' : booking.status === 'rejected' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(251, 191, 36, 0.2)',
                                            color: booking.status === 'approved' ? 'var(--success)' : booking.status === 'rejected' ? 'var(--error)' : '#fbbf24'
                                        }}>
                                            {booking.status.toUpperCase()}
                                        </span>
                                    </div>
                                    <p style={{ fontSize: '0.9rem', marginBottom: '0.2rem' }}>Date: {booking.date}</p>
                                    <p style={{ fontSize: '0.9rem', marginBottom: '0.2rem' }}>Type: {booking.type}</p>
                                    {booking.rejectionReason && (
                                        <p style={{ fontSize: '0.8rem', color: 'var(--error)', marginTop: '0.5rem' }}>Expected: {booking.rejectionReason}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
