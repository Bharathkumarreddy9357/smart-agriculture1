import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Loader, AlertCircle, Calendar, Clock, MapPin, Check, Info } from 'lucide-react';

const BookEquipment = () => {
  const { equipmentId } = useParams();
  const { farmerProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [equipment, setEquipment] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');
  const [startTime, setStartTime] = useState(searchParams.get('startTime') || '08:00');
  const [endTime, setEndTime] = useState(searchParams.get('endTime') || '17:00');
  const [farmAddress, setFarmAddress] = useState('');
  const [cropType, setCropType] = useState(searchParams.get('cropType') || '');
  const [landSize, setLandSize] = useState(searchParams.get('landSize') || '');
  const [notes, setNotes] = useState('');

  // Cost estimates
  const [calculatedAmount, setCalculatedAmount] = useState(0);

  // States
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);
  const [paymentStep, setPaymentStep] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');

  useEffect(() => {
    fetchEquipment();
    if (farmerProfile) {
      setFarmAddress(farmerProfile.location || '');
      if (!cropType) setCropType(farmerProfile.preferredCrops?.[0] || '');
      if (!landSize) setLandSize(farmerProfile.landSize || '');
    }
  }, [equipmentId, farmerProfile]);

  // Recalculate amount whenever dates/times change
  useEffect(() => {
    if (!equipment || !startDate || !endDate || !startTime || !endTime) {
      setCalculatedAmount(0);
      return;
    }

    try {
      const start = new Date(startDate);
      const [sh, sm] = startTime.split(':').map(Number);
      start.setHours(sh || 0, sm || 0, 0, 0);

      const end = new Date(endDate);
      const [eh, em] = endTime.split(':').map(Number);
      end.setHours(eh || 0, em || 0, 0, 0);

      if (start >= end) {
        setCalculatedAmount(0);
        return;
      }

      const diffMs = end - start;
      const diffHrs = Math.ceil(diffMs / (1000 * 60 * 60));
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays >= 1 && start.toDateString() !== end.toDateString()) {
        setCalculatedAmount(diffDays * equipment.pricePerDay);
      } else {
        setCalculatedAmount(Math.max(1, diffHrs) * equipment.pricePerHour);
      }
    } catch {
      setCalculatedAmount(0);
    }
  }, [equipment, startDate, endDate, startTime, endTime]);

  const fetchEquipment = async () => {
    try {
      const res = await api.get(`/equipment/${equipmentId}`);
      if (res.data.success) {
        setEquipment(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const res = await api.post('/bookings', {
        equipmentId,
        startDate,
        endDate,
        startTime,
        endTime,
        farmAddress,
        cropType,
        landSize: parseFloat(landSize),
        notes
      });

      if (res.data.success) {
        setCreatedBooking(res.data.data);
        setPaymentStep(true); // Proceed to payment page step
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Booking validation failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentSubmit = async () => {
    if (!createdBooking) return;
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await api.post('/payments', {
        bookingId: createdBooking._id,
        method: paymentMethod
      });

      if (res.data.success) {
        // Redirect to tracking page
        navigate(`/bookings/${createdBooking._id}`);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Payment simulation failed.');
    } finally {
      setIsSubmitting(false);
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
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">
          {paymentStep ? 'Confirm Payment' : 'Review Booking Request'}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {paymentStep ? 'Complete mock transaction logs.' : `Rent ${equipment?.name} for your farm.`}
        </p>
      </div>

      {errorMessage && (
        <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-start space-x-2 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!paymentStep ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleBookingSubmit} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Start Time</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">End Time</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Farm Location Address</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-3.5 h-4.5 w-4.5 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={farmAddress}
                    onChange={(e) => setFarmAddress(e.target.value)}
                    className="pl-12 pr-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
                    placeholder="Enter farm address"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Crop Type</label>
                  <input
                    type="text"
                    required
                    value={cropType}
                    onChange={(e) => setCropType(e.target.value)}
                    className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                    placeholder="e.g. Paddy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Land Size (acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={landSize}
                    onChange={(e) => setLandSize(e.target.value)}
                    className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                    placeholder="e.g. 5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Special Notes for Driver (Optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="px-4 py-2.5 bg-gray-55 border border-gray-200 rounded-xl w-full text-xs focus:outline-none"
                  placeholder="e.g. Muddy soil, enter from South gate..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-agri-600 hover:bg-agri-700 text-white font-extrabold py-3.5 rounded-2xl transition"
              >
                {isSubmitting ? 'Validating Overlaps...' : 'Request Booking & Check Costs'}
              </button>
            </form>
          </div>

          {/* Pricing summary */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-6">
              <h3 className="font-bold text-gray-900">Cost Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Hourly rate:</span>
                  <span className="font-bold text-gray-800">₹{equipment?.pricePerHour}/hr</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Daily flat rate:</span>
                  <span className="font-bold text-gray-800">₹{equipment?.pricePerDay}/day</span>
                </div>
                <hr className="border-gray-100" />
                <div className="flex justify-between text-base pt-2">
                  <span className="font-extrabold text-agri-950">Total Amount:</span>
                  <span className="font-extrabold text-agri-600 font-outfit text-xl">₹{calculatedAmount}</span>
                </div>
              </div>

              <div className="bg-amber-50 text-amber-800 p-4 rounded-2xl flex items-start space-x-2 text-xs">
                <Info className="h-4.5 w-4.5 shrink-0" />
                <span>If booking spans calendar dates, daily rate is calculated. Otherwise, hourly rate applies.</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Payment Step Mock interface */
        <div className="max-w-md mx-auto bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl space-y-6">
          <div className="text-center">
            <h3 className="font-extrabold text-xl text-gray-900">Total Due: ₹{createdBooking.totalAmount}</h3>
            <p className="text-xs text-amber-600 bg-amber-50 font-bold px-3 py-1 rounded-full inline-block mt-2">
              ⚠️ Simulated Development Payment Mode
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Select Payment Method</label>
            <div className="grid grid-cols-2 gap-3">
              {['upi', 'card', 'netbanking'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-3 px-2 text-xs font-bold rounded-xl border text-center transition capitalize ${
                    paymentMethod === method
                      ? 'bg-agri-600 text-white border-agri-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handlePaymentSubmit}
            disabled={isSubmitting}
            className="w-full bg-agri-600 hover:bg-agri-700 text-white font-extrabold py-3.5 rounded-2xl shadow-lg transition"
          >
            {isSubmitting ? 'Confirming Ledger...' : 'Pay & Confirm Booking'}
          </button>
        </div>
      )}
    </div>
  );
};

export default BookEquipment;
