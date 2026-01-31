import React, { useState, useEffect } from 'react';
import api from '../api';

const AdminDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [slots, setSlots] = useState([]);
    const [dateLimit, setDateLimit] = useState('');
    const [newLimit, setNewLimit] = useState(50);
    const [filter, setFilter] = useState('all');

    const fetchData = async () => {
        try {
            const bookingsRes = await api.get('/bookings');
            const slotsRes = await api.get('/slots');
            setBookings(bookingsRes.data);
            setSlots(slotsRes.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleUpdateStatus = async (id, status) => {
        const reason = status === 'rejected' ? prompt('Enter reason for rejection:') : null;
        if (status === 'rejected' && !reason) return;

        try {
            await api.put(`/bookings/${id}`, { status, rejectionReason: reason });
            fetchData();
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Update Failed');
        }
    };

    const handleSetLimit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/slots', { date: dateLimit, limit: newLimit });
            alert('Limit Updated');
            fetchData();
            setDateLimit('');
        } catch (error) {
            console.error('Error setting limit:', error);
            alert('Failed to set limit');
        }
    };

    const filteredBookings = bookings.filter(b => filter === 'all' ? true : b.status === filter);

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <h2 style={{ marginBottom: '2rem' }}>Admin Control Panel</h2>

            {/* Stats Overview (Simple) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
                    <h3 style={{ fontSize: '2rem', color: 'var(--primary)' }}>{bookings.length}</h3>
                    <p style={{ color: 'var(--text-muted)' }}>Total Requests</p>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
                    <h3 style={{ fontSize: '2rem', color: '#fbbf24' }}>{bookings.filter(b => b.status === 'pending').length}</h3>
                    <p style={{ color: 'var(--text-muted)' }}>Pending</p>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
                    <h3 style={{ fontSize: '2rem', color: 'var(--success)' }}>{bookings.filter(b => b.status === 'approved').length}</h3>
                    <p style={{ color: 'var(--text-muted)' }}>Approved</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
                {/* Requests Table */}
                <div className="glass-panel" style={{ padding: '2rem', overflowX: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3>Booking Requests</h3>
                        <select onChange={(e) => setFilter(e.target.value)} style={{ width: 'auto', marginBottom: 0 }}>
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--glass-border)' }}>
                                <th style={{ textAlign: 'left', padding: '1rem' }}>ID & User</th>
                                <th style={{ textAlign: 'left', padding: '1rem' }}>Details</th>
                                <th style={{ textAlign: 'left', padding: '1rem' }}>Docs</th>
                                <th style={{ textAlign: 'left', padding: '1rem' }}>Internal Status</th>
                                <th style={{ textAlign: 'left', padding: '1rem' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBookings.map(b => (
                                <tr key={b._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: 'bold' }}>{b.bookingId}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{b.user?.name}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div>{b.type.toUpperCase()}</div>
                                        <div style={{ fontSize: '0.85rem' }}>{b.date}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {b.documents.map((doc, i) => (
                                            <div key={i}>
                                                <a href={`http://localhost:5000/${doc.path}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--secondary)', textDecoration: 'underline' }}>View Doc {i + 1}</a>
                                            </div>
                                        ))}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            color: b.status === 'approved' ? 'var(--success)' : b.status === 'rejected' ? 'var(--error)' : '#fbbf24'
                                        }}>{b.status}</span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {b.status === 'pending' && (
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button onClick={() => handleUpdateStatus(b._id, 'approved')} className="btn" style={{ background: 'var(--success)', padding: '0.5rem', fontSize: '0.8rem', color: 'white' }}>✓</button>
                                                <button onClick={() => handleUpdateStatus(b._id, 'rejected')} className="btn" style={{ background: 'var(--error)', padding: '0.5rem', fontSize: '0.8rem', color: 'white' }}>✗</button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Slot Management Sidebar */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Manage Slot Limits</h3>
                    <form onSubmit={handleSetLimit}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label>Date</label>
                            <input type="date" value={dateLimit} onChange={(e) => setDateLimit(e.target.value)} required />
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <label>Slot Limit</label>
                            <input type="number" value={newLimit} onChange={(e) => setNewLimit(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Set Limit</button>
                    </form>

                    <div style={{ marginTop: '2rem' }}>
                        <h4>Configured Days</h4>
                        <div style={{ marginTop: '1rem', maxHeight: '300px', overflowY: 'auto' }}>
                            {slots.map(s => (
                                <div key={s._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem', background: 'rgba(255,255,255,0.05)', marginBottom: '0.5rem', borderRadius: '4px' }}>
                                    <span>{s.date}</span>
                                    <span style={{ color: 'var(--secondary)' }}>{s.booked}/{s.limit}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
