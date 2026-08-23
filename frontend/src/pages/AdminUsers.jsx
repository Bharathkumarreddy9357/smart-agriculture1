import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Loader, Users, Ban, CheckCircle } from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await api.patch(`/admin/users/${id}/toggle`);
      if (res.data.success) {
        setMessage(res.data.message);
        setUsers((prev) =>
          prev.map((u) => (u._id === id ? { ...u, isActive: !u.isActive } : u))
        );
      }
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Failed to toggle status');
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
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">User Accounts Management</h1>
        <p className="text-sm text-gray-500 mt-1">Review accounts activity, toggle block status, and verify phone numbers.</p>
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
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Account Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-bold text-gray-900">{u.name}</td>
                  <td className="px-6 py-4">{u.email}</td>
                  <td className="px-6 py-4">{u.phone}</td>
                  <td className="px-6 py-4 capitalize font-semibold">{u.role}</td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                      u.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleStatus(u._id)}
                      className={`font-bold text-xs py-1.5 px-3 rounded-lg flex items-center gap-1 border transition ${
                        u.isActive
                          ? 'border-red-100 hover:bg-red-50 text-red-600'
                          : 'border-green-100 hover:bg-green-50 text-green-600'
                      }`}
                    >
                      {u.isActive ? (
                        <>
                          <Ban className="h-3.5 w-3.5" /> Deactivate
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-3.5 w-3.5" /> Activate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
