import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Sprout, ShieldAlert, Check } from 'lucide-react';

const FarmProfile = () => {
  const { farmerProfile, updateFarmer } = useAuth();
  
  const [farmName, setFarmName] = useState('');
  const [landSize, setLandSize] = useState(0);
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState('[80.00, 13.15]');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [preferredCrops, setPreferredCrops] = useState('');
  const [soilType, setSoilType] = useState('Alluvial');
  const [irrigationType, setIrrigationType] = useState('Borewell');
  const [farmDescription, setFarmDescription] = useState('');

  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(true);

  useEffect(() => {
    if (farmerProfile) {
      setFarmName(farmerProfile.farmName || '');
      setLandSize(farmerProfile.landSize || 0);
      setLocation(farmerProfile.location || '');
      if (farmerProfile.coordinates) {
        setCoordinates(JSON.stringify(farmerProfile.coordinates));
      }
      setDistrict(farmerProfile.district || '');
      setState(farmerProfile.state || '');
      setPreferredCrops(farmerProfile.preferredCrops?.join(', ') || '');
      setSoilType(farmerProfile.soilType || 'Alluvial');
      setIrrigationType(farmerProfile.irrigationType || 'Borewell');
      setFarmDescription(farmerProfile.farmDescription || '');
    }
  }, [farmerProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    let parsedCoords = [80.00, 13.15];
    try {
      parsedCoords = JSON.parse(coordinates);
      if (!Array.isArray(parsedCoords) || parsedCoords.length !== 2) {
        throw new Error();
      }
    } catch {
      setMessage('Coordinates must be a JSON array: [longitude, latitude]');
      setIsSuccess(false);
      return;
    }

    const result = await updateFarmer({
      farmName,
      landSize: parseFloat(landSize),
      landUnit: 'acres',
      location,
      coordinates: parsedCoords,
      district,
      state,
      preferredCrops,
      soilType,
      irrigationType,
      farmDescription
    });

    if (result.success) {
      setMessage('Farm profile updated successfully!');
      setIsSuccess(true);
    } else {
      setMessage(result.message);
      setIsSuccess(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">My Farm Profile</h1>
        <p className="text-sm text-gray-500 mt-1">Specify farm attributes to match suitable recommendations.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl flex items-center space-x-2 text-sm border ${
          isSuccess
            ? 'bg-green-50 border-green-100 text-green-700'
            : 'bg-red-50 border-red-100 text-red-700'
        }`}>
          {isSuccess ? <Check className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Farm / Property Name
            </label>
            <input
              type="text"
              required
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
              placeholder="e.g. Kumar Organic Farms"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Land Size (acres)
            </label>
            <input
              type="number"
              step="0.1"
              required
              value={landSize}
              onChange={(e) => setLandSize(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
              placeholder="e.g. 5"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Location Address
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
              placeholder="e.g. Tiruvallur, Tamil Nadu"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 flex justify-between">
              <span>Farm GPS Coordinates</span>
              <span className="text-[10px] text-gray-400 lowercase normal-case">[longitude, latitude]</span>
            </label>
            <input
              type="text"
              required
              value={coordinates}
              onChange={(e) => setCoordinates(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
              placeholder="[80.00, 13.15]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              District
            </label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
              placeholder="e.g. Tiruvallur"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              State
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
              placeholder="e.g. Tamil Nadu"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Preferred Crops (comma separated)
            </label>
            <input
              type="text"
              value={preferredCrops}
              onChange={(e) => setPreferredCrops(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
              placeholder="e.g. Paddy, Sugarcane"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Soil Type
            </label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
            >
              <option value="Alluvial">Alluvial</option>
              <option value="Black">Black Clay</option>
              <option value="Red">Red Soil</option>
              <option value="Sandy">Sandy Soil</option>
              <option value="Laterite">Laterite</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
              Irrigation Type
            </label>
            <select
              value={irrigationType}
              onChange={(e) => setIrrigationType(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
            >
              <option value="Borewell">Borewell</option>
              <option value="Canal">River Canal</option>
              <option value="Drip">Drip Irrigation</option>
              <option value="Rainfed">Rainfed</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            Farm Description / Notes
          </label>
          <textarea
            value={farmDescription}
            onChange={(e) => setFarmDescription(e.target.value)}
            rows={3}
            className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
            placeholder="Add details about soil slope, irrigation access..."
          />
        </div>

        <button
          type="submit"
          className="bg-agri-600 hover:bg-agri-700 text-white font-extrabold px-8 py-3 rounded-2xl shadow-lg transition"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
};

export default FarmProfile;
