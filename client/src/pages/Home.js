import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Search, Calendar, MapPin, Star, ArrowRight, Music, Gamepad2, Laugh, Theater } from 'lucide-react';
import { eventsAPI, categoriesAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import Price from '../components/Currency/Price';
import { format } from 'date-fns';

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch featured events
  const { data: eventsData, isLoading: eventsLoading } = useQuery(
    'featuredEvents',
    () => eventsAPI.getEvents({ featured: true, limit: 6, upcoming: false }),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Fetch categories
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery(
    'categories',
    () => categoriesAPI.getCategoriesWithCounts(),
    {
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleCategoryClick = (categoryName) => {
    navigate(`/events?category=${encodeURIComponent(categoryName)}`);
  };

  const categoryIcons = {
    'Music & Concerts': Music,
    'Sports & Games': Gamepad2,
    'Comedy & Standup': Laugh,
    'Theater & Arts': Theater,
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0e1a] transition-colors duration-300">
      {/* Hero Section - EventFlow Style - Dark Theme */}
      <section className="relative bg-gradient-to-br from-gray-900 via-slate-900 to-gray-950 dark:from-black dark:via-gray-900 dark:to-black text-white overflow-hidden min-h-[600px] flex items-center justify-center">
        {/* Background Image with Overlay - Dark theme only */}
        <div className="absolute inset-0 dark:block hidden">
          <img
            src="/hero-image.png"
            alt="Event Background"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-purple-900/40 to-black/80"></div>
        </div>

        {/* Light theme gradient background */}
        <div className="absolute inset-0 dark:hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50"></div>

        {/* Enhanced Animated Background Elements - Purple/Violet Theme */}
        <div className="absolute inset-0 opacity-20 dark:opacity-20">
          <div className="absolute top-10 left-10 w-64 md:w-96 h-64 md:h-96 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-40 animate-floating-elements"></div>
          <div className="absolute top-20 right-10 md:right-20 w-56 md:w-80 h-56 md:h-80 bg-violet-400 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-float" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-20 left-1/3 w-48 md:w-72 h-48 md:h-72 bg-fuchsia-500 rounded-full mix-blend-screen filter blur-3xl opacity-25 animate-particle-float" style={{ animationDelay: '4s' }}></div>
        </div>

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center z-10">
          {/* Small badge */}
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-purple-500/20 dark:bg-purple-500/20 backdrop-blur-sm border border-purple-400/30 dark:border-purple-400/30 mb-6 animate-fade-in">
            <span className="text-sm text-purple-700 dark:text-purple-200">🎉 Discover 18,000+ Events Near You</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-5 animate-bounce-in-top leading-tight tracking-tight">
            <span className="inline text-gray-900 dark:text-white">Unforgettable </span>
            <span className="inline bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 dark:from-purple-400 dark:via-pink-400 dark:to-purple-400 bg-clip-text text-transparent animate-gradient-shift" style={{ backgroundSize: '200% 200%' }}>
              Experiences
            </span>
            <br />
            <span className="inline text-gray-900 dark:text-white">Await You</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg mb-8 text-gray-700 dark:text-gray-300 max-w-3xl mx-auto animate-fade-in leading-relaxed" style={{ animationDelay: '0.3s' }}>
            From electrifying concerts to intimate cultural gatherings. Book tickets to the world's best events in seconds.
          </p>

          {/* Search Bar - Inline */}
          <form onSubmit={handleSearch} className="max-w-5xl mx-auto mb-8 animate-scale-in-center" style={{ animationDelay: '0.5s' }}>
            <div className="flex flex-col sm:flex-row gap-3 items-stretch">
              {/* Search Input */}
              <div className="relative flex-1">
                <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search events, artists, venues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 text-base text-gray-900 dark:text-white bg-white dark:bg-black/30 backdrop-blur-xl rounded-2xl focus:outline-none placeholder-gray-400 dark:placeholder-gray-400 border border-gray-300 dark:border-white/20 focus:border-purple-400 dark:focus:border-purple-400/50 transition-all hover:bg-gray-50 dark:hover:bg-black/40 shadow-lg dark:shadow-none"
                />
              </div>

              {/* All Cities Button */}
              <button
                type="button"
                className="flex items-center justify-center gap-2 px-6 py-4 text-gray-900 dark:text-white bg-white dark:bg-black/30 backdrop-blur-xl rounded-2xl border border-gray-300 dark:border-white/20 hover:bg-gray-50 dark:hover:bg-black/40 transition-all whitespace-nowrap shadow-lg dark:shadow-none"
              >
                <MapPin className="h-4 w-4" />
                <span className="text-sm font-medium">All Cities</span>
              </button>

              {/* Any Date Button */}
              <button
                type="button"
                className="flex items-center justify-center gap-2 px-6 py-4 text-gray-900 dark:text-white bg-white dark:bg-black/30 backdrop-blur-xl rounded-2xl border border-gray-300 dark:border-white/20 hover:bg-gray-50 dark:hover:bg-black/40 transition-all whitespace-nowrap shadow-lg dark:shadow-none"
              >
                <Calendar className="h-4 w-4" />
                <span className="text-sm font-medium">Any Date</span>
              </button>

              {/* Search Button */}
              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-2xl font-semibold transition-all shadow-lg hover:shadow-xl hover:scale-105 whitespace-nowrap"
              >
                <Search className="h-4 w-4" />
                <span className="text-sm">Search</span>
              </button>
            </div>
          </form>

          {/* Quick Links */}
          <div className="flex flex-wrap justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.7s' }}>
            <button className="px-6 py-2 rounded-full bg-white dark:bg-white/10 backdrop-blur-sm border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/20 transition-all shadow-md dark:shadow-none">
              Trending
            </button>
            <button className="px-6 py-2 rounded-full bg-white dark:bg-white/10 backdrop-blur-sm border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/20 transition-all shadow-md dark:shadow-none">
              This Weekend
            </button>
            <button className="px-6 py-2 rounded-full bg-white dark:bg-white/10 backdrop-blur-sm border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/20 transition-all shadow-md dark:shadow-none">
              Near Me
            </button>
            <button className="px-6 py-2 rounded-full bg-white dark:bg-white/10 backdrop-blur-sm border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/20 transition-all shadow-md dark:shadow-none">
              Under ₹500
            </button>
          </div>
        </div>
      </section>

      {/* Remove old search section - it's now integrated in hero */}

      {/* Categories Section - Mobile Optimized */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white dark:bg-gray-800 relative transition-colors duration-300">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-5 dark:opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(37 99 235) 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Mobile-optimized heading */}
          <div className="text-center mb-10 sm:mb-12 lg:mb-16 animate-fade-in">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4 bg-gradient-to-r from-primary-600 to-primary-800 dark:from-primary-400 dark:to-primary-600 bg-clip-text text-transparent">
              Event Categories
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto font-light px-4 sm:px-0">
              Explore different types of events
            </p>
          </div>

          {categoriesLoading ? (
            <div className="flex justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            /* Mobile: 2 cols, Tablet: 2 cols, Desktop: 4 cols */
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
              {categoriesData?.data?.map((category, idx) => {
                const IconComponent = categoryIcons[category.name] || Calendar;
                return (
                  <div
                    key={category.id}
                    onClick={() => handleCategoryClick(category.name)}
                    className="group relative bg-white dark:bg-gray-800 rounded-2xl sm:rounded-3xl shadow-md hover:shadow-xl sm:hover:shadow-2xl transition-all duration-500 cursor-pointer border border-gray-100 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600 overflow-hidden transform active:scale-95 sm:hover:-translate-y-3 animate-scale-in-center"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    {/* Animated gradient background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    {/* Shine effect on hover (desktop only) */}
                    <div className="hidden sm:block absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                    {/* Mobile-optimized padding */}
                    <div className="relative p-4 sm:p-6 md:p-8 text-center">
                      <div className="relative mb-3 sm:mb-4 md:mb-6 flex justify-center">
                        <div
                          className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl sm:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all duration-500 shadow-md sm:shadow-lg group-hover:shadow-xl relative"
                          style={{ backgroundColor: `${category.color}10` }}
                        >
                          {/* Pulsing ring on hover */}
                          <div className="absolute inset-0 rounded-xl sm:rounded-2xl opacity-0 group-hover:opacity-100 group-hover:animate-pulse-ring" style={{ backgroundColor: `${category.color}30` }}></div>

                          <IconComponent
                            className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 relative z-10 transform group-hover:rotate-12 transition-transform duration-500"
                            style={{ color: category.color }}
                          />
                        </div>
                      </div>

                      {/* Mobile-friendly text sizes */}
                      <h3 className="text-sm sm:text-base md:text-xl font-bold text-gray-900 dark:text-gray-100 mb-2 sm:mb-3 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-300 leading-tight">
                        {category.name}
                      </h3>

                      {/* Hide description on mobile, show on tablet+ */}
                      <p className="hidden sm:block text-gray-500 dark:text-gray-400 mb-4 md:mb-6 text-xs md:text-sm leading-relaxed h-8 md:h-10 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors duration-300">
                        {category.description}
                      </p>

                      <div className="flex items-center justify-center">
                        <span
                          className="inline-flex items-center px-2.5 py-1.5 sm:px-3 sm:py-2 md:px-4 md:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 transform group-hover:scale-105"
                          style={{
                            backgroundColor: `${category.color}15`,
                            color: category.color
                          }}
                        >
                          {category.eventCount} events
                          <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-1 sm:ml-2 transform group-hover:translate-x-1 transition-transform duration-300" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Featured Events Section - Mobile Optimized */}
      <section className="py-12 sm:py-16 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Mobile-friendly header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 sm:mb-10 md:mb-12 gap-4">
            <div>
              <h2 className="text-3xl sm:text-4xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2 sm:mb-4">
                Featured Events
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400">
                Don't miss these amazing upcoming events
              </p>
            </div>
            <Link
              to="/events"
              className="hidden sm:flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold transition-colors whitespace-nowrap"
            >
              View All Events
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </div>

          {eventsLoading ? (
            <div className="flex justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {eventsData?.data?.events?.map((event, index) => {
                // Check if event is completed (past its date)
                const isEventCompleted = new Date(event.eventDate) < new Date();

                return (
                  <Link
                    key={event.id}
                    to={`/events/${event.id}`}
                    className={`group glass-card rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-white/20 dark:border-gray-700/50 hover:border-primary-200 dark:hover:border-primary-700 hover-lift animate-scale-in-center animate-stagger-${Math.min(index % 5 + 1, 5)} ${isEventCompleted ? 'opacity-60 grayscale hover:grayscale-0' : ''}`}
                    style={{ animationDelay: `${index * 0.15}s` }}
                  >
                    <div className="aspect-w-16 aspect-h-9 bg-gradient-to-br from-primary-400 to-primary-600 relative overflow-hidden">
                      {event.imageUrl ? (
                        <div className="relative">
                          <img
                            src={event.imageUrl}
                            alt={event.title}
                            className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          {/* Shimmer effect */}
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out"></div>
                        </div>
                      ) : (
                        <div className="w-full h-48 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600 flex items-center justify-center animate-gradient-shift">
                          <Calendar className="h-12 w-12 text-white animate-float" />
                        </div>
                      )}
                    </div>

                    <div className="p-6 bg-white dark:bg-gray-800 transition-colors duration-300">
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

                      <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2 group-hover:text-gradient-primary transition-all duration-300 line-clamp-2 animate-text-glow">
                        {event.title}
                      </h3>

                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                          <Calendar className="h-4 w-4 mr-2" />
                          <span className="text-sm">
                            {format(new Date(event.eventDate), 'MMM dd, yyyy • h:mm a')}
                          </span>
                        </div>
                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span className="text-sm">
                            {event.venue?.name}, {event.venue?.city}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className={`text-2xl font-bold animate-heartbeat ${isEventCompleted ? 'text-gray-500 dark:text-gray-600' : 'text-gradient-primary'}`}>
                            <Price amount={event.price} size="2xl" />
                          </span>
                          <span className="text-gray-500 dark:text-gray-400 text-sm ml-1">per ticket</span>
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {isEventCompleted ? 'Completed' : `${event.availableTickets} tickets left`}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="text-center mt-12 md:hidden">
            <Link
              to="/events"
              className="btn btn-primary btn-lg"
            >
              View All Events
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section - EventFlow Style */}
      <section className="py-20 bg-gradient-to-br from-gray-900 via-slate-900 to-gray-950 text-white relative overflow-hidden">
        {/* Animated background elements - Purple theme */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500 rounded-full animate-morphing-blob filter blur-3xl mix-blend-screen"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-violet-500 rounded-full animate-floating-elements filter blur-3xl mix-blend-screen"></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-fuchsia-500 rounded-full animate-particle-float filter blur-3xl mix-blend-screen"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 animate-bounce-in-top">
            Ready to Create <span className="bg-gradient-to-r from-yellow-400 via-orange-400 to-cyan-400 bg-clip-text text-transparent">Memories</span>?
          </h2>
          <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto animate-fade-in leading-relaxed" style={{ animationDelay: '0.3s' }}>
            Join thousands of event-goers who trust TrekNTiks for their entertainment needs.
            Book your next adventure today!
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <Link
              to="/events"
              className="relative bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white px-10 py-4 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              <span className="relative z-10">Browse Events</span>
            </Link>
            <Link
              to="/register"
              className="relative bg-transparent border-2 border-white/30 hover:border-white/60 text-white px-10 py-4 rounded-xl font-semibold transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
            >
              Sign Up Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;