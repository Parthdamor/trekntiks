import React from 'react';
import { useQuery } from 'react-query';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import Price from '../../components/Currency/Price';

const Dashboard = () => {
  const { data: dashboardData, isLoading } = useQuery(
    'adminDashboard',
    () => adminAPI.getDashboard()
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const stats = dashboardData?.data || {};

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Users</h3>
            <p className="text-3xl font-bold text-primary-600">{stats.totalUsers || 0}</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Events</h3>
            <p className="text-3xl font-bold text-primary-600">{stats.totalEvents || 0}</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Bookings</h3>
            <p className="text-3xl font-bold text-primary-600">{stats.totalBookings || 0}</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Revenue</h3>
            <p className="text-3xl font-bold text-primary-600">
              <Price amount={stats.totalRevenue || 0} size="3xl" />
            </p>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Bookings</h2>
          {stats.recentBookings && stats.recentBookings.length > 0 ? (
            <div className="space-y-4">
              {stats.recentBookings.map((booking) => (
                <div key={booking.id} className="border-b pb-4">
                  <p className="font-medium">{booking.eventTitle}</p>
                  <p className="text-sm text-gray-600">
                    {booking.customerName} - ${booking.amount} - {booking.reference}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600">No recent bookings</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;