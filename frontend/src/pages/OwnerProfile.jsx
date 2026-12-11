import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Mail, MapPin, Pencil, Check, ShieldAlert, Loader } from 'lucide-react';

const OwnerProfile = () => {
  const { user, updateUserProfile } = useAuth();

  const [name,        setName]        = useState('');
  const [phone,       setPhone]       = useState('');
  const [saving,      setSaving]      = useState(false);
  const [msg,         setMsg]         = useState('');
  const [isSuccess,   setIsSuccess]   = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name  || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setMsg('Name cannot be empty'); setIsSuccess(false); return; }
    setSaving(true);
    setMsg('');
    const result = await updateUserProfile({ name: name.trim(), phone });
    setSaving(false);
    setIsSuccess(result.success);
    setMsg(result.success ? 'Profile updated successfully!' : result.message);
    if (result.success) setTimeout(() => setMsg(''), 4000);
  };

  if (!user) return null;

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">My Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your account and contact details.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">

        {/* Avatar header */}
        <div className="bg-gradient-to-r from-earth-700 to-earth-800 p-8 flex flex-col items-center gap-4">
          <div className="bg-white/20 text-white h-20 w-20 rounded-full flex items-center justify-center font-extrabold text-3xl font-outfit border-4 border-white/30 shadow-lg">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="text-center">
            <h2 className="text-xl font-extrabold text-white">{user.name}</h2>
            <span className="text-xs font-bold text-earth-200 capitalize bg-white/10 px-3 py-1 rounded-full mt-1 inline-block">
              {user.role}
            </span>
          </div>
        </div>

        {/* Edit form */}
        <div className="p-8 space-y-6">

          {msg && (
            <div className={`flex items-center gap-2 p-4 rounded-2xl text-sm border ${
              isSuccess
                ? 'bg-green-50 border-green-100 text-green-700'
                : 'bg-red-50 border-red-100 text-red-700'
            }`}>
              {isSuccess
                ? <Check className="h-5 w-5 shrink-0" />
                : <ShieldAlert className="h-5 w-5 shrink-0" />}
              <span>{msg}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Full Name
              </label>
              <div className="relative">
                <Pencil className="absolute left-4 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="pl-11 pr-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                  placeholder="Your full name"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="pl-11 pr-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                  placeholder="10-digit mobile number"
                />
              </div>
            </div>

            {/* Email — read only */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Email Address <span className="text-gray-400 normal-case font-normal">(cannot change)</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-4 w-4 text-gray-300" />
                <input
                  type="email"
                  value={user.email}
                  readOnly
                  className="pl-11 pr-4 py-3 border border-gray-100 rounded-2xl w-full text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-agri-600 hover:bg-agri-700 disabled:bg-gray-300 text-white font-extrabold px-8 py-3 rounded-2xl shadow-lg transition"
            >
              {saving ? <><Loader className="h-4 w-4 animate-spin" /> Saving...</> : <><Check className="h-4 w-4" /> Save Changes</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OwnerProfile;
