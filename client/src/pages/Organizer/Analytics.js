import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { eventsAPI, bookingsAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import Price from '../../components/Currency/Price';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  Users, 
  Ticket,
  Eye,
  Star
} from 'lucide-react';

const OrganizerAnalytics = () => {
  const [dateRange, setDateRange] = useState('30'); // days

  // Fetch organizer's events
  const { data: eventsData, isLoading: eventsLoading } = useQuery(
    'organizerEventsAnalytics',
    () => eventsAPI.getEvents({ organizer: true, limit: 100 })
  );

  // Fetch organizer's bookings
  const { data: bookingsData, isLoading: bookingsLoading } = useQuery(
    ['organizerBookingsAnalytics', dateRange],
    () => bookingsAPI.getOrganizerBookings({ 
      limit: 1000,
      dateRange: parseInt(dateRange)
    })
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

  // Calculate analytics
  const totalEvents = events.length;
  const totalBookings = bookings.length;
  const totalRevenue = bookings.reduce((sum, booking) => 
    sum + parseFloat(booking.totalAmount || 0), 0
  );
  const totalTicketsSold = bookings.reduce((sum, booking) => 
    sum + (booking.quantity || 0), 0
  );

  // Event performance
  const eventPerformance = events.map(event => {
    const eventBookings = bookings.filter(b => b.eventId === event.id);
    const ticketsSold = eventBookings.reduce((sum, b) => sum + b.quantity, 0);
    const revenue = eventBookings.reduce((sum, b) => sum + parseFloat(b.totalAmount), 0);
    const conversionRate = event.totalTickets > 0 ? (ticketsSold / event.totalTickets) * 100 : 0;
    
    return {
      ...event,
      ticketsSold,
      revenue,
      conversionRate,
      bookingsCount: eventBookings.length
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // Top performing events
  const topEvents = eventPerformance.slice(0, 5);

  // Revenue by month (last 6 months)
  const monthlyRevenue = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    
    const monthBookings = bookings.filter(booking => {
      const bookingDate = new Date(booking.createdAt);
      return bookingDate >= monthStart && bookingDate <= monthEnd;
    });
    
    const monthRevenue = monthBookings.reduce((sum, b) => sum + parseFloat(b.totalAmount), 0);
    
    monthlyRevenue.push({
      month: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      revenue: monthRevenue,
      bookings: monthBookings.length
    });
  }

  // Category performance
  const categoryStats = {};
  events.forEach(event => {
    const category = event.category?.name || 'Other';
    if (!categoryStats[category]) {
      categoryStats[category] = {
        events: 0,
        revenue: 0,
        ticketsSold: 0
      };
    }
    
    const eventBookings = bookings.filter(b => b.eventId === event.id);
    categoryStats[category].events += 1;
    categoryStats[category].revenue += eventBookings.reduce((sum, b) => sum + parseFloat(b.totalAmount), 0);
    categoryStats[category].ticketsSold += eventBookings.reduce((sum, b) => sum + b.quantity, 0);
  });

  const categoryPerformance = Object.entries(categoryStats).map(([name, stats]) => ({
    name,
    ...stats
  })).sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Insights</h1>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="input w-48"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </div>

        {/* Key Metrics */}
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
                <DollarSign className="h-6 w-6 text-green-600" />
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
                <Ticket className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Tickets Sold</h3>
                <p className="text-2xl font-bold text-gray-900">{totalTicketsSold}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Users className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Total Bookings</h3>
                <p className="text-2xl font-bold text-gray-900">{totalBookings}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Revenue Trend */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Revenue Trend
            </h2>
            <div className="space-y-4">
              {monthlyRevenue.map((month, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{month.month}</span>
                  <div className="flex items-center space-x-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ 
                          width: `${Math.max(5, (month.revenue / Math.max(...monthlyRevenue.map(m => m.revenue))) * 100)}%` 
                        }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-900 w-20 text-right">
                      <Price amount={month.revenue} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Category Performance */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Category Performance
            </h2>
            <div className="space-y-4">
              {categoryPerformance.map((category, index) => (
                <div key={index} className="border-b pb-3 last:border-b-0">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-900">{category.name}</span>
                    <span className="text-sm font-semibold text-gray-700">
                      <Price amount={category.revenue} />
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>{category.events} events</span>
                    <span>{category.ticketsSold} tickets sold</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Performing Events */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Star className="h-5 w-5 mr-2" />
            Top Performing Events
          </h2>
          {topEvents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Event
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Revenue
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tickets Sold
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Conversion Rate
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bookings
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {topEvents.map((event) => (
                    <tr key={event.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            {event.imageUrl ? (
                              <img
                                className="h-10 w-10 rounded-lg object-cover"
                                src={event.imageUrl}
                                alt={event.title}
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center">
                                <Calendar className="h-5 w-5 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {event.title}
                            </div>
                            <div className="text-sm text-gray-500">
                              {event.category?.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        <Price amount={event.revenue} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {event.ticketsSold} / {event.totalTickets}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${Math.min(100, event.conversionRate)}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-900">
                            {event.conversionRate.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {event.bookingsCount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => window.open(`/events/${event.id}`, '_blank')}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="View Event"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No event data available yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizerAnalytics;