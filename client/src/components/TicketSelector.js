import { useState, useEffect } from 'react';

const TicketSelector = ({ initialQuantity = 1, onQuantityChange, maxTickets = 100 }) => {
  const [quantity, setQuantity] = useState(initialQuantity);

  useEffect(() => {
    if (onQuantityChange) {
      onQuantityChange(quantity);
    }
  }, [quantity, onQuantityChange]);

  const handleIncrement = () => {
    setQuantity(prev => Math.min(prev + 1, maxTickets));
  };

  const handleDecrement = () => {
    setQuantity(prev => Math.max(prev - 1, 1));
  };

  return (
    <div className="space-y-4 relative z-50" style={{ zIndex: 9999 }}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Number of tickets
      </label>
      
      {/* Plus/Minus Counter Only */}
      <div className="flex items-center justify-center gap-4 p-4 bg-gray-50 rounded-lg relative z-50">
        <button
          type="button"
          onClick={handleDecrement}
          className="w-10 h-10 rounded-full bg-red-500 text-white font-bold text-xl hover:bg-red-600 transition-colors cursor-pointer relative z-50"
          disabled={quantity <= 1}
          style={{ zIndex: 9999 }}
        >
          −
        </button>
        
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-800">{quantity}</div>
          <div className="text-sm text-gray-500">tickets</div>
        </div>
        
        <button
          type="button"
          onClick={handleIncrement}
          className="w-10 h-10 rounded-full bg-green-500 text-white font-bold text-xl hover:bg-green-600 transition-colors cursor-pointer relative z-50"
          disabled={quantity >= maxTickets}
          style={{ zIndex: 9999 }}
        >
          +
        </button>
      </div>
    </div>
  );
};

export default TicketSelector;