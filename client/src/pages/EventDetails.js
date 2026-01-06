import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from 'react-query';
import { Calendar, MapPin, Clock, Users, Star, ArrowLeft, Ticket } from 'lucide-react';
import { eventsAPI, bookingsAPI, ticketTypesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import PaymentModal from '../components/Payment/PaymentModal';
import TicketSelector from '../components/TicketSelector';
import TicketTypeSelector from '../components/TicketTypes/TicketTypeSelector';
// import EnhancedReviews from '../components/Reviews/EnhancedReviews'; // REMOVED
// import VenueMap from '../components/Maps/VenueMap'; // REMOVED
import SocialActions from '../components/Social/SocialActions';
import Price from '../components/Currency/Price';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const EventDetails = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [selectedTicketType, setSelectedTicketType] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [canReview, setCanReview] = useState(false);

  // Fetch event details
  const { data: eventData, isLoading, error } = useQuery(
    ['event', id],
    () => eventsAPI.getEvent(id),
    {
      enabled: !!id,
    }
  );

  // Fetch ticket types for this event
  const { data: ticketTypesData, isLoading: ticketTypesLoading } = useQuery(
    ['ticketTypes', id],
    () => ticketTypesAPI.getTicketTypes(id),
    {
      enabled: !!id,
      onSuccess: (data) => {
        console.log('🎫 Ticket types response:', data);
        // Auto-select first ticket type
        const types = data?.data || data || [];
        if (Array.isArray(types) && types.length > 0 && !selectedTicketType) {
          setSelectedTicketType(types[0]);
        }
      },
      onError: (error) => {
        console.error('❌ Failed to fetch ticket types:', error);
        // Don't show error to user - ticket types are optional
      }
    }
  );

  // Check if user can review (has attended the event)
  const { } = useQuery(
    ['userBookings'],
    () => bookingsAPI.getMyBookings(),
    {
      enabled: !!isAuthenticated && !!eventData?.data,
      onSuccess: (data) => {
        const hasAttendedEvent = data?.data?.bookings?.some(
          booking => 
            booking.eventId === parseInt(id) && 
            booking.bookingStatus === 'confirmed' &&
            new Date(booking.event?.eventDate) < new Date()
        );
        setCanReview(hasAttendedEvent);
      }
    }
  );

  const handleBooking = () => {
    if (!isAuthenticated) {
      toast.error('Please log in to book tickets');
      return;
    }

    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = () => {
    // Invalidate all event-related queries to update ticket counts everywhere
    queryClient.invalidateQueries(['event', id]);
    queryClient.invalidateQueries(['events']);
    queryClient.invalidateQueries(['userBookings']);
    toast.success('🎉 Booking confirmed! Your tickets are ready!');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !eventData?.data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h1>
          <p className="text-gray-600 mb-6">The event you're looking for doesn't exist.</p>
          <Link to="/events" className="btn btn-primary">
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  const event = eventData.data;
  const ticketTypes = Array.isArray(ticketTypesData?.data) 
    ? ticketTypesData.data 
    : Array.isArray(ticketTypesData) 
    ? ticketTypesData 
    : [];
  const currentTicketPrice = selectedTicketType?.price || event.price;
  const totalPrice = currentTicketPrice * quantity;
  
  // Check if event is completed (past its date)
  const isEventCompleted = new Date(event.eventDate) < new Date();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-[#0a0e1a] dark:via-[#0a0e1a] dark:to-[#0f1419] particle-bg transition-colors duration-300">
      {/* Back Button */}
      <div className="glass-card border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            to="/events"
            className="inline-flex items-center text-gray-600 hover:text-primary-600 transition-all duration-300 hover:scale-105 hover:-translate-x-1"
          >
            <ArrowLeft className="h-4 w-4 mr-2 animate-float" />
            Back to Events
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Event Image */}
            <div className="glass-card rounded-2xl shadow-xl overflow-hidden mb-6 animate-scale-in-center hover-lift relative">
              {event.imageUrl ? (
                <div className="relative overflow-hidden">
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    className="w-full h-64 md:h-96 object-cover hover:scale-105 transition-transform duration-500"
                  />
                  {/* Shimmer overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-1000 ease-out"></div>
                </div>
              ) : (
                <div className="w-full h-64 md:h-96 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600 flex items-center justify-center animate-gradient-shift">
                  <Calendar className="h-24 w-24 text-white animate-float" />
                </div>
              )}
            </div>

            {/* Event Info */}
            <div className="glass-card rounded-2xl shadow-xl p-6 mb-6 animate-slide-in-elliptic-top-fwd hover-glow relative overflow-hidden">
              {/* Animated background */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary-50/30 via-white/30 to-secondary-50/30 animate-gradient-shift opacity-50"></div>
              <div className="flex items-center justify-between mb-4 relative z-10">
                <span
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                  style={{
                    backgroundColor: `${event.category?.color}20`,
                    color: event.category?.color,
                  }}
                >
                  {event.category?.name}
                </span>
                {event.averageRating > 0 && (
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-600 ml-1">
                      {event.averageRating.toFixed(1)} ({event.reviewCount} reviews)
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-start justify-between mb-4 relative z-10">
                <h1 className="text-3xl md:text-4xl font-bold text-gradient-animated flex-1 animate-typewriter">{event.title}</h1>
                <SocialActions 
                  eventId={event.id} 
                  organizerId={event.organizer?.id}
                  className="ml-4"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 relative z-10">
                <div className="flex items-center text-gray-600 animate-fade-in hover:scale-105 transition-transform duration-300">
                  <Calendar className="h-5 w-5 mr-3 animate-pulse" />
                  <div>
                    <p className="font-medium">
                      {format(new Date(event.eventDate), 'EEEE, MMMM dd, yyyy')}
                    </p>
                    <p className="text-sm">
                      {format(new Date(event.eventDate), 'h:mm a')}
                      {event.endDate && ` - ${format(new Date(event.endDate), 'h:mm a')}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center text-gray-600 animate-fade-in hover:scale-105 transition-transform duration-300" style={{animationDelay: '0.2s'}}>
                  <MapPin className="h-5 w-5 mr-3 animate-bounce" />
                  <div>
                    <p className="font-medium">{event.venue?.name}</p>
                    <p className="text-sm">
                      {event.venue?.address}, {event.venue?.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-center text-gray-600 animate-fade-in hover:scale-105 transition-transform duration-300" style={{animationDelay: '0.4s'}}>
                  <Users className="h-5 w-5 mr-3 animate-float" />
                  <div>
                    <p className="font-medium">Capacity: {event.venue?.capacity}</p>
                    <p className="text-sm">{event.availableTickets} tickets available</p>
                  </div>
                </div>

                <div className="flex items-center text-gray-600 animate-fade-in hover:scale-105 transition-transform duration-300" style={{animationDelay: '0.6s'}}>
                  <Clock className="h-5 w-5 mr-3 animate-spin" style={{animationDuration: '3s'}} />
                  <div>
                    <p className="font-medium">Organizer</p>
                    <p className="text-sm">
                      {event.organizer?.firstName} {event.organizer?.lastName}
                    </p>
                  </div>
                </div>
              </div>

              {event.ageRestriction > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <p className="text-yellow-800">
                    <strong>Age Restriction:</strong> {event.ageRestriction}+ only
                  </p>
                </div>
              )}

              <div className="prose max-w-none relative z-10">
                <h3 className="text-lg font-semibold mb-2 text-gradient-primary animate-text-glow">About This Event</h3>
                <p className="text-gray-600 animate-fade-in" style={{animationDelay: '0.8s'}}>{event.description}</p>
              </div>

              {event.tags && event.tags.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {event.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Venue Map - REMOVED */}
            {/* <div className="mb-8 animate-slide-up">
              <h2 className="text-2xl font-bold text-gradient-primary mb-4 animate-text-glow">📍 Venue Location</h2>
              <VenueMap venue={event.venue} event={event} />
            </div> */}

            {/* Reviews - REMOVED */}
            {/* <div className="mb-8 animate-slide-up" style={{animationDelay: '0.3s'}}>
              <h2 className="text-2xl font-bold text-gradient-primary mb-4 animate-text-glow">⭐ Reviews & Ratings</h2>
              <EnhancedReviews eventId={event.id} canReview={canReview} />
            </div> */}
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="glass-card rounded-2xl shadow-xl p-6 sticky top-8 animate-bounce-in-top hover-glow relative overflow-hidden">
              {/* Animated background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary-50/30 via-white/30 to-secondary-50/30 animate-gradient-shift opacity-50" style={{ zIndex: 1 }}></div>
              <div className="text-center mb-6 relative z-10">
                <div className="text-3xl font-bold text-gradient-primary mb-2 animate-heartbeat">
                  <Price amount={event.price} size="3xl" />
                </div>
                <p className="text-gray-600 animate-fade-in">per ticket</p>
              </div>

              {/* Event Status and Booking Section */}
              {isEventCompleted ? (
                /* Event Completed */
                <div className="text-center space-y-4 relative z-20">
                  <div className="bg-gray-100 border border-gray-300 rounded-lg p-6">
                    <div className="text-gray-500 mb-2">
                      <svg className="h-12 w-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Event Completed</h3>
                    <p className="text-gray-600 text-sm">
                      This event has already taken place on {format(new Date(event.eventDate), 'MMMM dd, yyyy')}
                    </p>
                  </div>
                  <button disabled className="btn btn-outline w-full opacity-50 cursor-not-allowed">
                    <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636" />
                    </svg>
                    Booking Closed
                  </button>
                </div>
              ) : event.availableTickets > 0 ? (
                /* Event Available for Booking */
                <div className="space-y-4 relative z-20">
                  {/* Ticket Types Selector */}
                  <TicketTypeSelector
                    ticketTypes={ticketTypes}
                    selectedTicketType={selectedTicketType}
                    onSelect={setSelectedTicketType}
                  />

                  {/* Ticket Quantity Selector */}
                  <div className="relative z-30">
                    <TicketSelector
                      initialQuantity={quantity}
                      onQuantityChange={setQuantity}
                      maxTickets={Math.min(100, selectedTicketType?.available_tickets || event.availableTickets || 100)}
                    />
                  </div>

                  <div className="border-t pt-4 dark:border-gray-700">
                    <div className="flex justify-between text-lg font-semibold text-gray-900 dark:text-gray-100">
                      <span>Total:</span>
                      <span><Price amount={totalPrice} size="lg" /></span>
                    </div>
                  </div>

                  <button
                    onClick={handleBooking}
                    className="btn btn-primary w-full btn-lg animate-button-pulse hover-glow hover:scale-105 transition-all duration-300 relative z-10"
                  >
                    <Ticket className="h-5 w-5 mr-2 animate-float" />
                    Book Now
                  </button>

                  {!isAuthenticated && (
                    <p className="text-sm text-gray-600 text-center">
                      <Link to="/login" className="text-primary-600 hover:underline">
                        Log in
                      </Link>{' '}
                      to book tickets
                    </p>
                  )}
                </div>
              ) : (
                /* Sold Out */
                <div className="text-center">
                  <p className="text-red-600 font-medium mb-4">Sold Out</p>
                  <button disabled className="btn btn-outline w-full opacity-50 cursor-not-allowed">
                    No Tickets Available
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        event={event}
        quantity={quantity}
        selectedTicketType={selectedTicketType}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default EventDetails;