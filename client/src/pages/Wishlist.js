import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { Heart, Calendar, MapPin, Star, Trash2, Share2 } from 'lucide-react';
import { socialAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import SocialActions from '../components/Social/SocialActions';
import { format } from 'date-fns';

const Wishlist = () => {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch wishlist
  const { data: wishlistData, isLoading } = useQuery(
    ['wishlist', currentPage],
    () => socialAPI.getWishlist({ page: currentPage, limit: 12 }),
    {
      keepPreviousData: true,
    }
  );

  const events = wishlistData?.data?.events || [];
  const pagination = wishlistData?.data?.pagination || {};

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0e1a] py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Heart className="h-8 w-8 text-red-500 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
          </div>
          <p className="text-gray-600">
            Events you've saved for later. Never miss out on your favorite events!
          </p>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">
              Your wishlist is empty
            </h3>
            <p className="text-gray-600 mb-6">
              Start adding events to your wishlist to keep track of events you're interested in.
            </p>
            <Link to="/events" className="btn btn-primary">
              Browse Events
            </Link>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">
                    {pagination.totalEvents || 0}
                  </div>
                  <div className="text-sm text-gray-600">Saved Events</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {events.filter(event => new Date(event.eventDate) > new Date()).length}
                  </div>
                  <div className="text-sm text-gray-600">Upcoming Events</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {events.filter(event => event.category?.name).length}
                  </div>
                  <div className="text-sm text-gray-600">Different Categories</div>
                </div>
              </div>
            </div>

            {/* Events Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100"
                >
                  <div className="relative">
                    <Link to={`/events/${event.id}`}>
                      {event.imageUrl ? (
                        <img
                          src={event.imageUrl}
                          alt={event.title}
                          className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-48 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                          <Calendar className="h-12 w-12 text-white" />
                        </div>
                      )}
                    </Link>
                    
                    {/* Wishlist indicator */}
                    <div className="absolute top-3 right-3">
                      <div className="bg-red-500 text-white p-2 rounded-full">
                        <Heart className="h-4 w-4 fill-current" />
                      </div>
                    </div>

                    {/* Added date */}
                    <div className="absolute bottom-3 left-3">
                      <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                        Added {format(new Date(event.addedToWishlist), 'MMM dd')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${event.category?.color}20`,
                          color: event.category?.color,
                        }}
                      >
                        {event.category?.name}
                      </span>
                      {event.isFeatured && (
                        <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded">
                          Featured
                        </span>
                      )}
                    </div>
                    
                    <Link to={`/events/${event.id}`}>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-primary-600 transition-colors line-clamp-2">
                        {event.title}
                      </h3>
                    </Link>
                    
                    <div className="space-y-1 mb-4">
                      <div className="flex items-center text-gray-600">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span className="text-sm">
                          {format(new Date(event.eventDate), 'MMM dd, yyyy • h:mm a')}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span className="text-sm">
                          {event.venue?.name}, {event.venue?.city}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <span className="text-xl font-bold text-primary-600">
                          ${event.price}
                        </span>
                        <span className="text-gray-500 text-sm ml-1">per ticket</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {event.availableTickets} left
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <Link
                        to={`/events/${event.id}`}
                        className="btn btn-primary btn-sm flex-1 mr-2"
                      >
                        View Details
                      </Link>
                      <SocialActions 
                        eventId={event.id} 
                        organizerId={event.organizer?.id}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={!pagination.hasPrev}
                    className="btn btn-outline disabled:opacity-50"
                  >
                    Previous
                  </button>
                  
                  <span className="px-4 py-2 text-sm text-gray-600">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                  
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={!pagination.hasNext}
                    className="btn btn-outline disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Wishlist;