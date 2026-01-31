import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
    return (
        <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
            <h1 style={{ fontSize: '3.5rem', fontWeight: 'bold', marginBottom: '1.5rem', textShadow: '0 4px 10px rgba(0,0,0,0.3)' }}>
                Update Your Documents <br /> <span style={{ color: 'var(--secondary)' }}>Without the Wait</span>
            </h1>
            <p style={{ maxWidth: '600px', fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '3rem' }}>
                Secure, fast, and organized. Book your slot for document updates online and skip the long queues.
            </p>

            <div style={{ display: 'flex', gap: '1.5rem' }}>
                <Link to="/login" className="btn btn-primary" style={{ fontSize: '1.1rem' }}>
                    Book a Slot
                </Link>
                <Link to="/admin-login" className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>
                    Admin Login
                </Link>
            </div>
        </div>
    );
};

export default Landing;
