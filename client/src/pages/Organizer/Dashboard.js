import React from 'react';
import { useQuery } from 'react-query';
import { eventsAPI, bookingsAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import Price from '../../components/Currency/Price';
import { Calendar, Ticket, DollarSign, Users } from 'lucide-react';

const OrganizerDashboard = () => {
  // Fetch organizer's events
  const { data: eventsData, isLoading: eventsLoading } = useQuery(
    'organizerEvents',
    () => eventsAPI.getEvents({ organizer: true })
  );

  // Fetch organizer's bookings
  const { data: bookingsData, isLoading: bookingsLoading } = useQuery(
    'organizerBookings',
    () => bookingsAPI.getOrganizerBookings({ limit: 100 })
  );

  if (eventsLoading || bookingsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const events = eventsData?.data?.events || [];
  const bookings = bookingsData?.data?.bookings || [];

  // Calculate stats
  const totalEvents = events.length;
  const totalBookings = bookings.length;
  const totalRevenue = bookings.reduce((sum, booking) => sum + parseFloat(booking.totalAmount || 0), 0);
  const totalTicketsSold = bookings.reduce((sum, booking) => sum + (booking.quantity || 0), 0);

  const upcomingEvents = events.filter(event => new Date(event.eventDate) > new Date());
  const recentBookings = bookings.slice(0, 5);

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Organizer Dashboard</h1>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Total Events</h3>
                <p className="text-2xl font-bold text-gray-900">{totalEvents}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Ticket className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Total Bookings</h3>
                <p className="text-2xl font-bold text-gray-900">{totalBookings}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Total Revenue</h3>
                <p className="text-2xl font-bold text-gray-900">
                  <Price amount={totalRevenue} size="2xl" />
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Tickets Sold</h3>
                <p className="text-2xl font-bold text-gray-900">{totalTicketsSold}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upcoming Events */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Events</h2>
            {upcomingEvents.length > 0 ? (
              <div className="space-y-4">
                {upcomingEvents.slice(0, 5).map((event) => (
                  <div key={event.id} className="flex items-center space-x-4 p-3 border rounded-lg">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{event.title}</h3>
                      <p className="text-sm text-gray-500">
                        {new Date(event.eventDate).toLocaleDateString()} • {event.availableTickets}/{event.totalTickets} tickets left
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No upcoming events</p>
            )}
          </div>

          {/* Recent Bookings */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Bookings</h2>
            {recentBookings.length > 0 ? (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h3 className="font-medium text-gray-900">{booking.eventTitle}</h3>
                      <p className="text-sm text-gray-500">
                        {booking.customerName} • {booking.quantity} tickets
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">${booking.totalAmount}</p>
                      <p className="text-sm text-gray-500">{booking.bookingReference}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No recent bookings</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizerDashboard;