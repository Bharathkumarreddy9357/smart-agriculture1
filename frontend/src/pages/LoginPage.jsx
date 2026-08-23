import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, Mail, Lock, AlertCircle, RefreshCw } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.success) {
      // Fetch me and determine redirect
      // For simplicity, let's read the role from the stored token or user object.
      // The context update will trigger redirection or reload, but we can navigate manually here:
      const token = localStorage.getItem('gpcu_token');
      if (token) {
        // Quick decode or read from response user role
        // For security we use context state
        // Let's decode or simply fetch user object
        try {
          const authMe = await login(email, password); // Context API handles state
          // To be safe, wait a split second for state to update, or trigger manual routing based on API response data
          // Actually, our login function returns result. We can get user from AuthContext or api response
        } catch {}
      }
      navigate('/dashboard'); // fall through, AuthRoute will auto-route to proper dashboard or we handle it in Router
    } else {
      setErrorMsg(result.message);
    }
  };

  // Demo Login Helper
  const triggerQuickLogin = async (roleEmail) => {
    setErrorMsg('');
    setIsSubmitting(true);
    setEmail(roleEmail);
    setPassword('Password123!');
    const result = await login(roleEmail, 'Password123!');
    setIsSubmitting(false);
    if (result.success) {
      if (roleEmail.includes('admin')) {
        navigate('/admin/dashboard');
      } else if (roleEmail.includes('owner')) {
        navigate('/owner/dashboard');
      } else {
        navigate('/dashboard');
      }
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-agri-50/50 via-white to-earth-50/30">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-[2.5rem] border border-agri-100 shadow-xl">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-agri-600 rounded-2xl flex items-center justify-center text-white">
            <Sprout className="h-6 w-6" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-agri-950 font-outfit">Sign In to FarmEase</h2>
          <p className="mt-2 text-sm text-gray-500">
            Or{' '}
            <Link to="/register" className="font-semibold text-agri-600 hover:text-agri-700">
              create a new account
            </Link>
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-start space-x-2 text-sm">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-12 pr-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-12 pr-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-agri-600 hover:bg-agri-700 text-white font-extrabold py-3.5 rounded-2xl shadow-lg transition duration-150 flex items-center justify-center space-x-2"
          >
            {isSubmitting ? (
              <RefreshCw className="h-5 w-5 animate-spin" />
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
