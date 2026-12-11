import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Sprout, ShieldAlert, Check, Pencil } from 'lucide-react';

const FarmProfile = () => {
  const { farmerProfile, user, updateFarmer, updateUserProfile } = useAuth();

  // ── Personal info ──────────────────────────────────────────────────────
  const [name,         setName]         = useState('');
  const [phone,        setPhone]        = useState('');
  const [nameMsg,      setNameMsg]      = useState('');
  const [nameSuccess,  setNameSuccess]  = useState(true);
  const [savingName,   setSavingName]   = useState(false);

  // ── Farm profile ───────────────────────────────────────────────────────
  const [farmName,       setFarmName]       = useState('');
  const [landSize,       setLandSize]       = useState(0);
  const [location,       setLocation]       = useState('');
  const [coordinates,    setCoordinates]    = useState('[80.00, 13.15]');
  const [district,       setDistrict]       = useState('');
  const [state,          setState]          = useState('');
  const [preferredCrops, setPreferredCrops] = useState('');
  const [soilType,       setSoilType]       = useState('Alluvial');
  const [irrigationType, setIrrigationType] = useState('Borewell');
  const [farmDescription,setFarmDescription]= useState('');
  const [farmMsg,        setFarmMsg]        = useState('');
  const [farmSuccess,    setFarmSuccess]    = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name  || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (farmerProfile) {
      setFarmName(farmerProfile.farmName || '');
      setLandSize(farmerProfile.landSize || 0);
      setLocation(farmerProfile.location || '');
      if (farmerProfile.coordinates) setCoordinates(JSON.stringify(farmerProfile.coordinates));
      setDistrict(farmerProfile.district  || '');
      setState(farmerProfile.state        || '');
      setPreferredCrops(farmerProfile.preferredCrops?.join(', ') || '');
      setSoilType(farmerProfile.soilType           || 'Alluvial');
      setIrrigationType(farmerProfile.irrigationType || 'Borewell');
      setFarmDescription(farmerProfile.farmDescription || '');
    }
  }, [farmerProfile]);

  const handleNameSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setNameMsg('Name cannot be empty'); setNameSuccess(false); return; }
    setSavingName(true);
    setNameMsg('');
    const result = await updateUserProfile({ name: name.trim(), phone });
    setSavingName(false);
    if (result.success) {
      setNameMsg('Personal details updated successfully!');
      setNameSuccess(true);
    } else {
      setNameMsg(result.message);
      setNameSuccess(false);
    }
    setTimeout(() => setNameMsg(''), 4000);
  };

  const handleFarmSubmit = async (e) => {
    e.preventDefault();
    setFarmMsg('');
    let parsedCoords = [80.00, 13.15];
    try {
      parsedCoords = JSON.parse(coordinates);
      if (!Array.isArray(parsedCoords) || parsedCoords.length !== 2) throw new Error();
    } catch {
      setFarmMsg('Coordinates must be a JSON array: [longitude, latitude]');
      setFarmSuccess(false);
      return;
    }
    const result = await updateFarmer({
      farmName, landSize: parseFloat(landSize), landUnit: 'acres',
      location, coordinates: parsedCoords, district, state,
      preferredCrops, soilType, irrigationType, farmDescription
    });
    if (result.success) {
      setFarmMsg('Farm profile updated successfully!');
      setFarmSuccess(true);
    } else {
      setFarmMsg(result.message);
      setFarmSuccess(false);
    }
    setTimeout(() => setFarmMsg(''), 4000);
  };

  const alertClass = (ok) => ok
    ? 'bg-green-50 border-green-100 text-green-700'
    : 'bg-red-50 border-red-100 text-red-700';

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">My Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your personal details and farm attributes.</p>
      </div>

      {/* ── Personal Details card ───────────────────────────────────── */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="bg-agri-100 h-10 w-10 rounded-2xl flex items-center justify-center">
            <User className="h-5 w-5 text-agri-600" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Personal Details</h2>
            <p className="text-xs text-gray-500">Edit your name and phone number</p>
          </div>
        </div>

        {nameMsg && (
          <div className={`p-4 rounded-2xl flex items-center gap-2 text-sm border ${alertClass(nameSuccess)}`}>
            {nameSuccess ? <Check className="h-5 w-5 shrink-0" /> : <ShieldAlert className="h-5 w-5 shrink-0" />}
            <span>{nameMsg}</span>
          </div>
        )}

        <form onSubmit={handleNameSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
                placeholder="10-digit mobile number"
              />
            </div>

            {/* Email — read only */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Email Address <span className="text-gray-400 normal-case font-normal">(cannot change)</span>
              </label>
              <input
                type="email"
                value={user?.email || ''}
                readOnly
                className="px-4 py-3 border border-gray-100 rounded-2xl w-full text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
              />
            </div>

            {/* Role — read only */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Account Role
              </label>
              <input
                type="text"
                value={user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : ''}
                readOnly
                className="px-4 py-3 border border-gray-100 rounded-2xl w-full text-sm bg-gray-50 text-gray-400 cursor-not-allowed capitalize"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingName}
            className="bg-agri-600 hover:bg-agri-700 disabled:bg-gray-300 text-white font-extrabold px-8 py-3 rounded-2xl shadow-lg transition"
          >
            {savingName ? 'Saving...' : 'Save Personal Details'}
          </button>
        </form>
      </div>

      {/* ── Farm Profile card ───────────────────────────────────────── */}
      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="bg-agri-100 h-10 w-10 rounded-2xl flex items-center justify-center">
            <Sprout className="h-5 w-5 text-agri-600" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Farm Details</h2>
            <p className="text-xs text-gray-500">Specify farm attributes to match suitable recommendations</p>
          </div>
        </div>

        {farmMsg && (
          <div className={`p-4 rounded-2xl flex items-center gap-2 text-sm border ${alertClass(farmSuccess)}`}>
            {farmSuccess ? <Check className="h-5 w-5 shrink-0" /> : <ShieldAlert className="h-5 w-5 shrink-0" />}
            <span>{farmMsg}</span>
          </div>
        )}

        <form onSubmit={handleFarmSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Farm / Property Name</label>
              <input type="text" required value={farmName} onChange={e => setFarmName(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                placeholder="e.g. Kumar Organic Farms" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Land Size (acres)</label>
              <input type="number" step="0.1" required value={landSize} onChange={e => setLandSize(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                placeholder="e.g. 5" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Location Address</label>
              <input type="text" required value={location} onChange={e => setLocation(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                placeholder="e.g. Tiruvallur, Tamil Nadu" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 flex justify-between">
                <span>GPS Coordinates</span>
                <span className="text-[10px] text-gray-400 lowercase normal-case">[longitude, latitude]</span>
              </label>
              <input type="text" required value={coordinates} onChange={e => setCoordinates(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                placeholder="[80.00, 13.15]" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">District</label>
              <input type="text" value={district} onChange={e => setDistrict(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                placeholder="e.g. Tiruvallur" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">State</label>
              <input type="text" value={state} onChange={e => setState(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                placeholder="e.g. Tamil Nadu" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Preferred Crops (comma separated)</label>
              <input type="text" value={preferredCrops} onChange={e => setPreferredCrops(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                placeholder="e.g. Paddy, Sugarcane" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Soil Type</label>
              <select value={soilType} onChange={e => setSoilType(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500">
                <option value="Alluvial">Alluvial</option>
                <option value="Black">Black Clay</option>
                <option value="Red">Red Soil</option>
                <option value="Sandy">Sandy Soil</option>
                <option value="Laterite">Laterite</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Irrigation Type</label>
              <select value={irrigationType} onChange={e => setIrrigationType(e.target.value)}
                className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500">
                <option value="Borewell">Borewell</option>
                <option value="Canal">River Canal</option>
                <option value="Drip">Drip Irrigation</option>
                <option value="Rainfed">Rainfed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Farm Description / Notes</label>
            <textarea value={farmDescription} onChange={e => setFarmDescription(e.target.value)} rows={3}
              className="px-4 py-3 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
              placeholder="Add details about soil slope, irrigation access..." />
          </div>

          <button type="submit"
            className="bg-agri-600 hover:bg-agri-700 text-white font-extrabold px-8 py-3 rounded-2xl shadow-lg transition">
            Save Farm Details
          </button>
        </form>
      </div>
    </div>
  );
};

export default FarmProfile;
