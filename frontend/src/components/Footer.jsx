import React from 'react';
import { Sprout, Mail, Phone, MapPin, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-agri-950 text-agri-100/80 border-t border-agri-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="bg-agri-600 p-2 rounded-xl text-white">
                <Sprout className="h-5 w-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white font-outfit">
                FarmEase<span className="text-agri-500">.</span>
              </span>
            </div>
            <p className="text-sm text-agri-200/60 leading-relaxed">
              AI-driven marketplace connecting smart farmers with quality agricultural equipment owners. Enhancing yield and optimizing agricultural costs.
            </p>
            <div className="flex space-x-3 text-xs">
              <span className="bg-agri-900 text-agri-300 font-medium px-2.5 py-1 rounded-md border border-agri-800 flex items-center gap-1">
                <Shield className="h-3.5 w-3.5" /> Secure Platform
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/equipment" className="hover:text-white transition duration-150">Explore Equipment</Link>
              </li>
              <li>
                <Link to="/ai-advisor" className="hover:text-white transition duration-150">AI Advisor Questionnaire</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition duration-150">About Our Platform</Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Categories</h3>
            <ul className="space-y-2.5 text-sm">
              <li>Tractors & Ploughs</li>
              <li>Combine Harvesters</li>
              <li>Paddy Transplanters</li>
              <li>Power Sprayers</li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Contact Support</h3>
            <div className="flex items-start space-x-2.5 text-sm">
              <MapPin className="h-5 w-5 text-agri-500 shrink-0 mt-0.5" />
              <span>12, Anna Salai, Chennai, Tamil Nadu, 600002</span>
            </div>
            <div className="flex items-center space-x-2.5 text-sm">
              <Phone className="h-5 w-5 text-agri-500 shrink-0" />
              <span>+91 94420 12345</span>
            </div>
            <div className="flex items-center space-x-2.5 text-sm">
              <Mail className="h-5 w-5 text-agri-500 shrink-0" />
              <span>support@gpcu.com</span>
            </div>
          </div>
        </div>

        <hr className="border-agri-900 my-8" />

        <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-agri-300/40">
          <p>© 2026 FarmEase Smart Agriculture Booking Platform. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
