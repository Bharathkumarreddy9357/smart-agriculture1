import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useFavorites } from '../context/FavoriteContext';
import { useAuth } from '../context/AuthContext';
import EquipmentCard from '../components/EquipmentCard';
import { Heart, Loader, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

const FavoritesPage = () => {
  const { favorites } = useFavorites();
  const { farmerProfile } = useAuth();
  
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, [favorites, farmerProfile]);

  const fetchFavorites = async () => {
    if (favorites.length === 0) {
      setEquipmentList([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Loop over favorite IDs and fetch each
      const list = [];
      const params = {};
      if (farmerProfile?.coordinates) {
        params.longitude = farmerProfile.coordinates[0];
        params.latitude = farmerProfile.coordinates[1];
      }

      for (const id of favorites) {
        try {
          const res = await api.get(`/equipment/${id}`, { params });
          if (res.data.success) {
            list.push(res.data.data);
          }
        } catch (err) {
          console.error(`Failed to fetch favorite ID ${id}:`, err);
        }
      }
      setEquipmentList(list);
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

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">My Saved Equipment</h1>
        <p className="text-sm text-gray-500 mt-1">Book or review your bookmarked farming machinery fleet.</p>
      </div>

      {equipmentList.length === 0 ? (
        <div className="bg-white p-16 rounded-[2.5rem] border border-gray-100 text-center shadow-sm flex flex-col items-center">
          <Heart className="h-10 w-10 text-gray-300 mb-4" />
          <h3 className="font-bold text-gray-900">No saved machinery yet</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm">Tap the heart button on equipment cards to bookmark them here.</p>
          <Link
            to="/equipment"
            className="mt-6 bg-agri-600 hover:bg-agri-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md transition"
          >
            Explore Listings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {equipmentList.map((eq) => (
            <EquipmentCard key={eq._id} equipment={eq} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
