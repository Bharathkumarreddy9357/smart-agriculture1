import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Heart, ShieldCheck } from 'lucide-react';
import { useFavorites } from '../context/FavoriteContext';

const EquipmentCard = ({ equipment }) => {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const fav = isFavorite(equipment._id);

  const toggleFav = (e) => {
    e.preventDefault();
    if (fav) {
      removeFavorite(equipment._id);
    } else {
      addFavorite(equipment._id);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition duration-300 flex flex-col group relative">
      {/* Favorite Button */}
      <button
        onClick={toggleFav}
        className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/90 backdrop-blur-sm border border-gray-100 hover:bg-white text-gray-400 hover:text-red-500 transition duration-150"
      >
        <Heart className={`h-5 w-5 ${fav ? 'fill-red-500 text-red-500' : ''}`} />
      </button>

      {/* Image */}
      <div className="h-48 overflow-hidden bg-gray-50 relative">
        <img
          src={equipment.images[0] || 'https://images.unsplash.com/photo-1592919505780-303950717480?auto=format&fit=crop&w=600&q=80'}
          alt={equipment.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <span className="absolute bottom-4 left-4 bg-agri-600 text-white text-xs font-bold px-3 py-1 rounded-full">
          {equipment.category}
        </span>
      </div>

      {/* Details */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-extrabold text-lg text-agri-950 group-hover:text-agri-600 transition truncate">
              {equipment.name}
            </h3>
            {equipment.rating > 0 ? (
              <span className="flex items-center text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full mt-1">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500 mr-1" />
                {equipment.rating}
              </span>
            ) : (
              <span className="text-xs font-bold text-gray-500 bg-gray-50 px-2.5 py-0.5 rounded-full mt-1">
                New
              </span>
            )}
          </div>
          
          <p className="text-xs text-gray-500 mb-4">{equipment.brand} • {equipment.model}</p>

          <div className="space-y-2 mb-6">
            <div className="flex items-center text-xs text-gray-600">
              <MapPin className="h-4 w-4 text-agri-500 mr-2 shrink-0" />
              <span className="truncate">{equipment.location}</span>
            </div>
            
            {equipment.distance !== null && equipment.distance !== undefined && (
              <p className="text-xs text-agri-700 font-semibold bg-agri-50 py-1 px-3 rounded-lg inline-block">
                📍 {equipment.distance} km away from farm
              </p>
            )}
          </div>
        </div>

        <div>
          <hr className="border-gray-100 my-4" />
          <div className="flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-400">Rental Price</p>
              <p className="text-lg font-extrabold text-agri-900 font-outfit">
                ₹{equipment.pricePerHour} <span className="text-xs text-gray-500 font-normal">/ hr</span>
              </p>
            </div>
            <Link
              to={`/equipment/${equipment._id}`}
              className="bg-agri-50 hover:bg-agri-600 hover:text-white text-agri-700 font-bold px-4 py-2 rounded-xl text-sm transition duration-150"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquipmentCard;
