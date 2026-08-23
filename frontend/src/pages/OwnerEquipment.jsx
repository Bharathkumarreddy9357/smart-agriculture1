import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PlusSquare, Edit, Trash, Star, Loader, Settings } from 'lucide-react';

const OwnerEquipment = () => {
  const { user } = useAuth();
  
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchOwnerEquipment();
  }, []);

  const fetchOwnerEquipment = async () => {
    setLoading(true);
    try {
      const res = await api.get('/equipment');
      if (res.data.success) {
        // Filter in frontend for owned items
        const owned = res.data.data.filter((e) => e.ownerId?._id === user.id || e.ownerId === user.id);
        setEquipmentList(owned);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this equipment listing?')) {
      return;
    }

    try {
      const res = await api.delete(`/equipment/${id}`);
      if (res.data.success) {
        setMessage('Equipment listing deleted successfully.');
        setEquipmentList((prev) => prev.filter((e) => e._id !== id));
      }
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Failed to delete listing.');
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
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">My Fleet Equipment</h1>
          <p className="text-sm text-gray-500 mt-1">Manage listings, edit rental rates, and track availability.</p>
        </div>
        <Link
          to="/owner/equipment/add"
          className="bg-agri-600 hover:bg-agri-700 text-white font-extrabold px-6 py-3 rounded-2xl flex items-center space-x-2 shadow-md transition"
        >
          <PlusSquare className="h-5 w-5" />
          <span>Add Equipment</span>
        </Link>
      </div>

      {message && (
        <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl text-sm">
          {message}
        </div>
      )}

      {equipmentList.length === 0 ? (
        <div className="bg-white p-16 rounded-[2.5rem] border border-gray-100 text-center shadow-sm flex flex-col items-center">
          <Settings className="h-10 w-10 text-gray-300 mb-4" />
          <h3 className="font-bold text-gray-900">Your fleet is empty</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-sm">List your first tractor or harvester to start earning.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {equipmentList.map((eq) => (
            <div
              key={eq._id}
              className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className="h-44 overflow-hidden bg-gray-50 relative">
                <img
                  src={eq.images[0] || 'https://images.unsplash.com/photo-1592919505780-303950717480?auto=format&fit=crop&w=600&q=80'}
                  alt={eq.name}
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-4 left-4 bg-earth-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {eq.category}
                </span>
                <span className={`absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full text-white ${
                  eq.availabilityStatus === 'available' ? 'bg-green-600' : 'bg-amber-600'
                }`}>
                  {eq.availabilityStatus}
                </span>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-base text-gray-900">{eq.name}</h3>
                    <p className="text-xs text-gray-400">{eq.brand} • {eq.model}</p>
                  </div>
                  {eq.rating > 0 && (
                    <span className="flex items-center text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500 mr-1" />
                      {eq.rating}
                    </span>
                  )}
                </div>

                <div className="flex justify-between text-xs text-gray-600 bg-gray-50 p-3 rounded-xl">
                  <span>Price: ₹{eq.pricePerHour}/hr</span>
                  <span>Daily: ₹{eq.pricePerDay}/day</span>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <div className="flex space-x-2">
                    <Link
                      to={`/owner/equipment/edit/${eq._id}`}
                      className="p-2 text-gray-400 hover:text-agri-600 bg-gray-50 hover:bg-agri-50 rounded-xl transition"
                    >
                      <Edit className="h-4.5 w-4.5" />
                    </Link>
                    <button
                      onClick={() => handleDelete(eq._id)}
                      className="p-2 text-gray-400 hover:text-red-600 bg-gray-50 hover:bg-red-50 rounded-xl transition"
                    >
                      <Trash className="h-4.5 w-4.5" />
                    </button>
                  </div>
                  <span className="text-[10px] text-gray-400">Total Bookings: {eq.totalBookings || 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OwnerEquipment;
