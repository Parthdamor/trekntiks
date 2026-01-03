import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, ExternalLink, Phone, Mail } from 'lucide-react';

const VenueMap = ({ venue, event, showDirections = true }) => {
  const [mapLoaded, setMapLoaded] = useState(false);

  // Google Maps embed URL
  const getMapEmbedUrl = () => {
    if (venue?.latitude && venue?.longitude) {
      return `https://www.google.com/maps/embed/v1/place?key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}&q=${venue.latitude},${venue.longitude}&zoom=15`;
    } else if (venue?.address) {
      const address = encodeURIComponent(`${venue.address}, ${venue.city}, ${venue.country}`);
      return `https://www.google.com/maps/embed/v1/place?key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}&q=${address}&zoom=15`;
    }
    return null;
  };

  // Google Maps directions URL
  const getDirectionsUrl = () => {
    if (venue?.latitude && venue?.longitude) {
      return `https://www.google.com/maps/dir/?api=1&destination=${venue.latitude},${venue.longitude}`;
    } else if (venue?.address) {
      const address = encodeURIComponent(`${venue.address}, ${venue.city}, ${venue.country}`);
      return `https://www.google.com/maps/dir/?api=1&destination=${address}`;
    }
    return null;
  };

  // Fallback static map URL (if Google Maps API key not available)
  const getStaticMapUrl = () => {
    if (venue?.latitude && venue?.longitude) {
      return `https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/pin-s-l+000(${venue.longitude},${venue.latitude})/${venue.longitude},${venue.latitude},14/400x300?access_token=${process.env.REACT_APP_MAPBOX_TOKEN}`;
    }
    return null;
  };

  const mapEmbedUrl = getMapEmbedUrl();
  const directionsUrl = getDirectionsUrl();
  const staticMapUrl = getStaticMapUrl();

  if (!venue) {
    return (
      <div className="bg-gray-100 rounded-lg p-6 text-center">
        <MapPin className="h-8 w-8 text-gray-400 mx-auto mb-2" />
        <p className="text-gray-600">Venue information not available</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Venue Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 mb-1">{venue.name}</h3>
            <div className="flex items-center text-gray-600 text-sm mb-2">
              <MapPin className="h-4 w-4 mr-1" />
              <span>{venue.address}</span>
            </div>
            <div className="text-sm text-gray-500">
              {venue.city}{venue.state && `, ${venue.state}`}, {venue.country}
            </div>
          </div>
          
          {showDirections && directionsUrl && (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              <Navigation className="h-4 w-4 mr-1" />
              Directions
            </a>
          )}
        </div>
      </div>

      {/* Map Display */}
      <div className="relative">
        {mapEmbedUrl ? (
          <div className="aspect-w-16 aspect-h-9">
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="300"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              onLoad={() => setMapLoaded(true)}
              className="w-full h-64"
            />
          </div>
        ) : staticMapUrl ? (
          <div className="relative">
            <img
              src={staticMapUrl}
              alt={`Map of ${venue.name}`}
              className="w-full h-64 object-cover"
              onLoad={() => setMapLoaded(true)}
            />
            <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
              <div className="bg-white rounded-lg p-3 shadow-lg">
                <MapPin className="h-6 w-6 text-red-500" />
              </div>
            </div>
          </div>
        ) : (
          <div className="h-64 bg-gray-100 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 text-sm">Map not available</p>
              <p className="text-gray-500 text-xs">Configure Google Maps API key</p>
            </div>
          </div>
        )}

        {!mapLoaded && mapEmbedUrl && (
          <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        )}
      </div>

      {/* Venue Details */}
      <div className="p-4 space-y-3">
        {/* Capacity */}
        {venue.capacity && (
          <div className="flex items-center text-sm text-gray-600">
            <div className="w-2 h-2 bg-primary-500 rounded-full mr-2"></div>
            <span>Capacity: {venue.capacity.toLocaleString()} people</span>
          </div>
        )}

        {/* Facilities */}
        {venue.facilities && venue.facilities.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">Facilities</h4>
            <div className="flex flex-wrap gap-1">
              {venue.facilities.map((facility, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                >
                  {facility}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Contact Information */}
        {(venue.contactEmail || venue.contactPhone) && (
          <div className="pt-2 border-t border-gray-100">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Contact</h4>
            <div className="space-y-1">
              {venue.contactEmail && (
                <div className="flex items-center text-sm text-gray-600">
                  <Mail className="h-3 w-3 mr-2" />
                  <a
                    href={`mailto:${venue.contactEmail}`}
                    className="hover:text-primary-600 transition-colors"
                  >
                    {venue.contactEmail}
                  </a>
                </div>
              )}
              {venue.contactPhone && (
                <div className="flex items-center text-sm text-gray-600">
                  <Phone className="h-3 w-3 mr-2" />
                  <a
                    href={`tel:${venue.contactPhone}`}
                    className="hover:text-primary-600 transition-colors"
                  >
                    {venue.contactPhone}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* External Links */}
        <div className="pt-2 border-t border-gray-100">
          <div className="flex space-x-3">
            {directionsUrl && (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-sm text-primary-600 hover:text-primary-700 transition-colors"
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Open in Maps
              </a>
            )}
            
            {venue.latitude && venue.longitude && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${venue.latitude},${venue.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-sm text-primary-600 hover:text-primary-700 transition-colors"
              >
                <MapPin className="h-3 w-3 mr-1" />
                View Location
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VenueMap;