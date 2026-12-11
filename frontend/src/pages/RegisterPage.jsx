import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, User, Mail, Lock, Phone, MapPin, AlertCircle, RefreshCw, CheckCircle } from 'lucide-react';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('farmer');
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState('[80.00, 13.15]'); // default dummy coordinates
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    // Parse coordinates array
    let coords = [80.00, 13.15];
    try {
      if (coordinates) {
        coords = JSON.parse(coordinates);
        if (!Array.isArray(coords) || coords.length !== 2) {
          throw new Error('Coordinates must be in format [longitude, latitude]');
        }
      }
    } catch (err) {
      setErrorMsg('Invalid coordinates format. Use [longitude, latitude], e.g. [80.27, 13.08]');
      setIsSubmitting(false);
      return;
    }

    const result = await register({
      name,
      email,
      phone,
      password,
      role,
      location,
      coordinates: coords
    });

    setIsSubmitting(false);

    if (result.success) {
      setSuccessMsg('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-agri-50/50 via-white to-earth-50/30">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-[2.5rem] border border-agri-100 shadow-xl">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-agri-600 rounded-2xl flex items-center justify-center text-white">
            <Sprout className="h-6 w-6" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-agri-950 font-outfit">Create Account</h2>
          <p className="mt-2 text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-agri-600 hover:text-agri-700">
              Sign In
            </Link>
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-start space-x-2 text-sm">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl flex items-start space-x-2 text-sm">
            <CheckCircle className="h-5 w-5 shrink-0 text-green-500" />
            <span>{successMsg}</span>
          </div>
        )}

        <form className="mt-8 space-y-5" onSubmit={handleRegister}>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Select Your Role
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['farmer', 'owner', 'driver'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-3 px-2 text-xs font-bold rounded-xl border text-center transition duration-150 capitalize ${
                    role === r
                      ? 'bg-agri-600 text-white border-agri-600 shadow-md shadow-agri-100'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {r === 'owner' ? 'Equipment Owner' : r}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Full Name / Business Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-12 pr-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                  placeholder="e.g. Ramesh Kumar"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-12 pr-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="phone" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    id="phone"
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-12 pr-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                    placeholder="9999999999"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                  <input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12 pr-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                    placeholder="Min 6 characters"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="location" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Address Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
                <input
                  id="location"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="pl-12 pr-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                  placeholder="e.g. Tiruvallur, Tamil Nadu"
                />
              </div>
            </div>

            <div>
              <label htmlFor="coordinates" className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex justify-between">
                <span>Coordinates</span>
                <span className="text-[10px] text-gray-400 lowercase normal-case">[longitude, latitude]</span>
              </label>
              <input
                id="coordinates"
                type="text"
                required
                value={coordinates}
                onChange={(e) => setCoordinates(e.target.value)}
                className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                placeholder="[80.00, 13.15]"
              />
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
              <span>Register</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
