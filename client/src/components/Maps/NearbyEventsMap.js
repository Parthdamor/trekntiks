import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { MapPin, Calendar, DollarSign, Users, Navigation } from 'lucide-react';
import { eventsAPI } from '../../services/api';
import LoadingSpinner from '../UI/LoadingSpinner';

const NearbyEventsMap = ({ userLocation, radius = 50 }) => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Fetch nearby events
  const { data: nearbyEvents, isLoading } = useQuery(
    ['nearbyEvents', userLocation],
    () => eventsAPI.getNearbyEvents({
      latitude: userLocation?.latitude,
      longitude: userLocation?.longitude,
      radius: radius
    }),
    {
      enabled: !!userLocation?.latitude && !!userLocation?.longitude,
    }
  );

  // Get user's current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
          // This would be handled by parent component
          console.log('Current location:', location);
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const events = nearbyEvents?.data?.events || [];

  // Create map markers for events
  const createMapUrl = () => {
    if (!userLocation || events.length === 0) return null;

    const markers = events
      .filter(event => event.venue?.latitude && event.venue?.longitude)
      .map(event => `${event.venue.longitude},${event.venue.latitude}`)
      .join('|');

    if (!markers) return null;

    // Center map on user location
    const center = `${userLocation.longitude},${userLocation.latitude}`;
    
    return `https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/pin-s-l+ff0000(${userLocation.longitude},${userLocation.latitude}),pin-s+0080ff(${markers})/${center},10/600x400?access_token=${process.env.REACT_APP_MAPBOX_TOKEN}`;
  };

  const mapUrl = createMapUrl();

  if (!userLocation) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center">
          <MapPin className="h-8 w-8 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Find Nearby Events</h3>
          <p className="text-gray-600 mb-4">
            Allow location access to discover events near you
          </p>
          <button
            onClick={getCurrentLocation}
            className="btn btn-primary"
          >
            <Navigation className="h-4 w-4 mr-2" />
            Get My Location
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-center">
          <LoadingSpinner size="lg" />
          <span className="ml-3 text-gray-600">Finding nearby events...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          Events Near You
        </h3>
        <p className="text-sm text-gray-600">
          {events.length} events within {radius}km of your location
        </p>
      </div>

      {/* Map */}
      {mapUrl ? (
        <div className="relative">
          <img
            src={mapUrl}
            alt="Nearby Events Map"
            className="w-full h-64 object-cover"
            onLoad={() => setMapLoaded(true)}
          />
          
          {!mapLoaded && (
            <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
              <LoadingSpinner size="md" />
            </div>
          )}

          {/* Map Legend */}
          <div className="absolute top-3 left-3 bg-white rounded-lg shadow-sm p-2 text-xs">
            <div className="flex items-center mb-1">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
              <span>Your Location</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
              <span>Events</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-64 bg-gray-100 flex items-center justify-center">
          <div className="text-center">
            <MapPin className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600">No events with location data found</p>
          </div>
        </div>
      )}

      {/* Events List */}
      {events.length > 0 ? (
        <div className="p-4">
          <div className="space-y-3">
            {events.slice(0, 5).map((event) => (
              <div
                key={event.id}
                className={`p-3 rounded-lg border transition-colors cursor-pointer ${
                  selectedEvent?.id === event.id
                    ? 'border-primary-200 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedEvent(event)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm mb-1">
                      {event.title}
                    </h4>
                    
                    <div className="space-y-1">
                      <div className="flex items-center text-xs text-gray-600">
                        <Calendar className="h-3 w-3 mr-1" />
                        <span>
                          {new Date(event.eventDate).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <div className="flex items-center text-xs text-gray-600">
                        <MapPin className="h-3 w-3 mr-1" />
                        <span>{event.venue?.name}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-xs text-gray-600">
                          <DollarSign className="h-3 w-3 mr-1" />
                          <span>${event.price}</span>
                        </div>
                        
                        {event.distance && (
                          <span className="text-xs text-primary-600 font-medium">
                            {event.distance.toFixed(1)}km away
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-3">
                    <a
                      href={`/events/${event.id}`}
                      className="text-primary-600 hover:text-primary-700 text-xs"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View Details
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {events.length > 5 && (
            <div className="mt-4 text-center">
              <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                View All {events.length} Events
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 text-center">
          <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600">No events found in your area</p>
          <p className="text-gray-500 text-sm mt-1">
            Try increasing the search radius or check back later
          </p>
        </div>
      )}
    </div>
  );
};

export default NearbyEventsMap;