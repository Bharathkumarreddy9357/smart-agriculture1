import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  StatusBar
} from 'react-native';
import axios from 'axios';

// App colors matching startup green theme
const COLORS = {
  primary: '#4a8f5e',
  primaryDark: '#397449',
  accent: '#a38059',
  bg: '#f7f9f7',
  white: '#ffffff',
  text: '#1a221b',
  textLight: '#808080',
  border: '#e1f0e4',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  blue: '#3b82f6',
  indigo: '#6366f1'
};

interface Equipment {
  _id: string;
  name: string;
  brand: string;
  category: string;
  model: string;
  pricePerHour: number;
  pricePerDay: number;
  approvalStatus: string;
}

interface Booking {
  _id: string;
  equipmentId?: {
    _id: string;
    name: string;
  };
  bookingStatus: string;
  totalAmount: number;
  startDate: string;
  endDate: string;
  paymentStatus: string;
  farmerId?: {
    _id: string;
    name: string;
  };
}

interface Recommendation {
  equipment: Equipment;
  recommendationScore: number;
  reasons: string[];
}

export default function HomeScreen() {
  // Config & Auth states
  const [apiUrl, setApiUrl] = useState('http://192.168.29.127:5000/api');
  const [token, setToken] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [farmerProfile, setFarmerProfile] = useState<any>(null);
  const [activeScreen, setActiveScreen] = useState('login'); // 'login', 'register', 'farmer-tabs', 'owner-tabs'
  
  // Navigation tabs
  const [farmerTab, setFarmerTab] = useState('home'); // 'home', 'explore', 'advisor', 'bookings', 'profile'
  const [ownerTab, setOwnerTab] = useState('dashboard'); // 'dashboard', 'equipment', 'bookings', 'earnings', 'profile'

  // Input states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('farmer');
  const [regLocation, setRegLocation] = useState('Chennai Rural');

  // Business states
  const [loading, setLoading] = useState(false);
  const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [selectedEq, setSelectedEq] = useState<Equipment | null>(null); // Equipment Details view modal
  
  // AI Advisor questionnaire
  const [advCrop, setAdvCrop] = useState('Paddy');
  const [advLand, setAdvLand] = useState('5');
  const [advDate, setAdvDate] = useState('2026-08-20');
  
  // Active Booking details
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');

  // Rating review states
  const [eqRating, setEqRating] = useState('5');
  const [ownerRating, setOwnerRating] = useState('5');
  const [reviewText, setReviewText] = useState('');

  // Setup Authorization Header
  const getHeaders = () => ({
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  // Load backend data after login
  useEffect(() => {
    if (token) {
      fetchEquipment();
      fetchBookings();
      if (currentUser?.role === 'farmer') {
        fetchFarmerProfile();
      }
    }
  }, [token]);

  // Synchronize dashboard states
  const fetchEquipment = async () => {
    try {
      const res = await axios.get(`${apiUrl}/equipment`);
      if (res.data.success) {
        setEquipmentList(res.data.data);
      }
    } catch (err: any) {
      console.log('Error fetching equipment:', err.message);
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await axios.get(`${apiUrl}/bookings`, getHeaders());
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err: any) {
      console.log('Error fetching bookings:', err.message);
    }
  };

  const fetchFarmerProfile = async () => {
    try {
      const res = await axios.get(`${apiUrl}/auth/farmer-profile`, getHeaders());
      if (res.data.success) {
        setFarmerProfile(res.data.data);
      }
    } catch (err: any) {
      console.log('Error fetching farmer profile:', err.message);
    }
  };

  // Auth Operations
  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${apiUrl}/auth/login`, { email, password });
      if (res.data.success) {
        setToken(res.data.token);
        setCurrentUser(res.data.user);
        
        if (res.data.user.role === 'owner') {
          setActiveScreen('owner-tabs');
          setOwnerTab('dashboard');
        } else if (res.data.user.role === 'admin') {
          Alert.alert('Notice', 'Admin panels are best managed via Web browser client.');
          setActiveScreen('farmer-tabs');
        } else {
          setActiveScreen('farmer-tabs');
          setFarmerTab('home');
        }
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`${apiUrl}/auth/register`, {
        name: regName,
        email: regEmail,
        phone: regPhone,
        password: regPassword,
        role: regRole,
        location: regLocation,
        coordinates: [80.00, 13.15]
      });

      if (res.data.success) {
        setToken(res.data.token);
        setCurrentUser(res.data.user);
        
        if (regRole === 'owner') {
          setActiveScreen('owner-tabs');
          setOwnerTab('dashboard');
        } else {
          setActiveScreen('farmer-tabs');
          setFarmerTab('home');
        }
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  // AI Advisor query
  const handleAdvisorQuery = async () => {
    setLoading(true);
    try {
      const coords = farmerProfile?.coordinates || [80.00, 13.15];
      const res = await axios.post(`${apiUrl}/recommendations`, {
        crop: advCrop,
        landSize: parseFloat(advLand),
        latitude: coords[1],
        longitude: coords[0],
        date: advDate
      }, getHeaders());

      if (res.data.success) {
        setRecommendations(res.data.data);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Submit Booking & Mock Payment
  const handleCreateBooking = async () => {
    if (!selectedEq) return;
    setLoading(true);
    try {
      // 1. Submit Booking Request
      const bookingRes = await axios.post(`${apiUrl}/bookings`, {
        equipmentId: selectedEq._id,
        startDate: advDate,
        endDate: advDate,
        startTime: '08:00',
        endTime: '17:00',
        farmAddress: farmerProfile?.location || 'Tiruvallur Rural',
        cropType: advCrop,
        landSize: parseFloat(advLand),
        notes: bookingNotes
      }, getHeaders());

      if (bookingRes.data.success) {
        const booking = bookingRes.data.data;
        // 2. Auto trigger Simulated Mock Payment
        const payRes = await axios.post(`${apiUrl}/payments`, {
          bookingId: booking._id,
          method: 'mock'
        }, getHeaders());

        if (payRes.data.success) {
          Alert.alert('Success', 'Booking and payment completed successfully!');
          fetchBookings();
          setFarmerTab('bookings');
          setSelectedEq(null);
          setSelectedBooking(null);
        }
      }
    } catch (err: any) {
      Alert.alert('Overlapping Alert', err.response?.data?.message || 'Overlap detected.');
    } finally {
      setLoading(false);
    }
  };

  // Owner/Driver: Manage booking request transitions
  const handleUpdateBookingStatus = async (bookingId: string, status: string) => {
    setLoading(true);
    try {
      const res = await axios.patch(`${apiUrl}/bookings/${bookingId}/status`, { status }, getHeaders());
      if (res.data.success) {
        Alert.alert('Updated', `Booking is now: ${status}`);
        fetchBookings();
        setSelectedBooking(null);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Farmer: Submit rating
  const handleSubmitReview = async () => {
    if (!selectedBooking) return;
    setLoading(true);
    try {
      const res = await axios.post(`${apiUrl}/reviews`, {
        bookingId: selectedBooking._id,
        rating: parseFloat(eqRating),
        ratingOwner: parseFloat(ownerRating),
        reviewText
      }, getHeaders());

      if (res.data.success) {
        Alert.alert('Thank You', 'Review submitted successfully!');
        fetchBookings();
        fetchEquipment();
        setSelectedBooking(null);
      }
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setLoading(false);
    }
  };

  // Demo Login Quick access helper
  const handleQuickLogin = (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword('Password123!');
  };

  return (
    <SafeAreaView style={styles.appContainer}>
      <StatusBar barStyle="dark-content" />

      {/* Screen 1: Login */}
      {activeScreen === 'login' && (
        <ScrollView contentContainerStyle={styles.authScroll}>
          <View style={styles.authCard}>
            <Text style={styles.authLogo}>FarmEase Mobile</Text>
            <Text style={styles.authSubtitle}>AI-Based Agriculture Equipment Rental</Text>

            {/* Config API address box */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Backend API URL Address</Text>
              <TextInput
                value={apiUrl}
                onChangeText={setApiUrl}
                style={styles.textInput}
                placeholder="http://192.168.1.XX:5000/api"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                style={styles.textInput}
                placeholder="farmer@gpcu.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                style={styles.textInput}
                secureTextEntry
                placeholder="Password123!"
              />
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.buttonText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.linkButton} onPress={() => setActiveScreen('register')}>
              <Text style={styles.linkText}>Create a new account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* Screen 2: Register */}
      {activeScreen === 'register' && (
        <ScrollView contentContainerStyle={styles.authScroll}>
          <View style={styles.authCard}>
            <Text style={styles.authLogo}>Register</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Choose Account Type</Text>
              <View style={styles.roleGrid}>
                <TouchableOpacity
                  style={[styles.roleBtn, regRole === 'farmer' && styles.roleBtnActive]}
                  onPress={() => setRegRole('farmer')}
                >
                  <Text style={[styles.roleBtnText, regRole === 'farmer' && styles.roleBtnTextActive]}>Farmer</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.roleBtn, regRole === 'owner' && styles.roleBtnActive]}
                  onPress={() => setRegRole('owner')}
                >
                  <Text style={[styles.roleBtnText, regRole === 'owner' && styles.roleBtnTextActive]}>Owner</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput value={regName} onChangeText={setRegName} style={styles.textInput} placeholder="Balaji Rentals" />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <TextInput value={regEmail} onChangeText={setRegEmail} style={styles.textInput} placeholder="owner@gpcu.com" autoCapitalize="none" />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone</Text>
              <TextInput value={regPhone} onChangeText={setRegPhone} style={styles.textInput} placeholder="9999999999" />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <TextInput value={regPassword} onChangeText={setRegPassword} style={styles.textInput} secureTextEntry placeholder="Min 6 characters" />
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleRegister} disabled={loading}>
              <Text style={styles.buttonText}>Register</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.linkButton} onPress={() => setActiveScreen('login')}>
              <Text style={styles.linkText}>Back to Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* Screen 3: Farmer Dashboard Layout */}
      {activeScreen === 'farmer-tabs' && (
        <View style={styles.flexContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>FarmEase Farmer</Text>
            <TouchableOpacity onPress={() => setActiveScreen('login')}>
              <Text style={styles.headerLogout}>Logout</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.contentScroll}>
            {/* Tab Farmer: Home list of equipment */}
            {farmerTab === 'home' && (
              <View style={styles.tabContent}>
                <Text style={styles.tabHeading}>Explore Equipment</Text>
                <FlatList
                  data={equipmentList.filter((e) => e.approvalStatus === 'approved')}
                  keyExtractor={(item) => item._id}
                  renderItem={({ item }) => (
                    <View style={styles.eqListItem}>
                      <Text style={styles.eqListItemTitle}>{item.name}</Text>
                      <Text style={styles.eqListItemDetail}>{item.brand} • {item.category}</Text>
                      <Text style={styles.eqListItemPrice}>₹{item.pricePerHour}/hr • ₹{item.pricePerDay}/day</Text>
                      <TouchableOpacity style={styles.eqDetailsBtn} onPress={() => setSelectedEq(item)}>
                        <Text style={styles.eqDetailsBtnText}>Book Details</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  scrollEnabled={false}
                />
              </View>
            )}

            {/* Tab Farmer: AI Advisor list of scored options */}
            {farmerTab === 'advisor' && (
              <View style={styles.tabContent}>
                <Text style={styles.tabHeading}>AI Equipment Advisor</Text>
                <View style={styles.advisorForm}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Crop Type</Text>
                    <TextInput value={advCrop} onChangeText={setAdvCrop} style={styles.textInput} />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Land size (acres)</Text>
                    <TextInput value={advLand} onChangeText={setAdvLand} style={styles.textInput} keyboardType="numeric" />
                  </View>
                  <TouchableOpacity style={styles.primaryButton} onPress={handleAdvisorQuery} disabled={loading}>
                    <Text style={styles.buttonText}>Analyze & Match</Text>
                  </TouchableOpacity>
                </View>

                {recommendations.map((rec, idx) => (
                  <View key={rec.equipment._id} style={styles.recItem}>
                    <Text style={styles.recItemTitle}>
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🚜'} {rec.equipment.name}
                    </Text>
                    <Text style={styles.recItemMatch}>{rec.recommendationScore}% Match Score</Text>
                    <Text style={styles.recItemReason}>✓ {rec.reasons.join('\n✓ ')}</Text>
                    <TouchableOpacity style={styles.eqDetailsBtn} onPress={() => setSelectedEq(rec.equipment)}>
                      <Text style={styles.eqDetailsBtnText}>View & Book</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Tab Farmer: Bookings list */}
            {farmerTab === 'bookings' && (
              <View style={styles.tabContent}>
                <Text style={styles.tabHeading}>My Bookings</Text>
                {bookings.map((b) => (
                  <TouchableOpacity key={b._id} style={styles.bookingItem} onPress={() => setSelectedBooking(b)}>
                    <Text style={styles.bookingItemTitle}>{b.equipmentId?.name}</Text>
                    <Text style={styles.bookingItemDetail}>Status: {b.bookingStatus} • Total: ₹{b.totalAmount}</Text>
                    <Text style={styles.bookingItemDetail}>Date: {new Date(b.startDate).toLocaleDateString()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Tab Farmer: Profile details */}
            {farmerTab === 'profile' && (
              <View style={styles.tabContent}>
                <Text style={styles.tabHeading}>My Farm Profile</Text>
                <View style={styles.profileCard}>
                  <Text style={styles.profileLabel}>Farmer Name</Text>
                  <Text style={styles.profileVal}>{currentUser?.name}</Text>

                  <Text style={styles.profileLabel}>Farm Area size</Text>
                  <Text style={styles.profileVal}>{farmerProfile?.landSize} acres</Text>

                  <Text style={styles.profileLabel}>Farm Address location</Text>
                  <Text style={styles.profileVal}>{farmerProfile?.location}</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Bottom Tabs Farmer Navigation */}
          <View style={styles.bottomTabs}>
            <TouchableOpacity style={styles.tabBtn} onPress={() => setFarmerTab('home')}>
              <Text style={[styles.tabBtnText, farmerTab === 'home' && styles.tabBtnTextActive]}>Explore</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabBtn} onPress={() => setFarmerTab('advisor')}>
              <Text style={[styles.tabBtnText, farmerTab === 'advisor' && styles.tabBtnTextActive]}>AI Advisor</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabBtn} onPress={() => setFarmerTab('bookings')}>
              <Text style={[styles.tabBtnText, farmerTab === 'bookings' && styles.tabBtnTextActive]}>Bookings</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabBtn} onPress={() => setFarmerTab('profile')}>
              <Text style={[styles.tabBtnText, farmerTab === 'profile' && styles.tabBtnTextActive]}>Profile</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Screen 4: Equipment Owner Dashboard Layout */}
      {activeScreen === 'owner-tabs' && (
        <View style={styles.flexContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>FarmEase Owner</Text>
            <TouchableOpacity onPress={() => setActiveScreen('login')}>
              <Text style={styles.headerLogout}>Logout</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.contentScroll}>
            {/* Tab Owner: Stats Dashboard */}
            {ownerTab === 'dashboard' && (
              <View style={styles.tabContent}>
                <Text style={styles.tabHeading}>Business Statistics</Text>
                <View style={styles.statsCard}>
                  <Text style={styles.statsLabel}>Total Earnings</Text>
                  <Text style={styles.statsVal}>
                    ₹{bookings
                      .filter((b) => b.bookingStatus === 'completed' && b.paymentStatus === 'paid')
                      .reduce((acc, curr) => acc + curr.totalAmount, 0)
                      .toLocaleString()}
                  </Text>
                </View>
                <View style={styles.statsCard}>
                  <Text style={styles.statsLabel}>Completed Jobs</Text>
                  <Text style={styles.statsVal}>
                    {bookings.filter((b) => b.bookingStatus === 'completed').length}
                  </Text>
                </View>
              </View>
            )}

            {/* Tab Owner: Bookings listings */}
            {ownerTab === 'bookings' && (
              <View style={styles.tabContent}>
                <Text style={styles.tabHeading}>Manage Bookings</Text>
                {bookings.map((b) => (
                  <View key={b._id} style={styles.bookingItem}>
                    <Text style={styles.bookingItemTitle}>{b.equipmentId?.name}</Text>
                    <Text style={styles.bookingItemDetail}>Status: {b.bookingStatus} • Total: ₹{b.totalAmount}</Text>
                    <Text style={styles.bookingItemDetail}>Client: {b.farmerId?.name}</Text>
                    
                    {b.bookingStatus === 'pending' && (
                      <View style={styles.actionRow}>
                        <TouchableOpacity
                          style={styles.actionBtnAccept}
                          onPress={() => handleUpdateBookingStatus(b._id, 'confirmed')}
                        >
                          <Text style={styles.actionBtnText}>Confirm</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionBtnReject}
                          onPress={() => handleUpdateBookingStatus(b._id, 'rejected')}
                        >
                          <Text style={styles.actionBtnText}>Reject</Text>
                        </TouchableOpacity>
                      </View>
                    )}

                    {b.bookingStatus === 'confirmed' && (
                      <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => handleUpdateBookingStatus(b._id, 'in-progress')}
                      >
                        <Text style={styles.buttonText}>Start Job Operations</Text>
                      </TouchableOpacity>
                    )}

                    {b.bookingStatus === 'in-progress' && (
                      <TouchableOpacity
                        style={styles.successButton}
                        onPress={() => handleUpdateBookingStatus(b._id, 'completed')}
                      >
                        <Text style={styles.buttonText}>Complete Job Operations</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
              </View>
            )}
          </ScrollView>

          {/* Bottom Tabs Owner Navigation */}
          <View style={styles.bottomTabs}>
            <TouchableOpacity style={styles.tabBtn} onPress={() => setOwnerTab('dashboard')}>
              <Text style={[styles.tabBtnText, ownerTab === 'dashboard' && styles.tabBtnTextActive]}>Stats</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tabBtn} onPress={() => setOwnerTab('bookings')}>
              <Text style={[styles.tabBtnText, ownerTab === 'bookings' && styles.tabBtnTextActive]}>Manage</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Equipment Booking Modal Overlay */}
      {selectedEq && (
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedEq.name}</Text>
            <Text style={styles.modalSpecs}>{selectedEq.brand} • {selectedEq.model}</Text>
            <Text style={styles.modalPrice}>Hourly rate: ₹{selectedEq.pricePerHour}</Text>
            <Text style={styles.modalPrice}>Daily rate: ₹{selectedEq.pricePerDay}</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Required booking Date</Text>
              <TextInput value={advDate} onChangeText={setAdvDate} style={styles.textInput} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Enter special driver instructions</Text>
              <TextInput value={bookingNotes} onChangeText={setBookingNotes} style={styles.textInput} />
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleCreateBooking} disabled={loading}>
              <Text style={styles.buttonText}>Confirm Booking & Mock Checkout</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.closeButton} onPress={() => setSelectedEq(null)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* Booking Details Tracking and Review Rating overlay modal */}
      {selectedBooking && (
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedBooking.equipmentId?.name}</Text>
            <Text style={styles.modalSpecs}>Total amount: ₹{selectedBooking.totalAmount}</Text>
            <Text style={styles.modalSpecs}>Current Job Status: {selectedBooking.bookingStatus}</Text>

            {/* Timeline UI list */}
            <View style={styles.timelineCard}>
              <Text style={styles.timelineTitle}>Rental Progress Tracker</Text>
              <Text style={styles.timelineNode}>✓ Submitted (Paid)</Text>
              <Text style={styles.timelineNode}>
                {['confirmed', 'in-progress', 'completed'].includes(selectedBooking.bookingStatus) ? '✓' : '○'} Confirmed
              </Text>
              <Text style={styles.timelineNode}>
                {['in-progress', 'completed'].includes(selectedBooking.bookingStatus) ? '✓' : '○'} Service Started
              </Text>
              <Text style={styles.timelineNode}>
                {selectedBooking.bookingStatus === 'completed' ? '✓' : '○'} Job Completed
              </Text>
            </View>

            {/* Review rating block if completed */}
            {selectedBooking.bookingStatus === 'completed' && (
              <View style={styles.reviewForm}>
                <Text style={styles.reviewTitle}>Submit Punctuality Stars Feedback</Text>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Equipment Rating (1-5)</Text>
                  <TextInput value={eqRating} onChangeText={setEqRating} style={styles.textInput} keyboardType="numeric" />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Owner Service Rating (1-5)</Text>
                  <TextInput value={ownerRating} onChangeText={setOwnerRating} style={styles.textInput} keyboardType="numeric" />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Written feedback comments</Text>
                  <TextInput value={reviewText} onChangeText={setReviewText} style={styles.textInput} />
                </View>

                <TouchableOpacity style={styles.primaryButton} onPress={handleSubmitReview} disabled={loading}>
                  <Text style={styles.buttonText}>Submit Feedback Review</Text>
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity style={styles.closeButton} onPress={() => setSelectedBooking(null)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    backgroundColor: COLORS.bg
  },
  flexContainer: {
    flex: 1
  },
  authScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  authCard: {
    backgroundColor: COLORS.white,
    padding: 30,
    borderRadius: 30,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4
  },
  authLogo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 5
  },
  authSubtitle: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 30
  },
  inputGroup: {
    marginBottom: 15,
    width: '100%'
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  textInput: {
    backgroundColor: '#f1f5f2',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#e2ebd5'
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10
  },
  successButton: {
    backgroundColor: COLORS.success,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 16
  },
  linkButton: {
    marginTop: 15,
    alignItems: 'center'
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14
  },
  quickLoginSection: {
    marginTop: 30,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 20
  },
  quickLoginTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 12,
    textTransform: 'uppercase'
  },
  quickLoginGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  quickLoginBtn: {
    flex: 1,
    backgroundColor: '#f2f8f3',
    padding: 10,
    borderRadius: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e1f0e4'
  },
  quickLoginText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary
  },
  roleGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  roleBtn: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    backgroundColor: COLORS.white
  },
  roleBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary
  },
  roleBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.textLight
  },
  roleBtnTextActive: {
    color: COLORS.white
  },
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text
  },
  headerLogout: {
    fontSize: 14,
    color: COLORS.danger,
    fontWeight: '600'
  },
  contentScroll: {
    flex: 1,
    backgroundColor: COLORS.bg
  },
  tabContent: {
    padding: 20
  },
  tabHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 20
  },
  eqListItem: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e1f0e4',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowOffset: { width: 0, height: 2 }
  },
  eqListItemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text
  },
  eqListItemDetail: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4
  },
  eqListItemPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 8
  },
  eqDetailsBtn: {
    marginTop: 15,
    backgroundColor: '#f2f8f3',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border
  },
  eqDetailsBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary
  },
  advisorForm: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20
  },
  recItem: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  recItemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text
  },
  recItemMatch: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: 'bold',
    marginTop: 4
  },
  recItemReason: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 8,
    lineHeight: 18
  },
  bookingItem: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  bookingItemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text
  },
  bookingItemDetail: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15
  },
  actionBtnAccept: {
    flex: 1,
    backgroundColor: COLORS.primary,
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 6
  },
  actionBtnReject: {
    flex: 1,
    backgroundColor: COLORS.danger,
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
    marginLeft: 6
  },
  actionBtnText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 12
  },
  profileCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  profileLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    marginBottom: 4,
    marginTop: 12
  },
  profileVal: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text
  },
  statsCard: {
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16
  },
  statsLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: 'bold'
  },
  statsVal: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 8
  },
  bottomTabs: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 12
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tabBtnText: {
    fontSize: 12,
    color: COLORS.textLight,
    fontWeight: 'bold'
  },
  tabBtnTextActive: {
    color: COLORS.primary
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 100
  },
  modalContent: {
    backgroundColor: COLORS.white,
    padding: 30,
    borderRadius: 30,
    width: '100%',
    maxWidth: 500,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    elevation: 5
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text
  },
  modalSpecs: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4
  },
  modalPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 6
  },
  closeButton: {
    marginTop: 15,
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center'
  },
  closeButtonText: {
    color: COLORS.text,
    fontWeight: 'bold'
  },
  timelineCard: {
    backgroundColor: '#f8faf9',
    padding: 16,
    borderRadius: 20,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  timelineTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10
  },
  timelineNode: {
    fontSize: 12,
    color: COLORS.text,
    marginVertical: 4,
    fontWeight: '600'
  },
  reviewForm: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0'
  },
  reviewTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12
  }
});
