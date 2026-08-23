import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Brain, CalendarRange, ArrowRight, Shield, Award, Users, Fuel } from 'lucide-react';

const LandingPage = () => {
  const categories = [
    { name: 'Tractor', count: '12 available', image: 'https://images.unsplash.com/photo-1592919505780-303950717480?auto=format&fit=crop&w=400&q=80' },
    { name: 'Combine Harvester', count: '5 available', image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=400&q=80' },
    { name: 'Paddy Transplanter', count: '3 available', image: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&w=400&q=80' },
    { name: 'Rotavator', count: '8 available', image: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=400&q=80' }
  ];

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <header className="relative bg-gradient-to-br from-agri-50 via-white to-earth-50/30 overflow-hidden py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 text-center lg:text-left">
              <span className="inline-flex items-center space-x-1.5 bg-agri-100/60 text-agri-800 font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-wider">
                <Brain className="h-4.5 w-4.5 text-agri-600 animate-pulse" />
                <span>AI-Powered AgriTech Marketplace</span>
              </span>
              <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight text-agri-950 font-outfit leading-tight">
                Smart Equipment.<br />
                <span className="text-agri-600">Smarter Farming.</span>
              </h1>
              <p className="text-lg text-gray-600 max-w-xl mx-auto lg:mx-0">
                Find, book, and manage professional agricultural equipment with precision AI recommendation scoring. Keep your farm highly productive.
              </p>
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
                <Link
                  to="/equipment"
                  className="bg-agri-600 hover:bg-agri-700 text-white font-extrabold px-8 py-4 rounded-2xl shadow-xl shadow-agri-200 flex items-center justify-center space-x-2 transition duration-200"
                >
                  <span>Find Equipment</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  to="/ai-advisor"
                  className="bg-white hover:bg-agri-50 text-agri-700 font-extrabold px-8 py-4 rounded-2xl border border-agri-200 flex items-center justify-center space-x-2 transition duration-200"
                >
                  <Brain className="h-5 w-5 text-agri-600" />
                  <span>Get AI Recommendation</span>
                </Link>
              </div>
            </div>
            
            {/* Hero Image / Art */}
            <div className="relative">
              <div className="absolute inset-0 bg-agri-200/20 rounded-full blur-3xl -z-10"></div>
              <img
                src="https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80"
                alt="Smart Agriculture"
                className="w-full max-w-lg mx-auto rounded-[3rem] shadow-2xl border-4 border-white object-cover aspect-[4/3]"
              />
            </div>
          </div>
        </div>
      </header>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold text-agri-950 font-outfit">How It Works</h2>
          <p className="text-gray-500 mt-2">Get started in three simple steps</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-16">
            <div className="bg-agri-50/50 p-8 rounded-3xl border border-agri-100 flex flex-col items-center">
              <div className="bg-agri-600 text-white h-14 w-14 rounded-2xl flex items-center justify-center text-xl font-bold mb-6">
                1
              </div>
              <h3 className="font-bold text-lg text-agri-950">Enter Farm Details</h3>
              <p className="text-sm text-gray-500 text-center mt-3">
                Specify your crop type, land acreage, and farm location coordinates.
              </p>
            </div>
            <div className="bg-agri-50/50 p-8 rounded-3xl border border-agri-100 flex flex-col items-center">
              <div className="bg-agri-600 text-white h-14 w-14 rounded-2xl flex items-center justify-center text-xl font-bold mb-6">
                2
              </div>
              <h3 className="font-bold text-lg text-agri-950">AI Advises Best Match</h3>
              <p className="text-sm text-gray-500 text-center mt-3">
                Our algorithm processes distance, capacity, price, and ratings to match you.
              </p>
            </div>
            <div className="bg-agri-50/50 p-8 rounded-3xl border border-agri-100 flex flex-col items-center">
              <div className="bg-agri-600 text-white h-14 w-14 rounded-2xl flex items-center justify-center text-xl font-bold mb-6">
                3
              </div>
              <h3 className="font-bold text-lg text-agri-950">Secure Booking</h3>
              <p className="text-sm text-gray-500 text-center mt-3">
                Select hours/days, confirm availability, make mock payment, and track driver.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-20 bg-agri-50/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-extrabold text-agri-950 font-outfit">Equipment Categories</h2>
              <p className="text-gray-500 mt-1">Rent from our fleet of verified machinery</p>
            </div>
            <Link to="/equipment" className="text-agri-600 hover:text-agri-700 font-bold flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/equipment?category=${cat.name}`}
                className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition duration-200 block group"
              >
                <div className="h-40 overflow-hidden relative">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                </div>
                <div className="p-5">
                  <h4 className="font-bold text-agri-950 text-base">{cat.name}</h4>
                  <p className="text-xs text-gray-400 mt-1">{cat.count}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features checklist */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <img
              src="https://images.unsplash.com/photo-1592919505780-303950717480?auto=format&fit=crop&w=800&q=80"
              alt="Tractor plowing"
              className="rounded-[3rem] shadow-xl w-full max-w-md mx-auto aspect-[4/3] object-cover"
            />
            <div className="space-y-6">
              <h2 className="text-3xl font-extrabold text-agri-950 font-outfit leading-tight">
                Why Choose FarmEase Platform?
              </h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="bg-agri-100 p-2 rounded-xl text-agri-700 shrink-0">
                    <Brain className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Intelligent Matchmaking</h4>
                    <p className="text-sm text-gray-500 mt-0.5">Calculates land size, soil limits, and coordinates proximity compatibility scores.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-agri-100 p-2 rounded-xl text-agri-700 shrink-0">
                    <CalendarRange className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Prevent Double Booking</h4>
                    <p className="text-sm text-gray-500 mt-0.5">Absolute timestamp intersection check blocks double booking at checkout.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-agri-100 p-2 rounded-xl text-agri-700 shrink-0">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Verified Equipment Drivers</h4>
                    <p className="text-sm text-gray-500 mt-0.5">Assign background-checked operators to handle heavy tasks safely.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform FAQ */}
      <section className="py-20 bg-agri-50/20 border-t border-agri-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-agri-950 font-outfit text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100">
              <h4 className="font-bold text-agri-950">How is the AI recommendation score generated?</h4>
              <p className="text-sm text-gray-600 mt-2">
                It combines crop type suitability (25 pts), land size match (20 pts), travel distance (20 pts), availability status (15 pts), rating history (10 pts), and price value (10 pts) into a score normalized out of 100.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100">
              <h4 className="font-bold text-agri-950">Can I book equipment for multiple days?</h4>
              <p className="text-sm text-gray-600 mt-2">
                Yes. If your booking spans across different calendar dates, the billing automatically applies the discounted flat daily rate instead of the hourly rate.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100">
              <h4 className="font-bold text-agri-950">What if the owner rejects my booking?</h4>
              <p className="text-sm text-gray-600 mt-2">
                If the booking is declined, you will receive an instant notification, and the transaction is marked as refunded/cancelled. You can then request another recommendation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
