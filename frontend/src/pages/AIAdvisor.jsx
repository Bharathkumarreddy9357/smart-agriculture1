import React, { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Brain, Calendar, ShieldCheck, CheckCircle2, ChevronRight, Loader, Star } from 'lucide-react';

const AIAdvisor = () => {
  const { farmerProfile } = useAuth();
  
  const [crop, setCrop] = useState(farmerProfile?.preferredCrops?.[0] || 'Paddy');
  const [landSize, setLandSize] = useState(farmerProfile?.landSize || 5);
  const [location, setLocation] = useState(farmerProfile?.location || 'Tiruvallur Rural, Tamil Nadu');
  const [date, setDate] = useState('2026-08-15');
  const [category, setCategory] = useState('');
  
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleAdvisorSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setHasSearched(true);

    try {
      // Find latitude/longitude from farmer profile coordinates
      const coords = farmerProfile?.coordinates || [80.00, 13.15];
      const res = await api.post('/recommendations', {
        crop,
        landSize: parseFloat(landSize),
        latitude: coords[1],
        longitude: coords[0],
        date,
        category: category || undefined
      });

      if (res.data.success) {
        setRecommendations(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit flex items-center gap-2">
          <Brain className="h-8 w-8 text-agri-600" />
          <span>AI Equipment Advisor</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Provide your crop requirements and let our scoring engine evaluate compatibility.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Input parameters Form */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm h-fit">
          <h3 className="font-bold text-gray-900 mb-6">Farming Parameters</h3>
          <form onSubmit={handleAdvisorSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                What crop are you growing?
              </label>
              <input
                type="text"
                required
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                placeholder="e.g. Paddy, Sugarcane"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                How many acres of land?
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
                Farm Location Address
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                placeholder="e.g. Tiruvallur Rural"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                When do you need the equipment?
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-3.5 h-4 w-4 text-gray-400" />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="pl-12 pr-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Equipment Category Filter (Optional)
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none focus:border-agri-500"
              >
                <option value="">All Categories</option>
                <option value="Tractor">Tractor</option>
                <option value="Combine Harvester">Combine Harvester</option>
                <option value="Paddy Transplanter">Paddy Transplanter</option>
                <option value="Rotavator">Rotavator</option>
                <option value="Excavator">Excavator</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-agri-600 hover:bg-agri-700 text-white font-extrabold py-3.5 rounded-2xl shadow-lg transition duration-150 flex items-center justify-center space-x-2 mt-6"
            >
              {loading ? (
                <Loader className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Brain className="h-5 w-5" />
                  <span>Get AI Matches</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: Recommendations Grid list */}
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm">
              <Loader className="h-10 w-10 text-agri-600 animate-spin" />
              <p className="text-sm text-gray-500 mt-4 font-semibold">Running rule compatibility scorer...</p>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="bg-white p-12 rounded-[2.5rem] border border-gray-100 text-center shadow-sm flex flex-col items-center justify-center">
              <Brain className="h-12 w-12 text-gray-300 mb-4" />
              <h3 className="font-bold text-gray-900">
                {hasSearched ? 'No matching equipment found' : 'Ready for AI Recommendations'}
              </h3>
              <p className="text-xs text-gray-400 mt-1 max-w-sm">
                {hasSearched
                  ? 'Try modifying your distance, land size, or category filter to find listings.'
                  : 'Fill out the form on the left and submit to view ranked listings calculated out of 100.'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <h3 className="font-bold text-gray-900">AI Recommended Equipment</h3>
              <div className="space-y-6">
                {recommendations.map((rec, index) => {
                  const eq = rec.equipment;
                  const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🚜';
                  return (
                    <div
                      key={eq._id}
                      className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition duration-200 flex flex-col md:flex-row justify-between items-start md:items-center relative"
                    >
                      <div className="space-y-4 flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl">{medal}</span>
                          <h4 className="font-extrabold text-lg text-agri-950">{eq.name}</h4>
                          <span className="bg-agri-50 text-agri-700 text-xs font-bold px-3 py-1 rounded-full border border-agri-100/50">
                            {rec.recommendationScore}% Match
                          </span>
                        </div>

                        {/* Why recommended */}
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Reasoning Match Details:</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1">
                            {rec.reasons.map((r, i) => (
                              <div key={i} className="flex items-center text-xs text-gray-600">
                                <CheckCircle2 className="h-4 w-4 text-agri-600 mr-2 shrink-0" />
                                <span>{r}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Breakdown info */}
                        <div className="text-[10px] text-gray-400 bg-gray-50 p-3 rounded-xl flex flex-wrap gap-x-4 gap-y-1">
                          <span>🌾 Crop Match: {rec.breakdown.cropCompatibility}/25</span>
                          <span>📐 Size Capacity: {rec.breakdown.landSizeCompatibility}/20</span>
                          <span>📍 Distance: {rec.breakdown.distanceScore}/20</span>
                          <span>📅 Availability: {rec.breakdown.availabilityScore}/15</span>
                          <span>⭐ Rating: {rec.breakdown.ratingScore}/10</span>
                          <span>₹ Price Score: {rec.breakdown.priceScore}/10</span>
                        </div>
                      </div>

                      <div className="mt-6 md:mt-0 md:ml-8 flex flex-col items-start md:items-end justify-between self-stretch shrink-0">
                        <div>
                          <p className="text-xs text-gray-400">Hourly Rate</p>
                          <p className="text-xl font-extrabold text-agri-950 font-outfit">₹{eq.pricePerHour}/hr</p>
                        </div>
                        <div className="flex space-x-2 mt-4 md:mt-0">
                          <Link
                            to={`/equipment/${eq._id}`}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs px-4 py-2.5 rounded-xl transition"
                          >
                            Details
                          </Link>
                          <Link
                            to={`/book/${eq._id}?startDate=${date}&startTime=08:00&endDate=${date}&endTime=18:00&cropType=${crop}&landSize=${landSize}`}
                            className="bg-agri-600 hover:bg-agri-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md transition"
                          >
                            Book Now
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAdvisor;
