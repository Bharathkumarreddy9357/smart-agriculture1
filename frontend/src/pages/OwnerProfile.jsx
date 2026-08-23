import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Mail, MapPin } from 'lucide-react';

const OwnerProfile = () => {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="p-8 max-w-xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">My Account Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your rental contact details.</p>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6 flex flex-col items-center">
        <div className="bg-earth-100 text-earth-800 h-24 w-24 rounded-full flex items-center justify-center font-bold text-3xl font-outfit border-4 border-white shadow-md">
          {user.name.charAt(0)}
        </div>

        <div className="text-center">
          <h2 className="text-xl font-extrabold text-agri-950">{user.name}</h2>
          <p className="text-xs text-agri-600 font-bold capitalize mt-1">Role: {user.role}</p>
        </div>

        <hr className="w-full border-gray-100" />

        <div className="w-full space-y-4 text-sm text-gray-600">
          <div className="flex items-center space-x-3">
            <Mail className="h-5 w-5 text-agri-500 shrink-0" />
            <span>{user.email}</span>
          </div>

          <div className="flex items-center space-x-3">
            <Phone className="h-5 w-5 text-agri-500 shrink-0" />
            <span>{user.phone}</span>
          </div>

          <div className="flex items-center space-x-3">
            <MapPin className="h-5 w-5 text-agri-500 shrink-0" />
            <span>{user.location || 'Not Specified'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OwnerProfile;
