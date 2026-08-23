import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Loader, BadgeCent } from 'lucide-react';

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments');
      if (res.data.success) {
        setPayments(res.data.data);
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

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">Payments Ledger Control</h1>
        <p className="text-sm text-gray-500 mt-1">Audit platform mock payments and transaction receipts.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider font-bold">
              <tr>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Machinery</th>
                <th className="px-6 py-4">Client Farmer</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {payments.map((tx) => (
                <tr key={tx._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-mono font-bold text-gray-950">{tx.transactionId}</td>
                  <td className="px-6 py-4">{new Date(tx.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-semibold">{tx.bookingId?.equipmentId?.name}</td>
                  <td className="px-6 py-4">{tx.bookingId?.farmerId?.name}</td>
                  <td className="px-6 py-4 capitalize font-semibold">{tx.method}</td>
                  <td className="px-6 py-4 font-extrabold text-agri-950 font-outfit">₹{tx.amount}</td>
                  <td className="px-6 py-4">
                    <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                      {tx.status}
                    </span>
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

export default AdminPayments;
