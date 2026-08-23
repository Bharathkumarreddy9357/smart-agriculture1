import React from 'react';
import { ShieldCheck, HeartHandshake, Leaf, Milestone } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl font-extrabold tracking-tight text-agri-950 font-outfit">About FarmEase</h1>
          <p className="text-lg text-gray-500 mt-4 leading-relaxed">
            Bridging technology and traditional farming. We empower rural communities with AI-driven resource utilization.
          </p>
        </div>

        {/* Narrative */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <h2 className="text-2xl font-bold text-agri-900 mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              Agricultural machinery is a significant capital investment. Many small-scale farmers struggle to access high-quality tractors, transplanters, and harvesters. FarmEase is designed to address this problem by enabling a collaborative shared economy model.
            </p>
            <p className="text-gray-600 leading-relaxed">
              By renting machinery on-demand, farmers can reduce their operating expenses and increase crop yields. Simultaneously, equipment owners can monetize their idle assets and find jobs for specialized operators.
            </p>
          </div>
          <div className="bg-agri-50 p-8 rounded-[2.5rem] border border-agri-100 flex flex-col justify-center space-y-6">
            <div className="flex items-center space-x-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm text-agri-600">
                <Leaf className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-bold text-agri-950">Sustainability First</h4>
                <p className="text-xs text-gray-500">Shared machinery reduces mechanical waste and carbon footprints.</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm text-agri-600">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-bold text-agri-950">Trust & Transparency</h4>
                <p className="text-xs text-gray-500">Verifiable ratings, transparent billing logs, and mock payment checks.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
