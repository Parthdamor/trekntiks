import React from 'react';
import { useParams } from 'react-router-dom';

const BookingDetails = () => {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0e1a] py-8 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Booking Details #{id}
          </h1>
          <p className="text-gray-600">Booking details will be displayed here.</p>
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;