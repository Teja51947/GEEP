import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import { UserRole } from '../types';

const SignupPage: React.FC = () => {
  const { user, signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.Student);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.toLowerCase().endsWith('@cutmap.ac.in')) {
      setError('Please use your official Centurion University email (@cutmap.ac.in).');
      return;
    }

    setLoading(true);
    const success = await signup(name, email, role, password);
    setLoading(false);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Signup failed. The email may already be taken or is invalid.');
    }
  };

  return (
    <div className="flex justify-center items-center py-12">
      <Card className="w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-gray-dark mb-6">Join GreenVerse</h2>
        {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 font-bold mb-2" htmlFor="name">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-secondary"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 font-bold mb-2" htmlFor="email">
              University Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-secondary"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Must be a valid @cutmap.ac.in email address.</p>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 font-bold mb-2" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-secondary"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 font-bold mb-2">I am a...</label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input type="radio" name="role" value={UserRole.Student} checked={role === UserRole.Student} onChange={() => setRole(UserRole.Student)} className="form-radio text-green-primary focus:ring-green-secondary"/>
                <span className="ml-2">Student</span>
              </label>
              <label className="flex items-center">
                <input type="radio" name="role" value={UserRole.Teacher} checked={role === UserRole.Teacher} onChange={() => setRole(UserRole.Teacher)} className="form-radio text-green-primary focus:ring-green-secondary"/>
                <span className="ml-2">Teacher</span>
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-green-secondary transition disabled:bg-gray-400"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        <p className="text-center mt-6">
          Already have an account? <Link to="/login" className="text-green-primary hover:underline">Login</Link>
        </p>
      </Card>
    </div>
  );
};

export default SignupPage;
