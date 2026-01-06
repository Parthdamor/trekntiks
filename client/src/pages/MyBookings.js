import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  Ticket, 
  Filter, 
  Search, 
  Download,
  Share2,
  QrCode,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  CreditCard
} from 'lucide-react';
import { bookingsAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import ticketService from '../services/ticketService';
import QRTicket from '../components/Tickets/QRTicket';
import Price from '../components/Currency/Price';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const MyBookings = () => {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showQRModal, setShowQRModal] = useState(null);

  const { data: bookingsData, isLoading } = useQuery(
    ['myBookings', statusFilter, searchTerm],
    () => bookingsAPI.getMyBookings({ 
      status: statusFilter !== 'all' ? statusFilter : undefined,
      search: searchTerm 
    }),
    {
      keepPreviousData: true,
    }
  );

  const bookings = bookingsData?.data?.bookings || [];

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'pending':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleDownloadTicket = async (booking, ticketNumber = null) => {
    try {
      await ticketService.downloadTicket(booking, ticketNumber);
      const message = ticketNumber 
        ? `Ticket ${ticketNumber} downloaded successfully!`
        : 'All tickets downloaded successfully!';
      toast.success(message);
    } catch (error) {
      toast.error('Failed to download ticket');
    }
  };

  const handleShareTicket = async (booking, ticketNumber = null) => {
    try {
      await ticketService.shareTicket(booking, ticketNumber);
      const message = ticketNumber 
        ? `Ticket ${ticketNumber} shared successfully!`
        : 'All tickets shared successfully!';
      toast.success(message);
    } catch (error) {
      toast.error('Failed to share ticket');
    }
  };

  const handleShowQR = async (booking) => {
    try {
      const qrCode = await ticketService.generateTicketQR(booking);
      setShowQRModal({ booking, qrCode });
    } catch (error) {
      toast.error('Failed to generate QR code');
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesStatus = statusFilter === 'all' || booking.bookingStatus === statusFilter;
    const matchesSearch = !searchTerm || 
      booking.event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.bookingReference.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0e1a] py-8 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
          <div className="text-sm text-gray-600">
            {bookings.length} total booking{bookings.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by event name or booking reference..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-10 w-full"
                />
              </div>
            </div>
            <div className="sm:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input w-full"
              >
                <option value="all">All Status</option>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Ticket className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {bookings.length === 0 ? 'No bookings yet' : 'No bookings match your filters'}
            </h3>
            <p className="text-gray-600 mb-6">
              {bookings.length === 0 
                ? 'Start exploring events and book your first ticket!'
                : 'Try adjusting your search or filter criteria'
              }
            </p>
            {bookings.length === 0 && (
              <a href="/events" className="btn btn-primary">
                Browse Events
              </a>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    {/* Event Info */}
                    <div className="flex-1 mb-4 lg:mb-0">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-xl font-semibold text-gray-900 mb-1">
                          {booking.event.title}
                        </h3>
                        <div className="flex items-center ml-4">
                          {getStatusIcon(booking.bookingStatus)}
                          <span className={`ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.bookingStatus)}`}>
                            {booking.bookingStatus.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          <span>
                            {format(new Date(booking.event.eventDate), 'EEEE, MMM dd, yyyy')}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-2" />
                          <span>
                            {format(new Date(booking.event.eventDate), 'h:mm a')}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>{booking.event.venue?.name}</span>
                        </div>
                        <div className="flex items-center">
                          <Ticket className="h-4 w-4 mr-2" />
                          <span>{booking.quantity} ticket{booking.quantity > 1 ? 's' : ''}</span>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-4 text-sm">
                        <span className="text-gray-600">
                          <strong>Reference:</strong> {booking.bookingReference}
                        </span>
                        <span className="text-gray-600">
                          <strong>Total:</strong> <Price amount={parseFloat(booking.totalAmount)} />
                        </span>
                        {booking.paymentMethod && (
                          <span className="text-gray-600 flex items-center">
                            <CreditCard className="h-3 w-3 mr-1" />
                            {booking.paymentMethod.toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    {booking.bookingStatus === 'confirmed' && (
                      <div className="flex flex-wrap gap-2 lg:ml-6">
                        {/* Download All Tickets */}
                        <button
                          onClick={() => handleDownloadTicket(booking)}
                          className="btn btn-outline btn-sm"
                          title="Download All Tickets PDF"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download All
                        </button>
                        
                        {/* Share All Tickets */}
                        <button
                          onClick={() => handleShareTicket(booking)}
                          className="btn btn-outline btn-sm"
                          title="Share All Tickets"
                        >
                          <Share2 className="h-4 w-4 mr-1" />
                          Share All
                        </button>

                        {/* Individual Ticket Actions (if multiple tickets) */}
                        {booking.quantity > 1 && (
                          <div className="relative group">
                            <button className="btn btn-primary btn-sm">
                              <Ticket className="h-4 w-4 mr-1" />
                              Individual Tickets
                            </button>
                            <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                              <div className="p-2">
                                <div className="text-xs text-gray-500 mb-2 px-2">Share individual tickets:</div>
                                {Array.from({ length: booking.quantity }, (_, i) => i + 1).map(ticketNum => (
                                  <div key={ticketNum} className="flex items-center justify-between py-1 px-2 hover:bg-gray-50 rounded">
                                    <span className="text-sm">Ticket {ticketNum}</span>
                                    <div className="flex gap-1">
                                      <button
                                        onClick={() => handleDownloadTicket(booking, ticketNum)}
                                        className="p-1 text-gray-500 hover:text-blue-600"
                                        title={`Download Ticket ${ticketNum}`}
                                      >
                                        <Download className="h-3 w-3" />
                                      </button>
                                      <button
                                        onClick={() => handleShareTicket(booking, ticketNum)}
                                        className="p-1 text-gray-500 hover:text-green-600"
                                        title={`Share Ticket ${ticketNum}`}
                                      >
                                        <Share2 className="h-3 w-3" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <button
                          onClick={() => handleShowQR(booking)}
                          className="btn btn-outline btn-sm"
                          title="Show QR Code"
                        >
                          <QrCode className="h-4 w-4 mr-1" />
                          QR Code
                        </button>
                        <a
                          href={`/events/${booking.event.id}`}
                          className="btn btn-outline btn-sm"
                          title="View Event"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Event
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Event Image */}
                {booking.event.imageUrl && (
                  <div className="h-32 bg-gray-200">
                    <img
                      src={booking.event.imageUrl}
                      alt={booking.event.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* QR Code Modal */}
        {showQRModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Ticket QR Code
                </h3>
                <div className="mb-4">
                  <img
                    src={showQRModal.qrCode}
                    alt="Ticket QR Code"
                    className="mx-auto"
                  />
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Show this QR code at the venue for entry
                </p>
                <div className="text-xs text-gray-500 mb-4">
                  <p><strong>Event:</strong> {showQRModal.booking.event.title}</p>
                  <p><strong>Reference:</strong> {showQRModal.booking.bookingReference}</p>
                  <p><strong>Tickets:</strong> {showQRModal.booking.quantity}</p>
                </div>
                <button
                  onClick={() => setShowQRModal(null)}
                  className="btn btn-primary w-full"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;