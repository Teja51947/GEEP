import React, { useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import * as api from '../services/apiService';

type Step = 'email' | 'otp' | 'reset' | 'success';

const ForgotPasswordPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState(location.state?.email || '');
    const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        // In a real app, you'd check if the email exists first.
        // For this demo, we'll just simulate sending an OTP.
        await new Promise(resolve => setTimeout(resolve, 1000));
        setLoading(false);
        setStep('otp');
    };

    const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const value = e.target.value;
        if (!/^[0-9]*$/.test(value)) return; // Only allow numbers

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Move to next input
        if (value && index < 5) {
            const nextInput = e.target.nextElementSibling as HTMLInputElement;
            if (nextInput) {
                nextInput.focus();
            }
        }
    };

    const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            const prevInput = e.currentTarget.previousElementSibling as HTMLInputElement;
            if (prevInput) {
                prevInput.focus();
            }
        }
    };

    const handleOtpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const enteredOtp = otp.join('');
        if (enteredOtp === '982788') {
            setStep('reset');
        } else {
            setError('Invalid OTP. Please try again.');
        }
        setLoading(false);
    };

    const handleResetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }
        setLoading(true);
        const success = await api.resetPassword(email, newPassword);
        if (success) {
            setStep('success');
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } else {
            setError('Failed to reset password. Please try again.');
        }
        setLoading(false);
    };

    const renderStep = () => {
        switch (step) {
            case 'email':
                return (
                    <form onSubmit={handleEmailSubmit}>
                        <p className="text-center text-gray-600 mb-6">
                            Enter your email address and we'll send you a code to reset your password.
                        </p>
                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2" htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-secondary"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-green-secondary transition disabled:bg-gray-400"
                        >
                            {loading ? 'Sending Code...' : 'Send Verification Code'}
                        </button>
                    </form>
                );
            case 'otp':
                return (
                     <form onSubmit={handleOtpSubmit}>
                        <p className="text-center text-gray-600 mb-6">
                            We've sent a 6-digit code to {email}. Please enter it below.
                        </p>
                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2" htmlFor="otp">Verification Code (OTP)</label>
                            <div className="flex justify-center gap-2">
                                {otp.map((data, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        name="otp"
                                        className="w-12 h-14 text-center text-2xl border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-secondary"
                                        maxLength={1}
                                        value={data}
                                        onChange={(e) => handleOtpChange(e, index)}
                                        onKeyDown={(e) => handleOtpKeyDown(e, index)}
                                        onFocus={e => e.target.select()}
                                    />
                                ))}
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={loading || otp.join('').length !== 6}
                            className="w-full bg-green-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-green-secondary transition disabled:bg-gray-400"
                        >
                            {loading ? 'Verifying...' : 'Verify Code'}
                        </button>
                    </form>
                );
            case 'reset':
                return (
                     <form onSubmit={handleResetSubmit}>
                        <p className="text-center text-gray-600 mb-6">
                            Create a new password for your account.
                        </p>
                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2" htmlFor="new-password">New Password</label>
                            <input
                                type="password"
                                id="new-password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg"
                                required
                            />
                        </div>
                         <div className="mb-6">
                            <label className="block text-gray-700 font-bold mb-2" htmlFor="confirm-password">Confirm New Password</label>
                            <input
                                type="password"
                                id="confirm-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg"
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-green-secondary transition disabled:bg-gray-400"
                        >
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                );
             case 'success':
                return (
                    <div className="text-center">
                        <div className="text-5xl mb-4">✅</div>
                        <p className="text-xl text-green-800">
                            Your password has been reset successfully! Redirecting you to the login page...
                        </p>
                    </div>
                );
        }
    };

    return (
        <div className="flex justify-center items-center py-12">
            <Card className="w-full max-w-md">
                <h2 className="text-3xl font-bold text-center text-gray-dark mb-6">Reset Your Password</h2>
                {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-center">{error}</p>}
                
                {renderStep()}
                
                {step !== 'success' && (
                     <p className="text-center mt-6">
                        Remember your password? <Link to="/login" className="text-green-primary hover:underline">Login</Link>
                    </p>
                )}
            </Card>
        </div>
    );
};

export default ForgotPasswordPage;
