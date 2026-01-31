import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        dob: '',
    });
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(formData);
            navigate('/dashboard');
        } catch (error) {
            alert('Registration Failed: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 0' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem' }}>
                <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Create Account</h2>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label>Full Name</label>
                        <input name="name" type="text" onChange={handleChange} required />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label>Email</label>
                            <input name="email" type="email" onChange={handleChange} required />
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                            <label>Phone</label>
                            <input name="phone" type="text" onChange={handleChange} required />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label>Date of Birth</label>
                            <input name="dob" type="date" onChange={handleChange} required />
                        </div>
                        <div style={{ marginBottom: '2rem' }}>
                            <label>Password</label>
                            <input name="password" type="password" onChange={handleChange} required />
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Register & Login</button>
                </form>
                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Already have an account? <span style={{ color: 'var(--secondary)', cursor: 'pointer' }} onClick={() => navigate('/login')}>Login</span>
                </div>
            </div>
        </div>
    );
};

export default Register;
