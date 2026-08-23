import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import EquipmentCard from '../components/EquipmentCard';
import { Search, SlidersHorizontal, Loader, ArrowLeft, ArrowRight } from 'lucide-react';

const EquipmentExplore = () => {
  const { farmerProfile } = useAuth();
  
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [crop, setCrop] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [maxDistance, setMaxDistance] = useState('');
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEquipment();
    }, 500);

    return () => clearTimeout(timer);
  }, [search, category, crop, minPrice, maxPrice, maxDistance, page]);

  const fetchEquipment = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 6,
        search: search || undefined,
        category: category || undefined,
        crop: crop || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        maxDistance: maxDistance || undefined,
      };

      // If user is a logged-in farmer with coordinates, inject them to enable distance sorting
      if (farmerProfile?.coordinates && farmerProfile.coordinates.length === 2) {
        params.longitude = farmerProfile.coordinates[0];
        params.latitude = farmerProfile.coordinates[1];
      }

      const res = await api.get('/equipment', { params });
      if (res.data.success) {
        setEquipmentList(res.data.data);
        setTotalPages(res.data.pagination?.pages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setCrop('');
    setMinPrice('');
    setMaxPrice('');
    setMaxDistance('');
    setPage(1);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Explore Agricultural Equipment</h1>
        <p className="text-sm text-gray-500 mt-1">Book tractors, harvesters, seeders, and more near your farm.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Side: Filter Panel */}
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm h-fit space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-gray-100">
            <h3 className="font-bold text-gray-900 flex items-center space-x-1.5">
              <SlidersHorizontal className="h-4.5 w-4.5 text-agri-600" />
              <span>Filters</span>
            </h3>
            <button
              onClick={handleClearFilters}
              className="text-xs text-gray-400 hover:text-agri-600 font-semibold"
            >
              Clear All
            </button>
          </div>

          <div className="space-y-4">
            {/* Category selection */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none focus:border-agri-500"
              >
                <option value="">All Categories</option>
                <option value="Tractor">Tractor</option>
                <option value="Combine Harvester">Combine Harvester</option>
                <option value="Paddy Transplanter">Paddy Transplanter</option>
                <option value="Rotavator">Rotavator</option>
                <option value="Excavator">Excavator</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Crop selection */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Crop Compatibility</label>
              <input
                type="text"
                value={crop}
                onChange={(e) => { setCrop(e.target.value); setPage(1); }}
                placeholder="e.g. Paddy"
                className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none focus:border-agri-500"
              />
            </div>

            {/* Price hourly range */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Price Limit (₹/hr)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                  className="px-3 py-2 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none focus:border-agri-500"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                  className="px-3 py-2 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none focus:border-agri-500"
                />
              </div>
            </div>

            {/* Distance filter */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Max Distance (km)</label>
              <input
                type="number"
                value={maxDistance}
                onChange={(e) => { setMaxDistance(e.target.value); setPage(1); }}
                placeholder="e.g. 30"
                className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none focus:border-agri-500"
              />
            </div>
          </div>
        </div>

        {/* Right Side: Search and Listings grid */}
        <div className="lg:col-span-3 space-y-6">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search equipment by name, brand, model..."
              className="pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl w-full text-sm shadow-sm focus:outline-none focus:border-agri-500 focus:ring-1 focus:ring-agri-500"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-24 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm">
              <Loader className="h-8 w-8 text-agri-600 animate-spin" />
            </div>
          ) : equipmentList.length === 0 ? (
            <div className="bg-white p-16 rounded-[2.5rem] border border-gray-100 text-center shadow-sm flex flex-col items-center">
              <Search className="h-10 w-10 text-gray-300 mb-4" />
              <h3 className="font-bold text-gray-900">No machinery found</h3>
              <p className="text-xs text-gray-400 mt-1 max-w-sm">
                Try widening your distance limit or modifying search keywords.
              </p>
              <button
                onClick={handleClearFilters}
                className="mt-6 bg-agri-50 hover:bg-agri-100 text-agri-700 font-extrabold text-xs px-4 py-2 rounded-xl transition"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Equipment Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {equipmentList.map((eq) => (
                  <EquipmentCard key={eq._id} equipment={eq} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="flex items-center space-x-1.5 text-xs font-bold text-gray-600 hover:text-agri-600 disabled:opacity-40"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </button>
                  <span className="text-xs text-gray-500 font-medium">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="flex items-center space-x-1.5 text-xs font-bold text-gray-600 hover:text-agri-600 disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EquipmentExplore;
