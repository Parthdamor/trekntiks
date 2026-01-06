import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Filter, 
  Calendar, 
  MapPin, 
  Star,
  Heart,
  Share2,
  DollarSign,
  Users,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { eventsAPI, categoriesAPI, socialAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import Price from '../components/Currency/Price';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Events = () => {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [sortBy, setSortBy] = useState('date');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [location, setLocation] = useState('');
  const [wishlistEvents, setWishlistEvents] = useState(new Set());

  // Fetch events
  const { data: eventsData, isLoading: eventsLoading } = useQuery(
    ['events', { 
      search: searchQuery, 
      category: selectedCategory, 
      page: currentPage,
      sortBy,
      priceRange,
      dateRange,
      location
    }],
    async () => {
      console.log('🔍 Fetching events with filters:', {
        search: searchQuery, 
        category: selectedCategory, 
        page: currentPage,
        sortBy,
        priceRange,
        dateRange,
        location
      });
      
      const result = await eventsAPI.getEvents({ 
        search: searchQuery, 
        category: selectedCategory, 
        page: currentPage,
        limit: 12,
        upcoming: false, // Show all events (past + future)
        sortBy,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        startDate: dateRange.start,
        endDate: dateRange.end,
        location
      });
      
      console.log('📊 Events API result:', result.data);
      return result;
    },
    {
      keepPreviousData: true,
    }
  );

  // Fetch categories
  const { data: categoriesData } = useQuery(
    'categories',
    () => categoriesAPI.getCategories()
  );

  // Fetch user's wishlist to show liked events
  const { data: wishlistData } = useQuery(
    'userWishlist',
    () => socialAPI.getWishlist({ limit: 100 }),
    {
      enabled: isAuthenticated,
      onSuccess: (data) => {
        const wishlistedEventIds = new Set(
          data?.data?.events?.map(event => event.id) || []
        );
        setWishlistEvents(wishlistedEventIds);
      }
    }
  );

  // Wishlist mutations
  const addToWishlistMutation = useMutation(
    (eventId) => socialAPI.addToWishlist(eventId),
    {
      onSuccess: (_, eventId) => {
        setWishlistEvents(prev => new Set([...prev, eventId]));
        queryClient.invalidateQueries('userWishlist');
        toast.success('Added to wishlist!');
      },
      onError: (error) => {
        console.error('❌ Add to wishlist error:', error);
        console.error('❌ Error response:', error.response?.data);
        const errorMessage = error.response?.data?.message || 'Failed to add to wishlist';
        toast.error(errorMessage);
      },
    }
  );

  const removeFromWishlistMutation = useMutation(
    (eventId) => socialAPI.removeFromWishlist(eventId),
    {
      onSuccess: (_, eventId) => {
        setWishlistEvents(prev => {
          const newSet = new Set(prev);
          newSet.delete(eventId);
          return newSet;
        });
        queryClient.invalidateQueries('userWishlist');
        toast.success('Removed from wishlist');
      },
      onError: (error) => {
        console.error('❌ Remove from wishlist error:', error);
        console.error('❌ Error response:', error.response?.data);
        const errorMessage = error.response?.data?.message || 'Failed to remove from wishlist';
        toast.error(errorMessage);
      },
    }
  );

  // Share mutation
  const shareEventMutation = useMutation(
    ({ eventId, platform }) => socialAPI.shareEvent(eventId, platform),
    {
      onSuccess: (response, { platform }) => {
        if (platform === 'copy') {
          navigator.clipboard.writeText(response.data.eventUrl);
          toast.success('Link copied to clipboard!');
        } else {
          window.open(response.data.shareUrl, '_blank', 'width=600,height=400');
        }
      },
      onError: (error) => {
        console.error('❌ Share event error:', error);
        console.error('❌ Error response:', error.response?.data);
        const errorMessage = error.response?.data?.message || 'Failed to share event';
        toast.error(errorMessage);
      },
    }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setSearchParams({ search: searchQuery, category: selectedCategory });
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    setSearchParams({ search: searchQuery, category });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setPriceRange({ min: '', max: '' });
    setDateRange({ start: '', end: '' });
    setLocation('');
    setSortBy('date');
    setCurrentPage(1);
    setSearchParams({});
  };

  const hasActiveFilters = searchQuery || selectedCategory || priceRange.min || priceRange.max || 
                          dateRange.start || dateRange.end || location || sortBy !== 'date';

  const events = eventsData?.data?.events || [];
  const pagination = eventsData?.data?.pagination || {};
  const categories = categoriesData?.data || [];

  // Handle wishlist toggle
  const handleWishlistToggle = (eventId, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please log in to add events to wishlist');
      return;
    }

    if (wishlistEvents.has(eventId)) {
      removeFromWishlistMutation.mutate(eventId);
    } else {
      addToWishlistMutation.mutate(eventId);
    }
  };

  // Handle share
  const handleShare = (eventId, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // For now, just copy the link
    shareEventMutation.mutate({ eventId, platform: 'copy' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-[#0a0e1a] dark:via-[#0a0e1a] dark:to-[#0f1419] py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 relative">
          {/* Floating background elements */}
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-gradient-to-br from-primary-400/20 to-secondary-400/20 rounded-full animate-morphing-blob"></div>
          <div className="absolute -top-5 -right-5 w-24 h-24 bg-gradient-to-br from-secondary-400/20 to-primary-400/20 rounded-full animate-floating-elements"></div>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gradient-animated mb-4 animate-bounce-in-top relative z-10">
            ✨ Discover Amazing Events
          </h1>
          <p className="text-lg text-gray-600 animate-fade-in relative z-10" style={{animationDelay: '0.3s'}}>
            🎭 Find your next unforgettable experience from thousands of events
          </p>
          
          {/* Search and Filters */}
          <div className="glass-card rounded-2xl shadow-xl p-6 mb-6 border border-white/30 animate-slide-in-elliptic-top-fwd hover-glow relative overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary-50/50 via-white/50 to-secondary-50/50 animate-gradient-shift opacity-30"></div>
            <form onSubmit={handleSearch} className="space-y-4 relative z-10">
              {/* Main Search Row */}
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search events, artists, venues..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input w-full"
                  />
                </div>
                
                <select
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="input md:w-48"
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input md:w-48"
                >
                  <option value="date">📅 Sort by Date</option>
                  <option value="price_low">💰 Price: Low to High</option>
                  <option value="price_high">💰 Price: High to Low</option>
                  <option value="date_newest">🆕 Newest Events</option>
                  <option value="date_oldest">⏰ Oldest Events</option>
                  <option value="popularity">🔥 Most Popular</option>
                  <option value="rating">⭐ Highest Rated</option>
                  <option value="alphabetical">🔤 A to Z</option>
                  <option value="created">📝 Recently Added</option>
                </select>
                
                <button
                  type="button"
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="btn btn-outline"
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Advanced
                </button>
              </div>

              {/* Advanced Filters */}
              {showAdvancedFilters && (
                <div className="border-t pt-4 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Price Range */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price Range
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          placeholder="Min"
                          value={priceRange.min}
                          onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                          className="input flex-1"
                        />
                        <input
                          type="number"
                          placeholder="Max"
                          value={priceRange.max}
                          onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                          className="input flex-1"
                        />
                      </div>
                    </div>

                    {/* Date Range */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date Range
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={dateRange.start}
                          onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                          className="input flex-1"
                        />
                        <input
                          type="date"
                          value={dateRange.end}
                          onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                          className="input flex-1"
                        />
                      </div>
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Location
                      </label>
                      <input
                        type="text"
                        placeholder="City or venue"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="input w-full"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-2 justify-between">
                <div className="flex gap-2">
                  <button type="submit" className="btn btn-primary animate-button-pulse hover-glow">
                    <Filter className="h-4 w-4 mr-2" />
                    Apply Filters
                  </button>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="btn btn-outline"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Clear All
                    </button>
                  )}
                </div>
                
                <div className="text-sm text-gray-600">
                  {eventsData?.data?.pagination?.totalEvents || 0} events found
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Events Grid */}
        {eventsLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
            <p className="text-gray-600">Try adjusting your search criteria</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {events.map((event, index) => {
                // Check if event is completed (past its date)
                const isEventCompleted = new Date(event.eventDate) < new Date();
                
                return (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className={`group glass-card rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-white/20 hover:border-primary-200 hover-lift relative animate-scale-in-center animate-stagger-${Math.min(index % 5 + 1, 5)} ${isEventCompleted ? 'opacity-60 grayscale hover:grayscale-0' : ''}`}
                  style={{animationDelay: `${index * 0.1}s`}}
                >
                  <div className="aspect-w-16 aspect-h-9 relative overflow-hidden">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600 flex items-center justify-center animate-gradient-shift">
                        <Calendar className="h-12 w-12 text-white animate-float" />
                      </div>
                    )}
                    {/* Shimmer effect on hover */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out"></div>
                  </div>
                  
                  <div className="p-6">
                    {/* Event Completed Badge */}
                    {isEventCompleted && (
                      <div className="mb-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-600">
                          <svg className="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Event Completed
                        </span>
                      </div>
                    )}
                    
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
                      {event.averageRating > 0 && (
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-600 ml-1">
                            {event.averageRating.toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-gradient-primary transition-all duration-300 line-clamp-2 animate-text-glow">
                      {event.title}
                    </h3>
                    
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
                    
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <span className={`text-xl font-bold animate-heartbeat ${isEventCompleted ? 'text-gray-500' : 'text-gradient-primary'}`}>
                          <Price amount={event.price} size="xl" />
                        </span>
                        <span className="text-gray-500 text-sm ml-1">per ticket</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        {isEventCompleted ? 'Completed' : `${event.availableTickets} left`}
                      </div>
                    </div>

                    {/* Social Actions */}
                    <div className="pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={(e) => handleWishlistToggle(event.id, e)}
                            className={`flex items-center transition-all duration-300 p-1 hover:scale-125 ${
                              wishlistEvents.has(event.id)
                                ? 'text-red-500 hover:text-red-600 animate-heartbeat'
                                : 'text-gray-500 hover:text-red-500'
                            }`}
                            title={wishlistEvents.has(event.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                            disabled={addToWishlistMutation.isLoading || removeFromWishlistMutation.isLoading}
                          >
                            <Heart className={`h-4 w-4 ${wishlistEvents.has(event.id) ? 'fill-current animate-pulse' : ''}`} />
                          </button>
                          <button
                            onClick={(e) => handleShare(event.id, e)}
                            className="flex items-center text-gray-500 hover:text-blue-500 transition-all duration-300 p-1 hover:scale-125 hover:rotate-12"
                            title="Share Event"
                            disabled={shareEventMutation.isLoading}
                          >
                            <Share2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex items-center text-gray-500 text-xs">
                          <Users className="h-3 w-3 mr-1" />
                          <span>{event.wishlistCount || 0} interested</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
                );
              })}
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

export default Events;