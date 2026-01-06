import React from 'react';
import { useQuery } from 'react-query';
import { ticketTypesAPI } from '../../services/api';
import { Ticket } from 'lucide-react';

const EventTicketTypesCell = ({ eventId }) => {
  const { data, isLoading, error } = useQuery(
    ['eventTicketTypes', eventId],
    () => ticketTypesAPI.getTicketTypes(eventId),
    {
      enabled: !!eventId,
      staleTime: 30000, // Cache for 30 seconds
      onSuccess: (data) => {
        console.log(`✅ Ticket types for event ${eventId}:`, data);
      },
      onError: (error) => {
        console.error(`❌ Failed to fetch ticket types for event ${eventId}:`, error);
      }
    }
  );

  console.log(`🎫 EventTicketTypesCell render - eventId: ${eventId}, loading: ${isLoading}, data:`, data);

  if (isLoading) {
    return (
      <div className="text-xs text-gray-400">
        Loading...
      </div>
    );
  }

  if (error) {
    console.error('Error in EventTicketTypesCell:', error);
    return (
      <div className="text-xs text-red-500">
        Error loading
      </div>
    );
  }

  const ticketTypes = Array.isArray(data?.data) ? data.data : [];
  console.log(`📊 Processed ticket types for event ${eventId}:`, ticketTypes);

  if (ticketTypes.length === 0) {
    return (
      <div className="text-xs text-gray-500 italic">
        No types added
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1 text-xs font-medium text-gray-700 dark:text-gray-300">
        <Ticket className="h-3 w-3" />
        <span>{ticketTypes.length} {ticketTypes.length === 1 ? 'Type' : 'Types'}</span>
      </div>
      <div className="flex flex-wrap gap-1">
        {ticketTypes.slice(0, 3).map((type) => (
          <span
            key={type.id}
            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border"
            style={{
              backgroundColor: `${type.color}15`,
              borderColor: `${type.color}60`,
              color: type.color
            }}
            title={`${type.name}: ₹${type.price} (${type.available_tickets}/${type.total_tickets} left)`}
          >
            {type.name}
          </span>
        ))}
        {ticketTypes.length > 3 && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600">
            +{ticketTypes.length - 3}
          </span>
        )}
      </div>
    </div>
  );
};

export default EventTicketTypesCell;
