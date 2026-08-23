import React from 'react';
import { CheckCircle, Clock, Truck, Play, Award, XCircle } from 'lucide-react';

const BookingTimeline = ({ status, hasDriver }) => {
  // Define steps
  const steps = [
    {
      id: 'pending',
      title: 'Booking Submitted',
      description: 'Waiting for owner confirmation',
      icon: Clock,
      activeColor: 'text-amber-500 bg-amber-50 border-amber-500'
    },
    {
      id: 'confirmed',
      title: 'Owner Accepted',
      description: 'Equipment owner confirmed your booking',
      icon: CheckCircle,
      activeColor: 'text-agri-600 bg-agri-50 border-agri-500'
    },
    {
      id: 'assigned',
      title: 'Driver Assigned',
      description: 'Professional driver has been assigned',
      icon: Truck,
      activeColor: 'text-blue-500 bg-blue-50 border-blue-500'
    },
    {
      id: 'in-progress',
      title: 'Service Started',
      description: 'Equipment is currently working on your land',
      icon: Play,
      activeColor: 'text-indigo-500 bg-indigo-50 border-indigo-500'
    },
    {
      id: 'completed',
      title: 'Service Completed',
      description: 'Job completed successfully',
      icon: Award,
      activeColor: 'text-emerald-500 bg-emerald-50 border-emerald-500'
    }
  ];

  // Helper to determine step state: completed, active, pending
  const getStepState = (stepId, index) => {
    if (status === 'cancelled' || status === 'rejected') {
      return 'disabled';
    }

    const statusIndexMap = {
      pending: 0,
      confirmed: 1, // which is accepted
      'in-progress': 3,
      completed: 4
    };

    let currentActiveIndex = statusIndexMap[status] || 0;
    
    // If the booking is confirmed and there is a driver, we can show "Driver Assigned" as active/completed (index 2)
    if (status === 'confirmed' && hasDriver) {
      currentActiveIndex = 2;
    } else if (status === 'in-progress') {
      currentActiveIndex = 3;
    }

    if (index < currentActiveIndex) return 'completed';
    if (index === currentActiveIndex) return 'active';
    return 'pending';
  };

  if (status === 'cancelled' || status === 'rejected') {
    return (
      <div className="bg-red-50 border border-red-100 rounded-3xl p-6 flex items-start space-x-4">
        <XCircle className="h-10 w-10 text-red-500 shrink-0" />
        <div>
          <h4 className="font-extrabold text-red-950">Booking {status === 'cancelled' ? 'Cancelled' : 'Declined'}</h4>
          <p className="text-sm text-red-700 mt-1">
            This booking contract was {status === 'cancelled' ? 'cancelled by you' : 'rejected by the equipment owner'}. No service will be rendered.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative before:absolute before:top-2 before:bottom-2 before:left-[19px] before:w-0.5 before:bg-gray-100">
      {steps.map((step, idx) => {
        const state = getStepState(step.id, idx);
        const Icon = step.icon;

        let iconClass = 'border-2 border-gray-200 bg-white text-gray-400';
        let titleClass = 'text-gray-400';
        let descClass = 'text-gray-400';

        if (state === 'completed') {
          iconClass = 'border-2 border-emerald-500 bg-emerald-500 text-white';
          titleClass = 'text-gray-900 font-bold';
          descClass = 'text-gray-500';
        } else if (state === 'active') {
          iconClass = `border-2 ${step.activeColor}`;
          titleClass = 'text-agri-950 font-extrabold text-base';
          descClass = 'text-gray-600';
        }

        return (
          <div key={step.id} className="flex items-start space-x-4 relative">
            <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 z-10 transition duration-300 ${iconClass}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="pt-0.5">
              <h4 className={`${titleClass} leading-tight`}>{step.title}</h4>
              <p className={`text-xs mt-0.5 ${descClass}`}>{step.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BookingTimeline;
