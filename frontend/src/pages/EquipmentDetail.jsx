import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Star, MapPin, Fuel, ShieldAlert, Award, Calendar, Loader, ArrowRight } from 'lucide-react';

const EquipmentDetail = () => {
  const { id } = useParams();
  const { farmerProfile } = useAuth();
  
  const [equipment, setEquipment] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDetailData();
  }, [id, farmerProfile]);

  const fetchDetailData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (farmerProfile?.coordinates) {
        params.longitude = farmerProfile.coordinates[0];
        params.latitude = farmerProfile.coordinates[1];
      }

      // Fetch equipment details
      const eqRes = await api.get(`/equipment/${id}`, { params });
      if (eqRes.data.success) {
        setEquipment(eqRes.data.data);
      }

      // Fetch reviews
      const reviewRes = await api.get(`/reviews/${id}`);
      if (reviewRes.data.success) {
        setReviews(reviewRes.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader className="h-8 w-8 text-agri-600 animate-spin" />
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="p-8 text-center bg-white border border-gray-100 rounded-[2.5rem] max-w-lg mx-auto mt-12 shadow-sm">
        <ShieldAlert className="h-10 w-10 text-red-500 mx-auto mb-4" />
        <h3 className="font-bold text-gray-900">Equipment not found</h3>
        <p className="text-xs text-gray-400 mt-1">The listing you are looking for has been removed or does not exist.</p>
        <Link to="/equipment" className="text-agri-600 hover:text-agri-700 text-xs font-bold inline-block mt-4">
          Return to search listings
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Back button */}
      <div>
        <Link to="/equipment" className="text-xs font-bold text-gray-500 hover:text-agri-600">
          ← Back to Search
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Photos & Specs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Photo Card */}
          <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm">
            <div className="h-96 w-full bg-gray-50 relative">
              <img
                src={equipment.images?.[0] || 'https://images.unsplash.com/photo-1592919505780-303950717480?auto=format&fit=crop&w=800&q=80'}
                alt={equipment.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-8 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="bg-agri-100 text-agri-800 text-xs font-bold px-3 py-1 rounded-full">
                    {equipment.category}
                  </span>
                  <h1 className="text-3xl font-extrabold text-agri-950 font-outfit mt-2">{equipment.name}</h1>
                  <p className="text-xs text-gray-400 mt-1">{equipment.brand} • {equipment.model} ({equipment.year})</p>
                </div>
                {equipment.rating > 0 && (
                  <div className="flex items-center space-x-1.5 bg-amber-50 border border-amber-100/50 px-3.5 py-1.5 rounded-full">
                    <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                    <span className="font-extrabold text-sm text-amber-800">{equipment.rating} / 5</span>
                  </div>
                )}
              </div>

              <div className="flex items-center text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                <MapPin className="h-5 w-5 text-agri-500 mr-2 shrink-0" />
                <span>{equipment.location}</span>
                {equipment.distance !== null && (
                  <span className="ml-auto bg-agri-600 text-white font-bold text-xs px-2.5 py-1 rounded-full">
                    {equipment.distance} km away
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-bold text-gray-900 mb-2">Description</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{equipment.description || 'No description provided.'}</p>
              </div>
            </div>
          </div>

          {/* Specifications Card */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-bold text-gray-900">Technical Specifications</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-4 rounded-2xl">
                <p className="text-xs text-gray-400">Fuel Type</p>
                <p className="font-bold text-sm text-gray-800 mt-1 flex items-center gap-1">
                  <Fuel className="h-4 w-4 text-agri-500" /> {equipment.fuelType || 'Diesel'}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl">
                <p className="text-xs text-gray-400">Condition</p>
                <p className="font-bold text-sm text-gray-800 mt-1">{equipment.condition || 'Excellent'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl">
                <p className="text-xs text-gray-400">Land size limit</p>
                <p className="font-bold text-sm text-gray-800 mt-1">
                  {equipment.minimumLandSize} - {equipment.maximumLandSize} acres
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 text-sm mb-2.5">Key Features:</h4>
              <div className="flex flex-wrap gap-2">
                {equipment.features?.map((f, i) => (
                  <span key={i} className="bg-agri-50 text-agri-800 text-xs font-semibold px-3 py-1.5 rounded-lg border border-agri-100/50">
                    ✓ {f}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 text-sm mb-2.5">Supported Crops:</h4>
              <div className="flex flex-wrap gap-2">
                {equipment.supportedCrops?.map((crop, i) => (
                  <span key={i} className="bg-earth-50 text-earth-800 text-xs font-semibold px-3 py-1.5 rounded-lg border border-earth-100/50">
                    🌾 {crop}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Reviews List */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-bold text-gray-900">Farmer Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No reviews posted for this equipment yet.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {reviews.map((r) => (
                  <div key={r._id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <div className="bg-agri-100 text-agri-700 h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs uppercase">
                          {r.farmerId?.name?.charAt(0)}
                        </div>
                        <h4 className="font-bold text-sm text-gray-800">{r.farmerId?.name}</h4>
                      </div>
                      <span className="flex items-center text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500 mr-1" />
                        {r.rating}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{r.reviewText}</p>
                    <p className="text-[10px] text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Price checkout card */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6 sticky top-24">
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Rental Price</p>
              <div className="mt-2 space-y-2">
                <p className="text-3xl font-extrabold text-agri-950 font-outfit">
                  ₹{equipment.pricePerHour} <span className="text-sm text-gray-500 font-normal">/ hour</span>
                </p>
                <p className="text-sm font-semibold text-gray-600">
                  Or <span className="text-agri-600 font-bold">₹{equipment.pricePerDay}</span> / calendar day
                </p>
              </div>
            </div>

            <div className="bg-agri-50/50 p-4 rounded-2xl border border-agri-100/50 space-y-2">
              <p className="text-xs text-agri-900 font-semibold">Service Area Radius: {equipment.serviceRadius || 50} km</p>
              <p className="text-[11px] text-gray-500">
                Equipment delivers directly to your farm. Ensure farm coordinates are correct in your profile.
              </p>
            </div>

            <div className="space-y-3">
              <Link
                to={`/book/${equipment._id}`}
                className="w-full bg-agri-600 hover:bg-agri-700 text-white font-extrabold py-4 rounded-2xl shadow-xl shadow-agri-100 flex items-center justify-center space-x-2 transition duration-200"
              >
                <span>Book This Equipment</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquipmentDetail;
