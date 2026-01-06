import React from 'react';
import Price from '../Currency/Price';

const TicketTypeSelector = ({ ticketTypes, selectedTicketType, onSelect }) => {
  // Safety check - ensure ticketTypes is an array
  if (!ticketTypes || !Array.isArray(ticketTypes) || ticketTypes.length === 0) {
    return (
      <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
          🎫 Standard pricing applies
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 mb-4">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        🎫 Select Ticket Type
      </label>
      <div className="space-y-2">
        {ticketTypes.map((ticketType) => {
          const isSelected = selectedTicketType?.id === ticketType.id;
          const isSoldOut = ticketType.available_tickets === 0;
          
          return (
            <button
              key={ticketType.id}
              onClick={() => !isSoldOut && onSelect(ticketType)}
              disabled={isSoldOut}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                isSoldOut
                  ? 'opacity-50 cursor-not-allowed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900'
                  : isSelected
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-md'
                  : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-sm'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: ticketType.color }}
                  />
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                    {ticketType.name}
                    {isSoldOut && <span className="ml-2 text-xs text-red-500">(Sold Out)</span>}
                  </h4>
                </div>
                <div className="text-right">
                  <div className="font-bold text-primary-600 dark:text-primary-400">
                    <Price amount={ticketType.price} />
                  </div>
                  <div className={`text-xs ${isSoldOut ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
                    {ticketType.available_tickets} / {ticketType.total_tickets} left
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {ticketType.description}
              </p>
              {ticketType.benefits && ticketType.benefits.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {ticketType.benefits.map((benefit, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                    >
                      ✓ {benefit}
                    </span>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TicketTypeSelector;
