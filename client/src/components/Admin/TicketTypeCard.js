import React from 'react';
import { X, Plus, Minus } from 'lucide-react';

const TicketTypeCard = ({ ticketType, onUpdate, onRemove, canRemove = true }) => {
  const handleChange = (field, value) => {
    onUpdate(ticketType.id, field, value);
  };

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-3 bg-white dark:bg-gray-800 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div 
            className="w-4 h-4 rounded-full shadow-sm" 
            style={{ backgroundColor: ticketType.color }}
          />
          <h4 className="font-semibold text-gray-900 dark:text-gray-100">
            {ticketType.name} Ticket
          </h4>
        </div>
        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(ticketType.id)}
            className="text-red-500 hover:text-red-700 transition-colors"
            title="Remove ticket type"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
        {ticketType.description}
      </p>

      {/* Price and Quantity */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Price (₹)
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={ticketType.price}
            onChange={(e) => handleChange('price', parseFloat(e.target.value) || 0)}
            className="input w-full"
            placeholder="500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Total Tickets
          </label>
          <input
            type="number"
            min="1"
            step="1"
            value={ticketType.total_tickets}
            onChange={(e) => handleChange('total_tickets', parseInt(e.target.value) || 0)}
            className="input w-full"
            placeholder="100"
          />
        </div>
      </div>

      {/* Benefits */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Benefits
        </label>
        <div className="flex flex-wrap gap-1">
          {ticketType.benefits && ticketType.benefits.map((benefit, index) => (
            <span
              key={index}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            >
              ✓ {benefit}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TicketTypeCard;
