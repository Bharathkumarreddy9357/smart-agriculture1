import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Loader, Plus, Upload, CheckCircle, ShieldAlert } from 'lucide-react';

const AddEditEquipment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Tractor');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [pricePerHour, setPricePerHour] = useState('');
  const [pricePerDay, setPricePerDay] = useState('');
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState('[80.00, 13.15]');
  const [serviceRadius, setServiceRadius] = useState(50);
  const [availabilityStatus, setAvailabilityStatus] = useState('available');
  const [features, setFeatures] = useState('');
  const [supportedCrops, setSupportedCrops] = useState('');
  const [minimumLandSize, setMinimumLandSize] = useState(0);
  const [maximumLandSize, setMaximumLandSize] = useState(50);
  const [fuelType, setFuelType] = useState('Diesel');
  const [year, setYear] = useState(new Date().getFullYear());
  const [condition, setCondition] = useState('Excellent');

  // File Upload State
  const [uploadingFile, setUploadingFile] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      fetchEquipmentDetail();
    }
  }, [id]);

  const fetchEquipmentDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/equipment/${id}`);
      if (res.data.success) {
        const eq = res.data.data;
        setName(eq.name || '');
        setCategory(eq.category || 'Tractor');
        setBrand(eq.brand || '');
        setModel(eq.model || '');
        setDescription(eq.description || '');
        setImageUrl(eq.images?.[0] || '');
        setPricePerHour(eq.pricePerHour || '');
        setPricePerDay(eq.pricePerDay || '');
        setLocation(eq.location || '');
        if (eq.coordinates) setCoordinates(JSON.stringify(eq.coordinates));
        setServiceRadius(eq.serviceRadius || 50);
        setAvailabilityStatus(eq.availabilityStatus || 'available');
        setFeatures(eq.features?.join(', ') || '');
        setSupportedCrops(eq.supportedCrops?.join(', ') || '');
        setMinimumLandSize(eq.minimumLandSize || 0);
        setMaximumLandSize(eq.maximumLandSize || 50);
        setFuelType(eq.fuelType || 'Diesel');
        setYear(eq.year || new Date().getFullYear());
        setCondition(eq.condition || 'Excellent');
      }
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to load equipment details');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingFile(true);
    setErrorMessage('');
    
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.success) {
        setImageUrl(res.data.url);
        setSuccessMessage('Photo uploaded successfully!');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'File upload failed');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    let parsedCoords = [80.00, 13.15];
    try {
      parsedCoords = JSON.parse(coordinates);
      if (!Array.isArray(parsedCoords) || parsedCoords.length !== 2) throw new Error();
    } catch {
      setErrorMessage('Coordinates must be in format [longitude, latitude]');
      setLoading(false);
      return;
    }

    const payload = {
      name,
      category,
      brand,
      model,
      description,
      images: imageUrl ? [imageUrl] : [],
      pricePerHour: parseFloat(pricePerHour),
      pricePerDay: parseFloat(pricePerDay),
      location,
      coordinates: parsedCoords,
      serviceRadius: parseFloat(serviceRadius),
      availabilityStatus,
      features,
      supportedCrops,
      minimumLandSize: parseFloat(minimumLandSize),
      maximumLandSize: parseFloat(maximumLandSize),
      fuelType,
      year: parseInt(year),
      condition
    };

    try {
      let res;
      if (isEditMode) {
        res = await api.put(`/equipment/${id}`, payload);
      } else {
        res = await api.post('/equipment', payload);
      }

      if (res.data.success) {
        setSuccessMessage(isEditMode ? 'Equipment updated successfully!' : 'Equipment listed successfully!');
        setTimeout(() => {
          navigate('/owner/equipment');
        }, 1500);
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save listing.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <Loader className="h-8 w-8 text-agri-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-agri-950 font-outfit">
          {isEditMode ? 'Edit Equipment Listing' : 'List New Agricultural Equipment'}
        </h1>
        <p className="text-sm text-gray-500 mt-1">Specify equipment parameters and rental pricing terms.</p>
      </div>

      {successMessage && (
        <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-2xl flex items-center space-x-2 text-sm">
          <CheckCircle className="h-5 w-5" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-center space-x-2 text-sm">
          <ShieldAlert className="h-5 w-5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Equipment Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
              placeholder="e.g. John Deere 5050D Tractor"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
            >
              {[
                'Tractor',
                'Rotavator',
                'Plough',
                'Cultivator',
                'Harvester',
                'Seed Drill',
                'Sprayer',
                'Thresher',
                'Trailer',
                'Paddy Transplanter',
                'Combine Harvester',
                'Excavator',
                'Water Pump',
                'Other'
              ].map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Brand</label>
            <input
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
              placeholder="e.g. John Deere"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Model</label>
            <input
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
              placeholder="e.g. 5050D"
            />
          </div>

          {/* Pricing hourly / daily */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Price Per Hour (₹)</label>
            <input
              type="number"
              required
              value={pricePerHour}
              onChange={(e) => setPricePerHour(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
              placeholder="e.g. 600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Price Per Day (₹)</label>
            <input
              type="number"
              required
              value={pricePerDay}
              onChange={(e) => setPricePerDay(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
              placeholder="e.g. 4500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Equipment Location</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
              placeholder="e.g. Sriperumbudur Hub, Tamil Nadu"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">GPS Coordinates [longitude, latitude]</label>
            <input
              type="text"
              required
              value={coordinates}
              onChange={(e) => setCoordinates(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
              placeholder="[80.00, 13.15]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Service Radius (km)</label>
            <input
              type="number"
              required
              value={serviceRadius}
              onChange={(e) => setServiceRadius(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Availability Status</label>
            <select
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
            >
              <option value="available">Available</option>
              <option value="maintenance">Maintenance</option>
              <option value="rented">Rented</option>
            </select>
          </div>

          {/* Specs */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Fuel Type</label>
            <input
              type="text"
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Manufacture Year</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">supportedCrops (comma separated)</label>
            <input
              type="text"
              value={supportedCrops}
              onChange={(e) => setSupportedCrops(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
              placeholder="e.g. Paddy, Sugarcane"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">features (comma separated)</label>
            <input
              type="text"
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
              className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
              placeholder="e.g. Dual Clutch, 50 HP"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="px-4 py-3 bg-gray-55 border border-gray-200 rounded-2xl w-full text-sm focus:outline-none"
            placeholder="Technical details, blade settings..."
          />
        </div>

        {/* Local photo upload */}
        <div className="border-t border-gray-100 pt-6">
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">Upload Equipment Photo</label>
          <div className="flex items-center space-x-4">
            <div className="relative border-2 border-dashed border-gray-200 hover:border-agri-400 rounded-2xl h-28 w-28 flex items-center justify-center cursor-pointer transition">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              {uploadingFile ? (
                <Loader className="h-6 w-6 text-agri-600 animate-spin" />
              ) : (
                <Upload className="h-6 w-6 text-gray-400" />
              )}
            </div>
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Upload preview"
                className="h-28 w-28 object-cover rounded-2xl border border-gray-200"
              />
            )}
          </div>
        </div>

        <button
          type="submit"
          className="bg-agri-600 hover:bg-agri-700 text-white font-extrabold px-8 py-3 rounded-2xl shadow-lg transition"
        >
          {isEditMode ? 'Save Listing Changes' : 'Publish Equipment Listing'}
        </button>
      </form>
    </div>
  );
};

export default AddEditEquipment;
