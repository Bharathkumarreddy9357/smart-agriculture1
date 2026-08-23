import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Loader, CheckCircle, XCircle, Star, Settings } from 'lucide-react';

const AdminEquipment = () => {
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchEquipment();
  }, []);

  const fetchEquipment = async () => {
    setLoading(true);
    try {
      const res = await api.get('/equipment?approvalStatus=all');
      if (res.data.success) {
        setEquipmentList(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReject = async (id, status) => {
    try {
      const res = await api.patch(`/admin/equipment/${id}/approve`, { status });
      if (res.data.success) {
        setMessage(`Equipment has been successfully ${status}`);
        setEquipmentList((prev) =>
          prev.map((eq) => (eq._id === id ? { ...eq, approvalStatus: status } : eq))
        );
      }
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Failed to update approval status');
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
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Equipment Moderation</h1>
        <p className="text-sm text-gray-500 mt-1">Approve or reject equipment listings posted by owners.</p>
      </div>

      {message && (
        <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl text-sm">
          {message}
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-6 py-4">Equipment Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Owner</th>
                <th className="px-6 py-4">Price (hr/day)</th>
                <th className="px-6 py-4">Moderation Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {equipmentList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    No equipment listings found.
                  </td>
                </tr>
              ) : (
                equipmentList.map((eq) => (
                  <tr key={eq._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-bold text-gray-950">{eq.name}</td>
                    <td className="px-6 py-4 capitalize">{eq.category}</td>
                    <td className="px-6 py-4">{eq.ownerId?.name || 'Unknown'}</td>
                    <td className="px-6 py-4 font-semibold">
                      ₹{eq.pricePerHour}/hr • ₹{eq.pricePerDay}/day
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                        eq.approvalStatus === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : eq.approvalStatus === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {eq.approvalStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        {eq.approvalStatus !== 'approved' && (
                          <button
                            onClick={() => handleApproveReject(eq._id, 'approved')}
                            className="bg-agri-600 hover:bg-agri-700 text-white font-extrabold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                          >
                            <CheckCircle relative className="h-3.5 w-3.5" /> Approve
                          </button>
                        )}
                        {eq.approvalStatus !== 'rejected' && (
                          <button
                            onClick={() => handleApproveReject(eq._id, 'rejected')}
                            className="bg-red-50 hover:bg-red-100 text-red-600 font-extrabold text-[10px] px-3 py-1.5 rounded-lg border border-red-100 flex items-center gap-1 transition"
                          >
                            <XCircle relative className="h-3.5 w-3.5" /> Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminEquipment;
