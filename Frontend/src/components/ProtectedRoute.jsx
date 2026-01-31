import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) {
        return <div className="container" style={{ textAlign: 'center', marginTop: '2rem' }}>Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (adminOnly && user.role !== 'admin') {
        return <div className="container" style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--error)' }}>Access Denied: Admins Only</div>;
    }

    return children;
};

export default ProtectedRoute;
