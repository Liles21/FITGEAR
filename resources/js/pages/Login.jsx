import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import '../../sass/styles/pages/Auth.scss';

function Login() {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        try {
            setLoading(true);
            const result = await login(formData.email, formData.password);

            // If the logged-in user is an admin, go straight to the admin dashboard
            if (result?.user?.role === 'admin' || result?.user?.isAdmin) {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.email?.[0] || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <h1 className="auth-title">Welcome Back</h1>
                <p className="auth-subtitle">Sign in to continue shopping</p>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading} className="submit-btn">
                        <LogIn className="btn-icon" size={18} strokeWidth={2.2} aria-hidden="true" />
                        <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                    </button>
                </form>

                <p className="auth-link">
                    Don't have an account?{' '}
                    <Link to="/register">Sign up</Link>
                </p>

                <div className="auth-demo-box">
                    <p className="demo-title">Demo Credentials:</p>
                    <p>
                        <strong>Admin:</strong> admin@fitgear.com / admin123
                    </p>
                    <p>
                        <strong>Customer:</strong>{' '}
                        <Link to="/register" className="demo-link">Create a new account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;

